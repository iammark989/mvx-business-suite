<?php

namespace App\Services\Inventory;

use App\Models\InventoryReservation;
use App\Models\InventoryStock;
use App\Models\Item;
use App\Models\PhysicalInventoryCount;
use App\Models\Sale;
use App\Models\User;
use App\Models\SaleItem;
use App\Models\Warehouse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryReservationService
{
    /**
     * Reserve as much available stock as possible for a draft sale.
     *
     * All quantities are stored in the item's base selling UOM.
     *
     * Existing active reservations for the same sales item are preserved.
     * Calling this again after replenishment only allocates the remaining
     * unreserved quantity.
     */
    public function reserveDraftSale(
        int $saleId,
        ?int $reservedBy = null
    ): array {
        return DB::transaction(function () use ($saleId, $reservedBy) {
            // Read the warehouse ID first so we can follow the warehouse-first
            // inventory locking convention.
            $initialSale = Sale::query()->findOrFail($saleId);

            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialSale->warehouse_id);

            $sale = Sale::query()
                ->lockForUpdate()
                ->findOrFail($saleId);

            if ((int) $sale->warehouse_id !== (int) $initialSale->warehouse_id) {
                throw ValidationException::withMessages([
                    'warehouse' => 'The sales warehouse changed during reservation. Please try again.',
                ]);
            }

            if ($sale->status !== 'draft') {
                throw ValidationException::withMessages([
                    'sale' => 'Only draft sales can have inventory reserved.',
                ]);
            }

            $this->ensureNoActivePhysicalInventoryCount($sale->warehouse_id);

            $saleItems = SaleItem::query()
                ->where('sale_id', $sale->id)
                ->whereNull('voided_at')
                ->orderBy('item_id')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $results = [];

            foreach ($saleItems as $saleItem) {
                $results[] = $this->reserveSaleItem(
                    sale: $sale,
                    saleItem: $saleItem,
                    reservedBy: $reservedBy,
                );
            }

            return [
                'sale_id' => $sale->id,
                'sales_number' => $sale->sales_number,
                'items' => $results,
            ];
        }, 3);
    }

    /**
     * Reserve the remaining quantity for one sales item.
     */
    private function reserveSaleItem(
        Sale $sale,
        SaleItem $saleItem,
        ?int $reservedBy
    ): array {
        // Lock the item before its stock record.
        $item = Item::query()
            ->lockForUpdate()
            ->findOrFail($saleItem->item_id);

        $requestedQuantity = $this->normalizeQuantity(
            (string) $saleItem->quantity,
            'Sales quantity'
        );

        $conversion = $this->normalizeQuantity(
            (string) $saleItem->uom_conversion,
            'UOM conversion'
        );

        if (
            bccomp($requestedQuantity, '0.0000', 4) <= 0
            || bccomp($conversion, '0.0000', 4) <= 0
        ) {
            throw ValidationException::withMessages([
                'quantity' => 'Sales quantity and UOM conversion must be greater than zero.',
            ]);
        }

        $requiredBaseQuantity = bcmul(
            $requestedQuantity,
            $conversion,
            4
        );

        $requiredBaseQuantity = $this->normalizeQuantity(
            $requiredBaseQuantity,
            'Required base quantity'
        );

        // The item's selling UOM is the base inventory UOM.
        $baseUomId = (int) $item->selling_uom_id;

        // Create a zero-balance stock row when this item has never
        // had inventory recorded in this warehouse.
        InventoryStock::query()->firstOrCreate(
            [
                'item_id' => $item->id,
                'warehouse_id' => $sale->warehouse_id,
            ],
            [
                'quantity' => '0.0000',
            ]
        );

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $sale->warehouse_id)
            ->lockForUpdate()
            ->firstOrFail();

        /*
         * Active and reconciliation-required reservations both continue
         * to occupy stock. Reconciliation-required reservations must not
         * silently become available to another sale.
         */
        $commitments = InventoryReservation::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $sale->warehouse_id)
            ->whereIn(
                'status',
                InventoryReservation::STOCK_COMMITMENT_STATUSES
            )
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

        $hasReconciliationRequired = $commitments
            ->where('sale_item_id', $saleItem->id)
            ->contains(
                'status',
                InventoryReservation::STATUS_RECONCILIATION_REQUIRED
            );

        if ($hasReconciliationRequired) {
            throw ValidationException::withMessages([
                'sale_item' => 'This sales item has reservations requiring inventory reconciliation before additional stock can be reserved.',
            ]);
        }    

        $totalCommitted = $this->sumReservationQuantities(
            $commitments
        );

        $lineCommitted = $this->sumReservationQuantities(
            $commitments->where('sale_item_id', $saleItem->id)
        );

        if (
            bccomp(
                $lineCommitted,
                $requiredBaseQuantity,
                4
            ) > 0
        ) {
            throw ValidationException::withMessages([
                'sale_item' => 'Existing reservations exceed this sales item quantity. Release and rebuild its reservations before continuing.',
            ]);
        }

        $physicalQuantity = $this->normalizeQuantity(
            (string) $stock->quantity,
            'Physical stock'
        );

        $availableQuantity = bcsub(
            $physicalQuantity,
            $totalCommitted,
            4
        );

        // Never allocate a negative available quantity.
        if (bccomp($availableQuantity, '0.0000', 4) < 0) {
            $availableQuantity = '0.0000';
        }

        $remainingRequired = bcsub(
            $requiredBaseQuantity,
            $lineCommitted,
            4
        );

        $newReservationQuantity = bccomp(
            $remainingRequired,
            $availableQuantity,
            4
        ) <= 0
            ? $remainingRequired
            : $availableQuantity;

        if (bccomp($newReservationQuantity, '0.0000', 4) > 0) {
            InventoryReservation::query()->create([
                'sale_id' => $sale->id,
                'sale_item_id' => $saleItem->id,
                'item_id' => $item->id,
                'warehouse_id' => $sale->warehouse_id,
                'base_uom_id' => $baseUomId,
                'quantity' => $newReservationQuantity,
                'status' => InventoryReservation::STATUS_ACTIVE,
                'reserved_at' => now(),
                'reserved_by' => $reservedBy,
            ]);
        }

        $totalReservedForLine = bcadd(
            $lineCommitted,
            $newReservationQuantity,
            4
        );

        $unreservedQuantity = bcsub(
            $requiredBaseQuantity,
            $totalReservedForLine,
            4
        );

        return [
            'sale_item_id' => $saleItem->id,
            'item_id' => $item->id,
            'base_uom_id' => $baseUomId,
            'requested_quantity' => $requiredBaseQuantity,
            'previously_reserved' => $lineCommitted,
            'newly_reserved' => $newReservationQuantity,
            'total_reserved' => $totalReservedForLine,
            'unreserved_quantity' => $unreservedQuantity,
        ];
    }

    /**
     * Release outstanding reservations belonging to a draft sale.
     *
     * This is intended for draft cancellation, draft closure,
     * or rebuilding reservations after editing a draft.
     */
        public function releaseDraftSaleReservations(
            int $saleId
        ): int {
            return DB::transaction(function () use ($saleId) {
        $initialSale = Sale::query()->findOrFail($saleId);

        Warehouse::query()
            ->lockForUpdate()
            ->findOrFail($initialSale->warehouse_id);

        $sale = Sale::query()
            ->lockForUpdate()
            ->findOrFail($saleId);

        if ((int) $sale->warehouse_id !== (int) $initialSale->warehouse_id) {
            throw ValidationException::withMessages([
                'warehouse' => 'The sales warehouse changed during reservation release. Please try again.',
            ]);
        }

        if ($sale->status !== 'draft') {
            throw ValidationException::withMessages([
                'sale' => 'Only draft sales can have their reservations released through this operation.',
            ]);
        }

        $this->ensureNoActivePhysicalInventoryCount($sale->warehouse_id);

        $saleItems = SaleItem::query()
            ->where('sale_id', $sale->id)
            ->orderBy('item_id')
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

            $releasedCount = 0;

            foreach ($saleItems as $saleItem) {
                // Keep the same lock order as reservation creation
                // and regular inventory movements.
                Item::query()
                    ->lockForUpdate()
                    ->findOrFail($saleItem->item_id);

                InventoryStock::query()
                    ->where('item_id', $saleItem->item_id)
                    ->where('warehouse_id', $sale->warehouse_id)
                    ->lockForUpdate()
                    ->first();

                $reservations = InventoryReservation::query()
                    ->where('sale_item_id', $saleItem->id)
                    ->whereIn(
                        'status',
                        InventoryReservation::STOCK_COMMITMENT_STATUSES
                    )
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                foreach ($reservations as $reservation) {
                    $reservation->update([
                        'status' => InventoryReservation::STATUS_RELEASED,
                        'released_at' => now(),
                    ]);

                    $releasedCount++;
                }
            }

            return $releasedCount;
        }, 3);
    }

    /**
     * Prevent reservations while a physical inventory count is active.
     */
    private function ensureNoActivePhysicalInventoryCount(
        int $warehouseId
    ): void {
        $activeCount = PhysicalInventoryCount::query()
            ->where('warehouse_id', $warehouseId)
            ->where('status', 'IN_PROGRESS')
            ->lockForUpdate()
            ->first();

        if ($activeCount) {
            throw ValidationException::withMessages([
                'warehouse' => 'Inventory reservations are suspended because a physical inventory count is in progress for this warehouse.',
            ]);
        }
    }

    /**
     * Sum reservation quantities without converting to floating point.
     */
    private function sumReservationQuantities(
        Collection $reservations
    ): string {
        $total = '0.0000';

        foreach ($reservations as $reservation) {
            $total = bcadd(
                $total,
                (string) $reservation->quantity,
                4
            );
        }

        return $total;
    }

    /**
     * Validate and normalize a DECIMAL(15,4) quantity.
     */
    private function normalizeQuantity(
        string $quantity,
        string $field
    ): string {
        $quantity = trim($quantity);

        if (! preg_match('/^\d{1,11}(\.\d{1,4})?$/', $quantity)) {
            throw ValidationException::withMessages([
                'quantity' => "{$field} must be a valid number with up to four decimal places.",
            ]);
        }

        [$whole, $decimal] = array_pad(
            explode('.', $quantity, 2),
            2,
            ''
        );

        return $whole . '.' . str_pad($decimal, 4, '0');
    }

    
    /**
     * Release outstanding reservations belonging to one draft sales item.
     *
     * This is used when an individual sales item is voided. Other items
     * belonging to the same sale retain their reservations.
     */
    public function releaseDraftSaleItemReservations(
        int $saleId,
        int $saleItemId
    ): int {
        return DB::transaction(function () use ($saleId, $saleItemId) {
            // Read the warehouse first so inventory locks follow the
            // warehouse-first locking convention.
            $initialSale = Sale::query()->findOrFail($saleId);

            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialSale->warehouse_id);

            $sale = Sale::query()
                ->lockForUpdate()
                ->findOrFail($saleId);

            if ((int) $sale->warehouse_id !== (int) $initialSale->warehouse_id) {
                throw ValidationException::withMessages([
                    'warehouse' => 'The sales warehouse changed during reservation release. Please try again.',
                ]);
            }

            if ($sale->status !== 'draft') {
                throw ValidationException::withMessages([
                    'sale' => 'Only draft sales can have their item reservations released.',
                ]);
            }

            $this->ensureNoActivePhysicalInventoryCount($sale->warehouse_id);

            // Lock all sale items in a consistent order, as in reservation
            // creation and full-sale reservation release.
            $saleItems = SaleItem::query()
                ->where('sale_id', $sale->id)
                ->orderBy('item_id')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $saleItem = $saleItems->firstWhere('id', $saleItemId);

            if (! $saleItem) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The selected sales item does not belong to this sale.',
                ]);
            }

            // Preserve the inventory lock order: item -> stock -> reservations.
            Item::query()
                ->lockForUpdate()
                ->findOrFail($saleItem->item_id);

            InventoryStock::query()
                ->where('item_id', $saleItem->item_id)
                ->where('warehouse_id', $sale->warehouse_id)
                ->lockForUpdate()
                ->first();

            $reservations = InventoryReservation::query()
                ->where('sale_item_id', $saleItem->id)
                ->whereIn(
                    'status',
                    InventoryReservation::STOCK_COMMITMENT_STATUSES
                )
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $releasedCount = 0;

            foreach ($reservations as $reservation) {
                $reservation->update([
                    'status' => InventoryReservation::STATUS_RELEASED,
                    'released_at' => now(),
                ]);

                $releasedCount++;
            }

            return $releasedCount;
        }, 3);
    }

}