<?php

namespace App\Services;

use App\Models\PhysicalInventoryCount;
use App\Models\Warehouse;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;

class PhysicalInventoryCountService
{


    public function __construct(
        private InventoryService $inventoryService
    ) {}

    /**
     * Create a physical inventory count draft.
     *
     * Only one non-cancelled count is allowed per warehouse.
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

        return DB::transaction(function () use (
            $validated,
            $createdBy
        ) {
            $warehouse = Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($validated['warehouse_id']);

            $existingCount = PhysicalInventoryCount::query()
                ->where('warehouse_id', $warehouse->id)
                ->whereIn('status', ['DRAFT', 'IN_PROGRESS'])
                ->exists();

            if ($existingCount) {
                throw ValidationException::withMessages([
                    'warehouse_id' => 'This warehouse already has a draft or in-progress physical inventory count.',
                ]);
            }

            return PhysicalInventoryCount::query()->create([
                'count_number' => $this->generateCountNumber(),
                'warehouse_id' => $warehouse->id,
                'status' => 'DRAFT',
                'count_date' => $validated['count_date'],
                'remarks' => $validated['remarks'] ?? null,
                'created_by' => $createdBy,
            ]);
        }, 3);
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
                ->with([
                    'item:id,item_number',
                    'item.prices' => function ($query) {
                        $query->whereHas('priceType', function ($priceTypeQuery) {
                            $priceTypeQuery->where('code', 'PUR');
                        });
                    },
                ])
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

            // Treat a blank Actual Count cell as null.
            // It will be interpreted as zero after validation.
            if (
                !isset($row['actual_count']) ||
                (
                    is_string($row['actual_count']) &&
                    trim($row['actual_count']) === ''
                )
            ) {
                $row['actual_count'] = null;
            }

            $validated = Validator::make($row, [
                    'item_number' => [
                        'required',
                        'string',
                    ],
                    'actual_count' => [
                        'nullable',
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

                $purchasePrice = $snapshotItem->item->prices->first();

                if (
                    !$purchasePrice ||
                    $purchasePrice->price === null ||
                    (float) $purchasePrice->price <= 0
                ) {
                    throw ValidationException::withMessages([
                        'file' => "Item {$itemNumber} does not have a valid PUR (Purchase Price). Please configure its Purchase Price before importing.",
                    ]);
                }

                // Calculate variance using the database snapshot.
                // Never trust the uploaded System Quantity column.
                $systemQuantity = (float) $snapshotItem->system_quantity;
                $actualQuantity = (float) (
                    $validated['actual_count'] ?? 0
                );
                $variance = $actualQuantity - $systemQuantity;

                if (abs($variance) < 0.00005) {
                    $variance = 0;
                }

                $remarks = isset($validated['remarks'])
                    ? trim($validated['remarks'])
                    : null;

                if ($variance != 0 && empty($remarks)) {
                    if ($actualQuantity == 0) {
                        $remarks = 'Not found during physical count';
                    } else {
                        throw ValidationException::withMessages([
                            'file' => "Remarks are required for item {$itemNumber} because it has a stock variance.",
                        ]);
                    }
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
                    'valuation_unit_cost' => number_format(
                        (float) $purchasePrice->price,
                        4,
                        '.',
                        ''
                    ),
                    'remarks' => $remarks ?: null,
                ];
            }

            // Reset all snapshot items first.
            // Items omitted from the uploaded spreadsheet remain excluded.
            foreach ($snapshotItems as $snapshotItem) {
                $snapshotItem->update([
                    'actual_quantity' => null,
                    'variance_quantity' => null,
                    'valuation_unit_cost' => null,
                    'is_included' => false,
                    'remarks' => null,
                ]);
            }

            // Include only items actually present in the uploaded spreadsheet.
            foreach ($validatedRows as $row) {
                $row['count_item']->update([
                    'actual_quantity' => $row['actual_quantity'],
                    'variance_quantity' => $row['variance_quantity'],
                    'valuation_unit_cost' => $row['valuation_unit_cost'],
                    'is_included' => true,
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
     * Cancel a physical inventory count.
     *
     * Posted counts cannot be cancelled because their inventory
     * movements have already been recorded.
     */
    public function cancelCount(
        int $countId,
        ?int $cancelledBy = null
    ): PhysicalInventoryCount {
        $initialCount = PhysicalInventoryCount::query()
            ->findOrFail($countId);

        return DB::transaction(function () use (
            $countId,
            $cancelledBy,
            $initialCount
        ) {
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialCount->warehouse_id);

            $count = PhysicalInventoryCount::query()
                ->lockForUpdate()
                ->findOrFail($countId);

            if (! in_array($count->status, ['DRAFT', 'IN_PROGRESS'], true)) {
                throw ValidationException::withMessages([
                    'status' => 'Only draft or in-progress physical inventory counts can be cancelled.',
                ]);
            }

            $count->update([
                'status' => 'CANCELLED',
                'cancelled_by' => $cancelledBy,
                'cancelled_at' => now(),
            ]);

            return $count->fresh([
                'warehouse',
                'creator',
                'canceller',
                'items',
            ]);
        }, 3);
    }

    /**
     * Post a physical inventory count and apply its stock variances.
     *
     * All variance movements and the final status update are atomic.
     */
    public function postCount(
        int $countId,
        User $actor
    ): PhysicalInventoryCount {
        // Read the warehouse ID first so we can lock the warehouse
        // before locking the count, matching InventoryService lock order.
        $initialCount = PhysicalInventoryCount::query()
            ->findOrFail($countId);

        return DB::transaction(function () use (
            $countId,
            $actor,
            $initialCount
        ) {
            Warehouse::query()
                ->lockForUpdate()
                ->findOrFail($initialCount->warehouse_id);

            $count = PhysicalInventoryCount::query()
                ->lockForUpdate()
                ->findOrFail($countId);

            if ($count->status !== 'IN_PROGRESS') {
                throw ValidationException::withMessages([
                    'status' => 'Only physical inventory counts in progress can be posted.',
                ]);
            }

            if ($count->imported_at === null) {
                throw ValidationException::withMessages([
                    'imported_at' => 'Import the actual count quantities before posting.',
                ]);
            }

            $countItems = $count->items()
                ->where('is_included', true)
                ->orderBy('item_id')
                ->lockForUpdate()
                ->get();

            if ($countItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'This physical inventory count has no items to post.',
                ]);
            }

            foreach ($countItems as $countItem) {
                if (
                    $countItem->actual_quantity === null
                    || $countItem->variance_quantity === null
                ) {
                    throw ValidationException::withMessages([
                        'items' => 'Every item must have an imported actual quantity before posting.',
                    ]);
                }

                if (
                    $countItem->valuation_unit_cost === null
                    || (float) $countItem->valuation_unit_cost <= 0
                ) {
                    throw ValidationException::withMessages([
                        'items' => "Item {$countItem->item->item_number} has no valid PUR price snapshot. Please re-import the count.",
                    ]);
                }

                $systemQuantity = $this->toScaledPostingQuantity(
                    (string) $countItem->system_quantity
                );

                $actualQuantity = $this->toScaledPostingQuantity(
                    (string) $countItem->actual_quantity
                );

                $savedVariance = $this->toScaledPostingQuantity(
                    (string) $countItem->variance_quantity
                );

                if ($systemQuantity < 0 || $actualQuantity < 0) {
                    throw ValidationException::withMessages([
                        'items' => 'System and actual quantities cannot be negative.',
                    ]);
                }

                // Recalculate using scaled integers to avoid float precision.
                $variance = $actualQuantity - $systemQuantity;

                if ($variance !== $savedVariance) {
                    throw ValidationException::withMessages([
                        'items' => 'A saved variance does not match its system and actual quantities. Please re-import the count.',
                    ]);
                }

                if ($variance === 0) {
                    continue;
                }

                if (empty(trim((string) $countItem->remarks))) {
                    throw ValidationException::withMessages([
                        'items' => 'Remarks are required for every item with a stock variance.',
                    ]);
                }

                $direction = $variance > 0 ? 'IN' : 'OUT';

                $quantity = $this->formatScaledPostingQuantity(
                    abs($variance)
                );

                $this->inventoryService
                    ->recordPhysicalInventoryCountVariance(
                        physicalInventoryCountId: $count->id,
                        itemId: $countItem->item_id,
                        warehouseId: $count->warehouse_id,
                        direction: $direction,
                        quantity: $quantity,
                        referenceNumber: $count->count_number,
                        actor: $actor,
                        createdBy: $actor->id,
                        remarks: $countItem->remarks,
                        transactionDate: $count->count_date->format('Y-m-d'),
                        fallbackUnitCost: (string) $countItem->valuation_unit_cost,
                    );
            }

            $count->update([
                'status' => 'POSTED',
                'posted_by' => $actor->id,
                'posted_at' => now(),
            ]);

            return $count->fresh([
                'warehouse',
                'items.item.sellingUom',
            ]);
        }, 3);
    }


    /**
     * Convert a signed decimal quantity into an integer scaled by 10,000.
     */
    private function toScaledPostingQuantity(string $quantity): int
    {
        $quantity = trim($quantity);

        if (! preg_match('/^-?\d{1,11}(\.\d{1,4})?$/', $quantity)) {
            throw ValidationException::withMessages([
                'items' => 'A physical inventory quantity has an invalid decimal format.',
            ]);
        }

        $negative = str_starts_with($quantity, '-');

        if ($negative) {
            $quantity = substr($quantity, 1);
        }

        [$whole, $decimal] = array_pad(
            explode('.', $quantity, 2),
            2,
            ''
        );

        $scaled = (int) $whole * 10000
            + (int) str_pad($decimal, 4, '0');

        return $negative ? -$scaled : $scaled;
    }

    /**
     * Convert a positive scaled quantity into a four-decimal string.
     */
    private function formatScaledPostingQuantity(int $quantity): string
    {
        return sprintf(
            '%d.%04d',
            intdiv($quantity, 10000),
            $quantity % 10000
        );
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