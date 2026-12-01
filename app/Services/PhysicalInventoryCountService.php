<?php

namespace App\Services;

use App\Models\PhysicalInventoryCount;
use App\Models\Warehouse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;

class PhysicalInventoryCountService
{
    /**
     * Create a physical inventory count draft.
     *
     * Creating a draft does not affect stock or suspend movements.
     */
    public function createDraft(
        array $data,
        ?int $createdBy = null
    ): PhysicalInventoryCount {
        $validated = Validator::make($data, [
            'warehouse_id' => [
                'required',
                'integer',
                'exists:warehouses,id',
            ],
            'count_date' => [
                'required',
                'date',
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:5000',
            ],
        ])->validate();

        return PhysicalInventoryCount::query()->create([
            'count_number' => $this->generateCountNumber(),
            'warehouse_id' => $validated['warehouse_id'],
            'status' => 'DRAFT',
            'count_date' => $validated['count_date'],
            'remarks' => $validated['remarks'] ?? null,
            'created_by' => $createdBy,
        ]);
    }

    /**
     * Start a physical inventory count.
     *
     * Captures the system stock of every active item,
     * including items with zero stock.
     */
    public function startCount(
        int $countId,
        ?int $startedBy = null
    ): PhysicalInventoryCount {
        return DB::transaction(function () use (
            $countId,
            $startedBy
        ) {
            $count = PhysicalInventoryCount::query()
                ->lockForUpdate()
                ->findOrFail($countId);

            if ($count->status !== 'DRAFT') {
                throw ValidationException::withMessages([
                    'status' => 'Only draft physical inventory counts can be started.',
                ]);
            }

            // Lock the warehouse first to coordinate with
            // InventoryService stock movement operations.
            $warehouse = Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($count->warehouse_id);

            // Prevent multiple active counts in one warehouse.
            $activeCountExists = PhysicalInventoryCount::query()
                ->where('warehouse_id', $warehouse->id)
                ->where('status', 'IN_PROGRESS')
                ->exists();

            if ($activeCountExists) {
                throw ValidationException::withMessages([
                    'warehouse' => 'Another physical inventory count is already in progress for this warehouse.',
                ]);
            }

            // Capture every active item, including items
            // without an existing inventory stock record.
            $items = DB::table('items')
                ->leftJoin('inventory_stocks', function ($join) use (
                    $warehouse
                ) {
                    $join->on(
                        'inventory_stocks.item_id',
                        '=',
                        'items.id'
                    )->where(
                        'inventory_stocks.warehouse_id',
                        '=',
                        $warehouse->id
                    );
                })
                ->where('items.is_active', true)
                ->select([
                    'items.id as item_id',
                    DB::raw(
                        'COALESCE(inventory_stocks.quantity, 0) as system_quantity'
                    ),
                ])
                ->orderBy('items.id')
                ->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'There are no active items available for this physical inventory count.',
                ]);
            }

            $count->items()->createMany(
                $items->map(fn ($item) => [
                    'item_id' => $item->item_id,
                    'system_quantity' => $item->system_quantity,
                ])->all()
            );

            $count->update([
                'status' => 'IN_PROGRESS',
                'started_by' => $startedBy,
                'started_at' => now(),
            ]);

