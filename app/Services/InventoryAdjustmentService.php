<?php

namespace App\Services;

use App\Models\InventoryAdjustment;
use App\Models\Item;
use App\Models\Warehouse;
use App\Models\User;
use App\Models\InventoryStock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InventoryAdjustmentService
{
    public function __construct(
        private readonly InventoryService $inventoryService,
    ) {}

    /**
     * Create a manual inventory adjustment draft.
     */
    public function createDraft(
        array $data,
        int $createdBy,
    ): InventoryAdjustment {
        $validated = $this->validateDocumentData($data);

        return DB::transaction(function () use ($validated, $createdBy) {
            $adjustment = InventoryAdjustment::query()->create([
                'adjustment_number' => $this->generateAdjustmentNumber(),
                'warehouse_id' => $validated['warehouse_id'],
                'status' => 'DRAFT',
                'transaction_date' => $validated['transaction_date'],
                'remarks' => $validated['remarks'] ?? null,
                'created_by' => $createdBy,
            ]);

            foreach ($validated['items'] as $item) {
                $adjustment->items()->create([
                    'item_id' => $item['item_id'],
                    'adjustment_type' => $item['adjustment_type'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'] ?? null,
                    'remarks' => $item['remarks'],
                ]);
            }

            return $adjustment->load('items.item');
        });
    }

    /**
     * Update an existing manual inventory adjustment draft.
     */
    public function updateDraft(
        InventoryAdjustment $adjustment,
        array $data,
    ): InventoryAdjustment {
        $validated = $this->validateDocumentData($data);

        return DB::transaction(function () use (
            $adjustment,
            $validated,
        ) {
            $adjustment = InventoryAdjustment::query()
                ->lockForUpdate()
                ->findOrFail($adjustment->id);

            if ($adjustment->status !== 'DRAFT') {
                throw ValidationException::withMessages([
                    'inventory_adjustment' => 'Only draft inventory adjustments can be updated.',
                ]);
            }

            $adjustment->update([
                'warehouse_id' => $validated['warehouse_id'],
                'transaction_date' => $validated['transaction_date'],
                'remarks' => $validated['remarks'] ?? null,
            ]);

            $adjustment->items()->delete();

            foreach ($validated['items'] as $item) {
                $adjustment->items()->create([
                    'item_id' => $item['item_id'],
                    'adjustment_type' => $item['adjustment_type'],
                    'quantity' => $item['quantity'],
                    'remarks' => $item['remarks'],
                ]);
            }

            return $adjustment->load('items.item');
        });
    }

    /**
     * Post a manual inventory adjustment and record all stock movements.
     */
    public function post(
        InventoryAdjustment $adjustment,
        User $actor,
    ): InventoryAdjustment {
        return DB::transaction(function () use (
            $adjustment,
            $actor,
        ) {
            $adjustment = InventoryAdjustment::query()
                ->lockForUpdate()
                ->with('items')
                ->findOrFail($adjustment->id);

            if ($adjustment->status !== 'DRAFT') {
                throw ValidationException::withMessages([
                    'inventory_adjustment' => 'This inventory adjustment has already been posted or is no longer editable.',
                ]);
            }

            if ($adjustment->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'An inventory adjustment must contain at least one item.',
                ]);
            }

            // Lock the warehouse before locking any item records.
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($adjustment->warehouse_id);

            /*
             * Lock item records in a consistent order.
             */
            $itemIds = $adjustment->items
                ->pluck('item_id')
                ->unique()
                ->sort()
                ->values();

            $lockedItems = Item::query()
                ->whereIn('id', $itemIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            if ($lockedItems->count() !== $itemIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more items in this document no longer exist.',
                ]);
            }

            foreach ($adjustment->items as $index => $adjustmentItem) {
                $isIncrease = $adjustmentItem->adjustment_type === 'INCREASE';

                $unitCost = null;

                if ($isIncrease) {
                    $stock = InventoryStock::query()
                        ->where('item_id', $adjustmentItem->item_id)
                        ->where('warehouse_id', $adjustment->warehouse_id)
                        ->lockForUpdate()
                        ->first();

                    if ($stock === null || (float) $stock->average_cost <= 0) {
                        if ($adjustmentItem->unit_cost === null) {
                            throw ValidationException::withMessages([
                                "items.{$index}.unit_cost" =>
                                    'A unit cost is required when the warehouse has no established average cost.',
                            ]);
                        }

                        $unitCost = (string) $adjustmentItem->unit_cost;
                    }
                }

                $this->inventoryService->recordMovement(
                    itemId: $adjustmentItem->item_id,
                    warehouseId: $adjustment->warehouse_id,
                    transactionType: $isIncrease
                        ? 'ADJUSTMENT_IN'
                        : 'ADJUSTMENT_OUT',
                    direction: $isIncrease ? 'IN' : 'OUT',
                    quantity: (string) $adjustmentItem->quantity,
                    referenceNumber: $adjustment->adjustment_number,
                    actor: $actor,
                    createdBy: $actor->id,
                    remarks: $adjustmentItem->remarks,
                    transactionDate: $adjustment->transaction_date
                        ->toDateTimeString(),
                    unitCost: $unitCost,
                );
            }

            $adjustment->update([
                'status' => 'POSTED',
                'posted_by' => $actor->id,
                'posted_at' => now(),
            ]);

            return $adjustment->load([
                'warehouse',
                'items.item',
                'creator',
                'poster',
            ]);
        }, 3);
    }

    /**
     * Validate adjustment header and item data.
     */
    private function validateDocumentData(array $data): array
    {
        $validator = Validator::make($data, [
            'warehouse_id' => [
                'required',
                'integer',
                'exists:warehouses,id',
            ],
            'transaction_date' => [
                'required',
                'date',
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:5000',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.item_id' => [
                'required',
                'integer',
                'distinct',
                'exists:items,id',
            ],
            'items.*.adjustment_type' => [
                'required',
                'in:INCREASE,DECREASE',
            ],
            'items.*.quantity' => [
                'required',
                'regex:/^\d{1,11}(\.\d{1,4})?$/',
                'not_in:0,0.0,0.00,0.000,0.0000',
            ],
            'items.*.unit_cost' => [
                'nullable',
                'regex:/^\d{1,11}(\.\d{1,4})?$/',
            ],
            'items.*.remarks' => [
                'required',
                'string',
                'max:5000',
            ],
        ]);

        $validated = $validator->validate();

        foreach ($validated['items'] as $index => $item) {
            if ((float) $item['quantity'] <= 0) {
                throw ValidationException::withMessages([
                    "items.{$index}.quantity" => 'The adjustment quantity must be greater than zero.',
                ]);
            }
        }

        return $validated;
    }

    /**
     * Generate a unique, human-readable adjustment number.
     */
    private function generateAdjustmentNumber(): string
    {
        return 'ADJ-' . now()->format('Ym') . '-'
            . Str::upper(Str::random(8));
    }
}