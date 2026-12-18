<?php

namespace App\Services;

use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\OpeningInventory;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OpeningInventoryService
{
    public function __construct(
        private readonly InventoryService $inventoryService,
    ) {}

    /**
     * Create an opening inventory draft.
     */
    public function createDraft(
        array $data,
        int $createdBy,
    ): OpeningInventory {
        $validated = $this->validateDocumentData($data);

        return DB::transaction(function () use ($validated, $createdBy) {
            $openingInventory = OpeningInventory::query()->create([
                'opening_number' => $this->generateOpeningNumber(),
                'warehouse_id' => $validated['warehouse_id'],
                'status' => 'DRAFT',
                'transaction_date' => $validated['transaction_date'],
                'remarks' => $validated['remarks'] ?? null,
                'created_by' => $createdBy,
            ]);

            foreach ($validated['items'] as $item) {
                $openingInventory->items()->create([
                    'item_id' => $item['item_id'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                ]);
            }

            return $openingInventory->load('items.item');
        });
    }

    /**
     * Update an existing opening inventory draft.
     */
    public function updateDraft(
        OpeningInventory $openingInventory,
        array $data,
    ): OpeningInventory {
        $validated = $this->validateDocumentData($data);

        return DB::transaction(function () use (
            $openingInventory,
            $validated,
        ) {
            $openingInventory = OpeningInventory::query()
                ->lockForUpdate()
                ->findOrFail($openingInventory->id);

            if ($openingInventory->status !== 'DRAFT') {
                throw ValidationException::withMessages([
                    'opening_inventory' => 'Only draft opening inventory documents can be updated.',
                ]);
            }

            $openingInventory->update([
                'warehouse_id' => $validated['warehouse_id'],
                'transaction_date' => $validated['transaction_date'],
                'remarks' => $validated['remarks'] ?? null,
            ]);

            $openingInventory->items()->delete();

            foreach ($validated['items'] as $item) {
                $openingInventory->items()->create([
                    'item_id' => $item['item_id'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                ]);
            }

            return $openingInventory->load('items.item');
        });
    }

    /**
     * Post an opening inventory document and record all stock movements.
     */
    public function post(
        OpeningInventory $openingInventory,
        int $postedBy,
    ): OpeningInventory {
        return DB::transaction(function () use (
            $openingInventory,
            $postedBy,
        ) {
            $openingInventory = OpeningInventory::query()
                ->lockForUpdate()
                ->with('items')
                ->findOrFail($openingInventory->id);

            if ($openingInventory->status !== 'DRAFT') {
                throw ValidationException::withMessages([
                    'opening_inventory' => 'This opening inventory document has already been posted or is no longer editable.',
                ]);
            }

            if ($openingInventory->items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'An opening inventory document must contain at least one item.',
                ]);
            }

            // Lock the warehouse before locking any item records.
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($openingInventory->warehouse_id);

            $existingPostedOpening = OpeningInventory::query()
                    ->where('warehouse_id', $openingInventory->warehouse_id)
                    ->where('status', 'POSTED')
                    ->where('id', '!=', $openingInventory->id)
                    ->exists();

                if ($existingPostedOpening) {
                    throw ValidationException::withMessages([
                        'warehouse_id' => 'Opening inventory has already been posted for this warehouse. A warehouse can only have one opening inventory document.',
                    ]);
                }    

            /*
             * Lock item records in a consistent order.
             * This serializes opening checks for the same items.
             */
            $itemIds = $openingInventory->items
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

            foreach ($openingInventory->items as $openingItem) {
                $existingOpening = InventoryTransaction::query()
                    ->where('item_id', $openingItem->item_id)
                    ->where('warehouse_id', $openingInventory->warehouse_id)
                    ->where('transaction_type', 'OPENING')
                    ->exists();

                if ($existingOpening) {
                    throw ValidationException::withMessages([
                        'items' => "Item ID {$openingItem->item_id} already has a posted opening balance for this warehouse.",
                    ]);
                }

                $this->inventoryService->recordMovement(
                    itemId: $openingItem->item_id,
                    warehouseId: $openingInventory->warehouse_id,
                    transactionType: 'OPENING',
                    direction: 'IN',
                    quantity: (string) $openingItem->quantity,
                    unitCost: (string) $openingItem->unit_cost,
                    referenceNumber: $openingInventory->opening_number,
                    createdBy: $postedBy,
                    remarks: $openingInventory->remarks,
                    transactionDate: $openingInventory->transaction_date
                        ->toDateTimeString(),
                );
            }

            $openingInventory->update([
                'status' => 'POSTED',
                'posted_by' => $postedBy,
                'posted_at' => now(),
            ]);

            return $openingInventory->load([
                'warehouse',
                'items.item',
                'creator',
                'poster',
            ]);
        }, 3);
    }

    /**
     * Validate opening inventory header and item data.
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
            'items.*.quantity' => [
                'required',
                'regex:/^\d{1,11}(\.\d{1,4})?$/',
                'not_in:0,0.0,0.00,0.000,0.0000',
            ],
            'items.*.unit_cost' => [
                'required',
                'regex:/^\d{1,11}(\.\d{1,4})?$/',
                'not_in:0,0.0,0.00,0.000,0.0000',
            ],
        ]);

        $validated = $validator->validate();

        foreach ($validated['items'] as $index => $item) {
            if ((float) $item['quantity'] <= 0) {
                throw ValidationException::withMessages([
                    "items.{$index}.quantity" => 'The opening quantity must be greater than zero.',
                ]);
            }
        }

        return $validated;
    }

    /**
     * Generate a unique, human-readable opening inventory number.
     */
    private function generateOpeningNumber(): string
    {
        return 'OPN-' . now()->format('Ym') . '-'
            . Str::upper(Str::random(8));
    }

    /**
     * Get active warehouses that have not completed opening inventory.
     */
    public function availableWarehouses()
    {
        return Warehouse::query()
            ->where('is_active', true)
            ->whereDoesntHave('openingInventories', function ($query) {
                $query->where('status', 'POSTED');
            })
            ->orderBy('name')
            ->get(['id', 'code', 'name']);
    }
}