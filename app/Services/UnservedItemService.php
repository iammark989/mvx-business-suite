<?php

namespace App\Services;

use App\Models\UnservedItem;
use App\Models\User;
use App\Models\Warehouse;
use App\Models\SaleItem;
use App\Models\UnservedItemFulfillment;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UnservedItemService
{
    public function __construct(
        private readonly InventoryService $inventoryService
    ) {}

    /**
     * Fulfill all or part of an outstanding unserved sale item.
     *
     * The quantity must use the item's base selling UOM.
     */
    public function fulfill(
        int $unservedItemId,
        string $quantity,
        User $actor
    ): UnservedItem {
        if (! $actor->exists) {
            throw ValidationException::withMessages([
                'actor' => 'A valid authenticated user is required.',
            ]);
        }

        $normalizedQuantity = $this->normalizeQuantity($quantity);

        if (bccomp($normalizedQuantity, '0.0000', 4) <= 0) {
            throw ValidationException::withMessages([
                'quantity' => 'The fulfillment quantity must be greater than zero.',
            ]);
        }

        return DB::transaction(function () use (
            $unservedItemId,
            $normalizedQuantity,
            $actor
        ) {
            // Read the warehouse ID first so we can follow the
            // warehouse-first inventory locking convention.
            $initialRecord = UnservedItem::query()
                ->findOrFail($unservedItemId);

            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialRecord->warehouse_id);

            // Lock the unserved record before changing its quantities.
            $unservedItem = UnservedItem::query()
                ->lockForUpdate()
                ->findOrFail($unservedItemId);

            if (
                (int) $unservedItem->warehouse_id
                !== (int) $initialRecord->warehouse_id
            ) {
                throw ValidationException::withMessages([
                    'warehouse' => 'The unserved item warehouse changed during fulfillment. Please try again.',
                ]);
            }

            if ($unservedItem->status !== UnservedItem::STATUS_OPEN) {
                throw ValidationException::withMessages([
                    'status' => 'Only open unserved items can be fulfilled.',
                ]);
            }

            $outstandingQuantity = $this->normalizeQuantity(
                (string) $unservedItem->unserved_quantity
            );

            if (bccomp($outstandingQuantity, '0.0000', 4) <= 0) {
                throw ValidationException::withMessages([
                    'quantity' => 'This unserved item has no outstanding quantity.',
                ]);
            }

            if (
                bccomp(
                    $normalizedQuantity,
                    $outstandingQuantity,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'quantity' => 'The fulfillment quantity cannot exceed the outstanding unserved quantity.',
                ]);
            }

            // Lock the original sale item so its fulfillment total
            // remains synchronized with the unserved-item record.
            $saleItem = SaleItem::query()
                ->lockForUpdate()
                ->findOrFail($unservedItem->sale_item_id);

            if (
                (int) $saleItem->sale_id !== (int) $unservedItem->sale_id
                || (int) $saleItem->item_id !== (int) $unservedItem->item_id
            ) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The unserved item does not match its original sale item.',
                ]);
            }

            $conversionRatio = (string) $saleItem->uom_conversion;

            if (bccomp($conversionRatio, '0.0000', 4) <= 0) {
                throw ValidationException::withMessages([
                    'sale_item' => 'The original sale item has an invalid UOM conversion ratio.',
                ]);
            }

            // Convert the additional fulfillment from base selling UOM
            // back into the sale item's selected UOM.
            $selectedUomQuantity = bcdiv(
                $normalizedQuantity,
                $conversionRatio,
                4
            );

            // Ensure the conversion does not silently lose quantity
            // because of the four-decimal precision limit.
            $convertedBaseQuantity = bcmul(
                $selectedUomQuantity,
                $conversionRatio,
                4
            );

            if (bccomp($convertedBaseQuantity, $normalizedQuantity, 4) !== 0) {
                throw ValidationException::withMessages([
                    'quantity' => 'The fulfillment quantity cannot be represented accurately in the original sales UOM.',
                ]);
            }

            $newSaleItemFulfilledQuantity = bcadd(
                (string) $saleItem->fulfilled_quantity,
                $selectedUomQuantity,
                4
            );

            if (
                bccomp(
                    $newSaleItemFulfilledQuantity,
                    (string) $saleItem->quantity,
                    4
                ) > 0
            ) {
                throw ValidationException::withMessages([
                    'quantity' => 'The additional fulfillment would exceed the original sales quantity.',
                ]);
            }

            // This records the SALE inventory movement using the
            // warehouse's current average cost. It does not consume
            // the original sale reservation.
            $inventoryTransaction = $this->inventoryService
                ->recordUnservedSaleMovement(
                    unservedItem: $unservedItem,
                    quantity: $normalizedQuantity,
                    actor: $actor,
                );

            // Keep the original sale item's fulfilled quantity synchronized.
            // This field uses the selected sales UOM, not the base selling UOM.
            $saleItem->update([
                'fulfilled_quantity' => $newSaleItemFulfilledQuantity,
            ]);

            $newServedQuantity = bcadd(
                (string) $unservedItem->served_quantity,
                $normalizedQuantity,
                4
            );

            $newOutstandingQuantity = bcsub(
                $outstandingQuantity,
                $normalizedQuantity,
                4
            );

            $updates = [
                'served_quantity' => $newServedQuantity,
                'unserved_quantity' => $newOutstandingQuantity,
            ];

            if (bccomp($newOutstandingQuantity, '0.0000', 4) === 0) {
                $updates['status'] = UnservedItem::STATUS_RESOLVED;
                $updates['resolved_by'] = $actor->id;
                $updates['resolved_at'] = now();
            }

            $unservedItem->update($updates);

            UnservedItemFulfillment::query()->create([
                'unserved_item_id' => $unservedItem->id,
                'inventory_transaction_id' => $inventoryTransaction->id,
                'quantity' => $normalizedQuantity,
                'selected_uom_quantity' => $selectedUomQuantity,
                'uom_conversion' => $conversionRatio,
                'fulfilled_by' => $actor->id,
                'fulfilled_at' => now(),
            ]);

            return $unservedItem->fresh([
                'fulfillments.fulfiller',
                'fulfillments.inventoryTransaction',
            ]);
        }, 3);
    }

    /**
     * Validate and normalize a DECIMAL(15,4) quantity.
     */
    private function normalizeQuantity(string $quantity): string
    {
        $quantity = trim($quantity);

        if (! preg_match('/^\d{1,11}(\.\d{1,4})?$/', $quantity)) {
            throw ValidationException::withMessages([
                'quantity' => 'The fulfillment quantity must be a valid number with up to four decimal places.',
            ]);
        }

        [$whole, $decimal] = array_pad(
            explode('.', $quantity, 2),
            2,
            ''
        );

        return $whole . '.' . str_pad($decimal, 4, '0');
    }

    
}