            return $count->fresh([
                'warehouse',
                'items.item.sellingUom',
            ]);
        }, 3);
    }


    /**
     * Import actual counted quantities into a physical inventory count.
     *
     * The saved system quantities are authoritative.
     * Uploaded system quantities are never used.
     */
    public function importCountRows(
        int $countId,
        array $rows,
        string $originalFileName
    ): PhysicalInventoryCount {
        return DB::transaction(function () use (
            $countId,
            $rows,
            $originalFileName
        ) {
            $count = PhysicalInventoryCount::query()
                ->lockForUpdate()
                ->findOrFail($countId);

            if ($count->status !== 'IN_PROGRESS') {
                throw ValidationException::withMessages([
                    'status' => 'Actual counts can only be imported while the physical inventory count is in progress.',
                ]);
            }

            // Ignore completely blank spreadsheet rows.
            $rows = collect($rows)
                ->filter(fn ($row) => collect($row)->contains(
                    fn ($value) => $value !== null && trim((string) $value) !== ''
                ))
                ->values()
                ->all();

            if (empty($rows)) {
                throw ValidationException::withMessages([
                    'file' => 'The uploaded spreadsheet contains no count data.',
                ]);
            }

            $snapshotItems = $count->items()
                ->with('item:id,item_number')
                ->get()
                ->keyBy(fn ($item) => (string) $item->item->item_number);

            $validatedRows = [];
            $seenItemNumbers = [];

            foreach ($rows as $index => $row) {
            $rowNumber = $index + 2;

            // Excel may return numeric item numbers as integers.
            // Normalize them into 7-character strings.
            if (isset($row['item_number']) && is_scalar($row['item_number'])) {
                $itemNumberValue = trim((string) $row['item_number']);

                if (ctype_digit($itemNumberValue)) {
                    $row['item_number'] = str_pad(
                        $itemNumberValue,
                        7,
                        '0',
                        STR_PAD_LEFT
                    );
                } else {
                    $row['item_number'] = $itemNumberValue;
                }
            }

            $validated = Validator::make($row, [
                    'item_number' => [
                        'required',
                        'string',
                    ],
                    'actual_count' => [
                        'required',
                        'numeric',
                        'min:0',
                        'decimal:0,4',
                    ],
                    'remarks' => [
                        'nullable',
                        'string',
                        'max:5000',
                    ],
                ], [
                    'item_number.required' => "Item Number is required on row {$rowNumber}.",
                    'actual_count.required' => "Actual Count is required on row {$rowNumber}.",
                    'actual_count.numeric' => "Actual Count must be numeric on row {$rowNumber}.",
                    'actual_count.min' => "Actual Count cannot be negative on row {$rowNumber}.",
                    'actual_count.decimal' => "Actual Count must have no more than four decimal places on row {$rowNumber}.",
                ])->validate();

                $itemNumber = trim($validated['item_number']);

                if (isset($seenItemNumbers[$itemNumber])) {
                    throw ValidationException::withMessages([
                        'file' => "Duplicate item number {$itemNumber} found on row {$rowNumber}.",
                    ]);
                }

                $seenItemNumbers[$itemNumber] = true;

                if (!$snapshotItems->has($itemNumber)) {
                    throw ValidationException::withMessages([
                        'file' => "Item number {$itemNumber} on row {$rowNumber} does not belong to this physical inventory count.",
                    ]);
                }

                $snapshotItem = $snapshotItems->get($itemNumber);

                // Calculate variance using the database snapshot.
                // Never trust the uploaded System Quantity column.
                $systemQuantity = (float) $snapshotItem->system_quantity;
                $actualQuantity = (float) $validated['actual_count'];
                $variance = $actualQuantity - $systemQuantity;

                if (abs($variance) < 0.00005) {
                    $variance = 0;
                }

                $remarks = isset($validated['remarks'])
                    ? trim($validated['remarks'])
                    : null;

                if ($variance != 0 && empty($remarks)) {
                    throw ValidationException::withMessages([
                        'file' => "Remarks are required for item {$itemNumber} because it has a stock variance.",
                    ]);
                }

                $validatedRows[] = [
                    'count_item' => $snapshotItem,
                    'actual_quantity' => number_format(
                        $actualQuantity,
                        4,
                        '.',
                        ''
                    ),
                    'variance_quantity' => number_format(
                        $variance,
                        4,
                        '.',
                        ''
                    ),
                    'remarks' => $remarks ?: null,
                ];
            }

            // Every snapshot item must have an actual count.
            $missingItems = $snapshotItems->keys()
                ->diff(array_keys($seenItemNumbers));

            if ($missingItems->isNotEmpty()) {
                throw ValidationException::withMessages([
                    'file' => 'The uploaded spreadsheet is incomplete. Missing item numbers: '
                        . $missingItems->implode(', '),
                ]);
            }

            // Update only after all rows have passed validation.
            foreach ($validatedRows as $row) {
                $row['count_item']->update([
                    'actual_quantity' => $row['actual_quantity'],
                    'variance_quantity' => $row['variance_quantity'],
                    'remarks' => $row['remarks'],
                ]);
            }

            $count->update([
                'imported_file_name' => basename($originalFileName),
                'imported_at' => now(),
            ]);

            return $count->fresh([
                'warehouse',
                'items.item.sellingUom',
            ]);
        }, 3);
    }


    /**
     * Generate a unique physical inventory count number.
     */
    private function generateCountNumber(): string
    {
        do {
            $number = 'PIC-'
                . now()->format('Ym')
                . '-'
                . Str::upper(Str::random(8));
        } while (
            PhysicalInventoryCount::query()
                ->where('count_number', $number)
                ->exists()
        );

        return $number;
    }
}