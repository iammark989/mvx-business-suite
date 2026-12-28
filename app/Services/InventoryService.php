<?php

namespace App\Services;

use App\Models\InventoryStock;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\Warehouse;
use App\Models\PhysicalInventoryCount;
use App\Models\PhysicalInventoryCountItem;
use Carbon\Carbon;
use App\Models\UnservedItem;
use App\Models\InventoryReservation;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    /**
     * Record a regular stock movement.
     *
     * All quantities must use the item's base selling UOM.
     */
    public function recordMovement(
        int $itemId,
        int $warehouseId,
        string $transactionType,
        string $direction,
        string $quantity,
        ?string $referenceNumber = null,
        ?int $createdBy = null,
        ?string $remarks = null,
        ?string $transactionDate = null,
        ?string $unitCost = null,
        ?User $actor = null,
    ): InventoryTransaction {
        $transactionType = strtoupper($transactionType);

        if ($transactionType === 'SALE') {
            throw ValidationException::withMessages([
                'transaction_type' => 'Sales inventory must be deducted through the sales reservation consumption process.',
            ]);
        }

        if ($transactionType === 'ADJUSTMENT_OUT') {
            if (! $actor) {
                throw new AuthorizationException(
                    'An authenticated user is required to perform an inventory adjustment-out.'
                );
            }

            Gate::forUser($actor)->authorize('inventory.adjustments.out');

            $createdBy = $actor->id;
        }
        return $this->recordMovementInternal(
            itemId: $itemId,
            warehouseId: $warehouseId,
            transactionType: $transactionType,
            direction: $direction,
            quantity: $quantity,
            referenceNumber: $referenceNumber,
            createdBy: $createdBy,
            remarks: $remarks,
            transactionDate: $transactionDate,
            unitCost: $unitCost,
            fallbackUnitCost: null,
            physicalInventoryCountId: null,
        );
    }

    /**
     * Record a SALE movement against the reservation belonging to a sale item.
     *
     * The quantity must be expressed in the item's base selling UOM.
     * A zero quantity does not create an inventory transaction.
     */
    public function recordReservedSaleMovement(
        int $saleId,
        int $saleItemId,
        int $itemId,
        int $warehouseId,
        string $quantity,
        string $referenceNumber,
        User $actor,
        ?string $transactionDate = null,
        ?string $remarks = null,
    ): ?InventoryTransaction {
        if (! $actor->exists) {
            throw ValidationException::withMessages([
                'actor' => 'A valid authenticated user is required.',
            ]);
        }

        $quantityScaled = $this->toScaledQuantity($quantity);
        $normalizedQuantity = $this->fromScaledQuantity($quantityScaled);

        return DB::transaction(function () use (
            $saleId,
            $saleItemId,
            $itemId,
            $warehouseId,
            $quantityScaled,
            $normalizedQuantity,
            $referenceNumber,
            $actor,
            $transactionDate,
            $remarks,
        ) {
            // Follow the inventory locking convention.
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($warehouseId);

            $activeCount = PhysicalInventoryCount::query()
                ->where('warehouse_id', $warehouseId)
                ->where('status', 'IN_PROGRESS')
                ->lockForUpdate()
                ->first();

            if ($activeCount) {
                throw ValidationException::withMessages([
                    'warehouse' => 'Sales confirmation is blocked because a physical inventory count is in progress for this warehouse.',
                ]);
            }

            $item = Item::query()
                ->lockForUpdate()
                ->findOrFail($itemId);

            InventoryStock::query()->firstOrCreate(
                [
                    'item_id' => $item->id,
                    'warehouse_id' => $warehouseId,
                ],
                [
                    'quantity' => '0.0000',
                    'average_cost' => '0.0000',
                    'inventory_value' => '0.0000',
                ]
            );

            $stock = InventoryStock::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $warehouseId)
                ->lockForUpdate()
                ->firstOrFail();

            // Lock all stock commitments for this item and warehouse.
            $reservations = InventoryReservation::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $warehouseId)
                ->whereIn(
                    'status',
                    InventoryReservation::STOCK_COMMITMENT_STATUSES
                )
                ->orderBy('reserved_at')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $ownReservations = $reservations->where(
                'sale_item_id',
                $saleItemId
            );

            if (
                $ownReservations->contains(
                    fn ($reservation) =>
                        (int) $reservation->sale_id !== $saleId
                )
            ) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The sale item reservation does not match the sale being confirmed.',
                ]);
            }

            if (
                $ownReservations->contains(
                    fn ($reservation) =>
                        $reservation->status
                        === InventoryReservation::STATUS_RECONCILIATION_REQUIRED
                )
            ) {
                throw ValidationException::withMessages([
                    'sale_item' => 'This sale item requires reservation reconciliation before confirmation.',
                ]);
            }

            $ownReservedQuantity = '0.0000';
            $totalCommittedQuantity = '0.0000';

            foreach ($reservations as $reservation) {
                $totalCommittedQuantity = bcadd(
                    $totalCommittedQuantity,
                    (string) $reservation->quantity,
                    4
                );

                if (
                    (int) $reservation->sale_item_id === $saleItemId
                    && (int) $reservation->sale_id === $saleId
                    && $reservation->status
                        === InventoryReservation::STATUS_ACTIVE
                ) {
                    $ownReservedQuantity = bcadd(
                        $ownReservedQuantity,
                        (string) $reservation->quantity,
                        4
                    );
                }
            }

            if (
                bccomp(
                    $normalizedQuantity,
                    $ownReservedQuantity,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The fulfilled quantity exceeds this sale item’s active reservation.',
                ]);
            }

            // Add back this sale item's own reservation when calculating
            // the quantity it is allowed to consume.
            $availableForThisSale = bcadd(
                bcsub(
                    (string) $stock->quantity,
                    $totalCommittedQuantity,
                    4
                ),
                $ownReservedQuantity,
                4
            );

            if (
                bccomp(
                    $availableForThisSale,
                    '0.0000',
                    4
                ) < 0
            ) {
                $availableForThisSale = '0.0000';
            }

            if (
                bccomp(
                    $normalizedQuantity,
                    $availableForThisSale,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The fulfilled quantity exceeds the stock available to this sale after protecting other reservations.',
                ]);
            }

            // A zero fulfillment is valid, but it does not move inventory.
            if ($quantityScaled === 0) {
                return null;
            }

            $currentBalance = $this->toScaledQuantity(
                (string) $stock->quantity
            );

            $newBalance = $currentBalance - $quantityScaled;

            if ($newBalance < 0) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The fulfilled quantity would result in negative stock.',
                ]);
            }

            $averageCost = (string) $stock->average_cost;

            if (bccomp($averageCost, '0.0000', 4) <= 0) {
                throw ValidationException::withMessages([
                    'sale_item' => 'Cannot issue inventory because this warehouse has no valid average cost.',
                ]);
            }

            $totalCost = bcmul(
                $normalizedQuantity,
                $averageCost,
                4
            );

            $newInventoryValue = bcsub(
                (string) $stock->inventory_value,
                $totalCost,
                4
            );

            if (bccomp($newInventoryValue, '0.0000', 4) < 0) {
                throw ValidationException::withMessages([
                    'inventory_value' => 'The inventory value cannot become negative. Please review the warehouse inventory valuation.',
                ]);
            }

            $newAverageCost = $averageCost;

            if ($newBalance === 0) {
                $newAverageCost = '0.0000';
                $newInventoryValue = '0.0000';
            }

            $balanceAfter = $this->fromScaledQuantity($newBalance);

            $stock->update([
                'quantity' => $balanceAfter,
                'average_cost' => $newAverageCost,
                'inventory_value' => $newInventoryValue,
            ]);

            return InventoryTransaction::query()->create([
                'item_id' => $item->id,
                'warehouse_id' => $warehouseId,
                'transaction_type' => 'SALE',
                'reference_number' => $referenceNumber,
                'quantity_in' => '0.0000',
                'quantity_out' => $normalizedQuantity,
                'unit_cost' => $averageCost,
                'total_cost' => $totalCost,
                'balance_after' => $balanceAfter,
                'transaction_date' => $transactionDate
                    ? Carbon::parse($transactionDate)
                    : now(),
                'created_by' => $actor->id,
                'remarks' => $remarks ?? 'Sale confirmation',
            ]);
        }, 3);
    }


    /**
     * Record an additional SALE movement for an open unserved item.
     *
     * This movement does not consume the original sale reservation.
     * Existing stock commitments remain protected.
     */
    public function recordUnservedSaleMovement(
        UnservedItem $unservedItem,
        string $quantity,
        User $actor,
        ?string $transactionDate = null,
        ?string $remarks = null,
    ): InventoryTransaction {
        if (! $actor->exists) {
            throw new AuthorizationException(
                'A valid authenticated user is required to fulfill an unserved item.'
            );
        }

        $quantityScaled = $this->toScaledQuantity($quantity);
        $normalizedQuantity = $this->fromScaledQuantity($quantityScaled);

        return DB::transaction(function () use (
            $unservedItem,
            $quantityScaled,
            $normalizedQuantity,
            $actor,
            $transactionDate,
            $remarks,
        ) {
            // Lock the warehouse first to follow the inventory locking convention.
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($unservedItem->warehouse_id);

            // Reload and lock the actual unserved record.
            $record = UnservedItem::query()
                ->lockForUpdate()
                ->findOrFail($unservedItem->id);

            if (
                (int) $record->warehouse_id !== (int) $unservedItem->warehouse_id
            ) {
                throw ValidationException::withMessages([
                    'unserved_item' => 'The unserved item warehouse has changed. Please reload the record.',
                ]);
            }

            if ($record->status !== UnservedItem::STATUS_OPEN) {
                throw ValidationException::withMessages([
                    'unserved_item' => 'Only open unserved items can receive additional fulfillment.',
                ]);
            }

            if (bccomp((string) $record->unserved_quantity, '0.0000', 4) <= 0) {
                throw ValidationException::withMessages([
                    'unserved_item' => 'This unserved item has no outstanding quantity.',
                ]);
            }

            if (
                bccomp(
                    $normalizedQuantity,
                    (string) $record->unserved_quantity,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'quantity' => 'The fulfillment quantity exceeds the outstanding unserved quantity.',
                ]);
            }

            // Reuse the existing inventory movement implementation.
            // SALE movements are allowed internally, but remain blocked
            // through the generic public recordMovement() method.
            return $this->recordMovementInternal(
                itemId: $record->item_id,
                warehouseId: $record->warehouse_id,
                transactionType: 'SALE',
                direction: 'OUT',
                quantity: $normalizedQuantity,
                referenceNumber: 'UNSERVED-' . $record->id,
                createdBy: $actor->id,
                remarks: $remarks
                    ?? "Additional fulfillment for sale #{$record->sale_id}, unserved item #{$record->id}.",
                transactionDate: $transactionDate,
                unitCost: null,
                fallbackUnitCost: null,
                physicalInventoryCountId: null,
            );
        }, 3);
    }


    /**
     * Record a variance movement specifically for physical inventory posting.
     *
     * This method does not allow the caller to choose an arbitrary transaction
     * type or bypass the active physical inventory count restriction.
     */
    public function recordPhysicalInventoryCountVariance(
        int $physicalInventoryCountId,
        int $itemId,
        int $warehouseId,
        string $direction,
        string $quantity,
        string $referenceNumber,
        User $actor,
        ?int $createdBy = null,
        ?string $remarks = null,
        ?string $transactionDate = null,
        ?string $fallbackUnitCost = null,
    ): InventoryTransaction {
        Gate::forUser($actor)->authorize('physical-inventory-counts.post');

        $createdBy = $actor->id;
        $direction = strtoupper($direction);

        if (! in_array($direction, ['IN', 'OUT'], true)) {
            throw ValidationException::withMessages([
                'direction' => 'Invalid physical inventory variance direction.',
            ]);
        }

        return $this->recordMovementInternal(
            itemId: $itemId,
            warehouseId: $warehouseId,
            transactionType: $direction === 'IN'
                ? 'ADJUSTMENT_IN'
                : 'ADJUSTMENT_OUT',
            direction: $direction,
            quantity: $quantity,
            referenceNumber: $referenceNumber,
            createdBy: $createdBy,
            remarks: $remarks,
            transactionDate: $transactionDate,
            unitCost: null,
            fallbackUnitCost: $fallbackUnitCost,
            physicalInventoryCountId: $physicalInventoryCountId,
        );
    }

    /**
     * Shared movement implementation.
     *
     * The PIC authorization ID is internal to this service implementation.
     * Regular callers cannot pass it through recordMovement().
     */
    private function recordMovementInternal(
        int $itemId,
        int $warehouseId,
        string $transactionType,
        string $direction,
        string $quantity,
        ?string $referenceNumber,
        ?int $createdBy,
        ?string $remarks,
        ?string $transactionDate,
        ?string $unitCost,
        ?string $fallbackUnitCost,
        ?int $physicalInventoryCountId,
    ): InventoryTransaction {
        $movementTypes = [
            'OPENING' => 'IN',
            'RECEIPT' => 'IN',
            'SALE' => 'OUT',
            'ADJUSTMENT_IN' => 'IN',
            'ADJUSTMENT_OUT' => 'OUT',
            'TRANSFER_IN' => 'IN',
            'TRANSFER_OUT' => 'OUT',
        ];

        $transactionType = strtoupper($transactionType);
        $direction = strtoupper($direction);

        if (! isset($movementTypes[$transactionType])) {
            throw ValidationException::withMessages([
                'transaction_type' => 'Invalid inventory transaction type.',
            ]);
        }

        if ($movementTypes[$transactionType] !== $direction) {
            throw ValidationException::withMessages([
                'direction' => 'The movement direction does not match the transaction type.',
            ]);
        }

        $quantityInScaled = $this->toScaledQuantity($quantity);

        $normalizedQuantity = $this->fromScaledQuantity(
            $quantityInScaled
        );

        $normalizedUnitCost = null;

        $normalizedFallbackUnitCost = null;

        if ($fallbackUnitCost !== null) {
            $fallbackUnitCost = trim($fallbackUnitCost);

            if (!preg_match('/^\d{1,11}(\.\d{1,4})?$/', $fallbackUnitCost)) {
                throw ValidationException::withMessages([
                    'unit_cost' => 'The fallback unit cost must be a valid positive number with up to 4 decimal places.',
                ]);
            }

            [$whole, $decimal] = array_pad(
                explode('.', $fallbackUnitCost, 2),
                2,
                ''
            );

            $normalizedFallbackUnitCost = $whole . '.' . str_pad($decimal, 4, '0');
        }

        if ($unitCost !== null) {
            $unitCost = trim($unitCost);

            if (! preg_match('/^\d{1,11}(\.\d{1,4})?$/', $unitCost)) {
                throw ValidationException::withMessages([
                    'unit_cost' => 'Unit cost must be a valid non-negative number with up to four decimal places.',
                ]);
            }

            [$whole, $decimal] = array_pad(
                explode('.', $unitCost, 2),
                2,
                ''
            );

            $normalizedUnitCost = $whole . '.' . str_pad($decimal, 4, '0');
        }

        if ($quantityInScaled <= 0) {
            throw ValidationException::withMessages([
                'quantity' => 'The movement quantity must be greater than zero.',
            ]);
        }

        if (
            in_array($transactionType, ['RECEIPT', 'OPENING'], true)
            && $normalizedUnitCost === null
        ) {
            throw ValidationException::withMessages([
                'unit_cost' => 'A unit cost is required for receipt and opening inventory movements.',
            ]);
        }

        
        return DB::transaction(function () use (
            $itemId,
            $warehouseId,
            $transactionType,
            $direction,
            $quantityInScaled,
            $referenceNumber,
            $createdBy,
            $remarks,
            $transactionDate,
            $normalizedUnitCost,
            $normalizedFallbackUnitCost,
            $normalizedQuantity,
            $physicalInventoryCountId,
        ) {
            // Lock the warehouse first to coordinate all stock movements
            // with physical inventory count operations.
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($warehouseId);

            // Check whether a physical inventory count is active.
            $activeCount = PhysicalInventoryCount::query()
                ->where('warehouse_id', $warehouseId)
                ->where('status', 'IN_PROGRESS')
                ->lockForUpdate()
                ->first();

            if ($activeCount) {
                // Regular movements remain blocked during an active count.
                if (
                    $physicalInventoryCountId === null
                    || $activeCount->id !== $physicalInventoryCountId
                ) {
                    throw ValidationException::withMessages([
                        'warehouse' => 'Inventory movements are currently suspended because a physical inventory count is in progress for this warehouse.',
                    ]);
                }

                // Confirm that the authorized PIC is still active and
                // belongs to this warehouse.
                if (
                    $activeCount->warehouse_id !== $warehouseId
                    || $activeCount->status !== 'IN_PROGRESS'
                ) {
                    throw ValidationException::withMessages([
                        'physical_inventory_count' => 'The physical inventory count is no longer active.',
                    ]);
                }

                // Ensure this item is part of the count being posted.
                $countItemExists = PhysicalInventoryCountItem::query()
                    ->where(
                        'physical_inventory_count_id',
                        $physicalInventoryCountId
                    )
                    ->where('item_id', $itemId)
                    ->exists();

                if (! $countItemExists) {
                    throw ValidationException::withMessages([
                        'item' => 'This item does not belong to the physical inventory count.',
                    ]);
                }

                // PIC movements must reference the count number.
                if ($referenceNumber !== $activeCount->count_number) {
                    throw ValidationException::withMessages([
                        'reference_number' => 'The inventory transaction reference must match the physical inventory count number.',
                    ]);
                }
            } elseif ($physicalInventoryCountId !== null) {
                throw ValidationException::withMessages([
                    'physical_inventory_count' => 'The physical inventory count is no longer active.',
                ]);
            }

            // Lock the item to serialize movements for this item,
            // including when its stock record does not exist yet.
            $item = Item::query()
                ->lockForUpdate()
                ->findOrFail($itemId);

            // Create the stock record if this is the item's first movement
            // in this warehouse.
            InventoryStock::query()->firstOrCreate(
                [
                    'item_id' => $item->id,
                    'warehouse_id' => $warehouseId,
                ],
                [
                    'quantity' => 0,
                ]
            );

            $stock = InventoryStock::query()
                ->where('item_id', $item->id)
                ->where('warehouse_id', $warehouseId)
                ->lockForUpdate()
                ->firstOrFail();

            $reservations = collect();
            $availableQuantity = '0.0000';

            if ($direction === 'OUT') {
                $reservations = InventoryReservation::query()
                    ->where('item_id', $item->id)
                    ->where('warehouse_id', $warehouseId)
                    ->whereIn(
                        'status',
                        InventoryReservation::STOCK_COMMITMENT_STATUSES
                    )
                    ->orderBy('reserved_at')
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                $totalCommitted = '0.0000';

                foreach ($reservations as $reservation) {
                    $totalCommitted = bcadd(
                        $totalCommitted,
                        (string) $reservation->quantity,
                        4
                    );
                }

                $availableQuantity = bcsub(
                    (string) $stock->quantity,
                    $totalCommitted,
                    4
                );

                if (bccomp($availableQuantity, '0.0000', 4) < 0) {
                    $availableQuantity = '0.0000';
                }
            }    

            $currentBalance = $this->toScaledQuantity(
                (string) $stock->quantity
            );

            if (
                $direction === 'OUT'
                && $transactionType !== 'ADJUSTMENT_OUT'
                && bccomp(
                    $normalizedQuantity,
                    $availableQuantity,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'quantity' => 'Insufficient available stock after reservations. Available quantity: '
                        . $availableQuantity . '.',
                ]);
            }

            $newBalance = $direction === 'IN'
                ? $currentBalance + $quantityInScaled
                : $currentBalance - $quantityInScaled;

            if ($newBalance < 0 || $newBalance > 999999999999999) {
                throw ValidationException::withMessages([
                    'quantity' => 'The resulting stock balance is outside the allowed range.',
                ]);
            }

            if (
                $transactionType === 'ADJUSTMENT_OUT'
                && $direction === 'OUT'
            ) {
                $this->reconcileReservationsAfterStockReduction(
                    $reservations,
                    $this->fromScaledQuantity($newBalance)
                );
            } 

            $incomingCost = '0.0000';
            $totalCost = '0.0000';
            $newAverageCost = (string) $stock->average_cost;
            $newInventoryValue = (string) $stock->inventory_value;

            if ($direction === 'IN') {
                $incomingCost = $normalizedUnitCost
                    ?? (string) $stock->average_cost;

                // Use the PUR snapshot only for a PIC increase when
                // the warehouse has no established average cost.
                if (
                    $normalizedUnitCost === null
                    && $physicalInventoryCountId !== null
                    && bccomp($incomingCost, '0.0000', 4) <= 0
                ) {
                    $incomingCost = $normalizedFallbackUnitCost ?? $incomingCost;
                }

                $movementUnitCost = $incomingCost; 

                if (bccomp($incomingCost, '0.0000', 4) <= 0) {
                    throw ValidationException::withMessages([
                        'unit_cost' => 'A valid unit cost is required because this warehouse has no established average cost.',
                    ]);
                }

                $totalCost = bcmul(
                    $normalizedQuantity,
                    $incomingCost,
                    4
                );

                $newInventoryValue = bcadd(
                    (string) $stock->inventory_value,
                    $totalCost,
                    4
                );

                $newAverageCost = bcdiv(
                    $newInventoryValue,
                    $this->fromScaledQuantity($newBalance),
                    4
                );
            } else {
                // Use the current warehouse average cost for outgoing stock.
                $newAverageCost = (string) $stock->average_cost;
                $movementUnitCost = $newAverageCost;

                if (bccomp($newAverageCost, '0.0000', 4) <= 0) {
                    throw ValidationException::withMessages([
                        'unit_cost' => 'Cannot issue inventory because this warehouse has no valid average cost.',
                    ]);
                }

                $totalCost = bcmul(
                    $normalizedQuantity,
                    $newAverageCost,
                    4
                );

                $newInventoryValue = bcsub(
                    (string) $stock->inventory_value,
                    $totalCost,
                    4
                );

                if (bccomp($newInventoryValue, '0.0000', 4) < 0) {
                    throw ValidationException::withMessages([
                        'inventory_value' => 'The inventory value cannot become negative. Please review the warehouse inventory valuation.',
                    ]);
                }

                // Reset valuation when the warehouse has no remaining stock.
                if ($newBalance === 0) {
                    $newAverageCost = '0.0000';
                    $newInventoryValue = '0.0000';
                }
            }

            $stock->update([
                'quantity' => $this->fromScaledQuantity($newBalance),
                'average_cost' => $newAverageCost,
                'inventory_value' => $newInventoryValue,
            ]);

            return InventoryTransaction::query()->create([
                'item_id' => $item->id,
                'warehouse_id' => $warehouseId,
                'transaction_type' => $transactionType,
                'reference_number' => $referenceNumber,
                'quantity_in' => $direction === 'IN'
                    ? $normalizedQuantity
                    : '0.0000',
                'quantity_out' => $direction === 'OUT'
                    ? $normalizedQuantity
                    : '0.0000',
                'unit_cost' => $movementUnitCost,
                'total_cost' => $totalCost,    
                'balance_after' => $this->fromScaledQuantity($newBalance),
                'transaction_date' => $transactionDate
                    ? Carbon::parse($transactionDate)
                    : now(),
                'created_by' => $createdBy,
                'remarks' => $remarks,
            ]);
        }, 3);
    }

    private function reconcileReservationsAfterStockReduction(
        \Illuminate\Support\Collection $reservations,
        string $newPhysicalQuantity
    ): void {
        $totalCommitted = '0.0000';
        $alreadyReconciliationRequired = '0.0000';

        foreach ($reservations as $reservation) {
            $quantity = (string) $reservation->quantity;

            $totalCommitted = bcadd(
                $totalCommitted,
                $quantity,
                4
            );

            if (
                $reservation->status
                === InventoryReservation::STATUS_RECONCILIATION_REQUIRED
            ) {
                $alreadyReconciliationRequired = bcadd(
                    $alreadyReconciliationRequired,
                    $quantity,
                    4
                );
            }
        }

        // Calculate how much additional reservation quantity
        // must be marked for reconciliation.
        $shortfall = bcsub(
            $totalCommitted,
            $newPhysicalQuantity,
            4
        );

        $additionalShortfall = bcsub(
            $shortfall,
            $alreadyReconciliationRequired,
            4
        );

        if (bccomp($additionalShortfall, '0.0000', 4) <= 0) {
            return;
        }

        // Newest reservations are reconciled first.
        $activeReservations = $reservations
            ->where(
                'status',
                InventoryReservation::STATUS_ACTIVE
            )
            ->sort(function ($a, $b) {
                $dateComparison = strcmp(
                    (string) $b->reserved_at,
                    (string) $a->reserved_at
                );

                return $dateComparison !== 0
                    ? $dateComparison
                    : $b->id <=> $a->id;
            });

        foreach ($activeReservations as $reservation) {
            if (bccomp($additionalShortfall, '0.0000', 4) <= 0) {
                break;
            }

            $reservationQuantity = (string) $reservation->quantity;

            if (
                bccomp(
                    $reservationQuantity,
                    $additionalShortfall,
                    4
                ) <= 0
            ) {
                $reservation->update([
                    'status' => InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
                ]);

                $additionalShortfall = bcsub(
                    $additionalShortfall,
                    $reservationQuantity,
                    4
                );

                continue;
            }

            // Only part of this reservation is unsupported.
            // Preserve the supported quantity in the original row.
            $reconciliationQuantity = $additionalShortfall;

            $remainingActiveQuantity = bcsub(
                $reservationQuantity,
                $reconciliationQuantity,
                4
            );

            $reservation->update([
                'quantity' => $remainingActiveQuantity,
            ]);

            // Create a separate reconciliation-required record.
            InventoryReservation::query()->create([
                'sale_id' => $reservation->sale_id,
                'sale_item_id' => $reservation->sale_item_id,
                'item_id' => $reservation->item_id,
                'warehouse_id' => $reservation->warehouse_id,
                'base_uom_id' => $reservation->base_uom_id,
                'quantity' => $reconciliationQuantity,
                'status' => InventoryReservation::STATUS_RECONCILIATION_REQUIRED,
                'reserved_at' => $reservation->reserved_at,
                'reserved_by' => $reservation->reserved_by,
                'notes' => $reservation->notes,
            ]);

            $additionalShortfall = '0.0000';
        }

        if (bccomp($additionalShortfall, '0.0000', 4) > 0) {
            throw new \LogicException(
                'Unable to reconcile all reservation shortages.'
            );
        }
    }

    /**
     * Convert a decimal quantity into an integer scaled by 10,000.
     */
    private function toScaledQuantity(string $quantity): int
    {
        $quantity = trim($quantity);

        if (! preg_match('/^\d{1,11}(\.\d{1,4})?$/', $quantity)) {
            throw ValidationException::withMessages([
                'quantity' => 'Quantity must be a valid positive number with up to four decimal places.',
            ]);
        }

        [$whole, $decimal] = array_pad(
            explode('.', $quantity, 2),
            2,
            ''
        );

        return (int) $whole * 10000
            + (int) str_pad($decimal, 4, '0');
    }

    /**
     * Convert a scaled integer back into a four-decimal string.
     */
    private function fromScaledQuantity(int $quantity): string
    {
        return sprintf(
            '%d.%04d',
            intdiv($quantity, 10000),
            $quantity % 10000
        );
    }

    
}