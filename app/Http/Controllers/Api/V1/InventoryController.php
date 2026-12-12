<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Item;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class InventoryController extends Controller
{
    /**
     * Search active items and retrieve their physical stock
     * and reorder levels per active warehouse.
     */
    public function search(Request $request)
    {
        Gate::authorize('inventory.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'warehouse_id' => [
                'nullable',
                'integer',
                'exists:warehouses,id',
            ],
            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        $search = trim($validated['search'] ?? '');

        // Follow the existing Item API search behavior.
        if (mb_strlen($search) < 2) {
            return response()->json([
                'data' => [],
            ]);
        }

        // Retrieve active warehouses.
        $warehousesQuery = Warehouse::query()
            ->where('is_active', true)
            ->orderBy('name');

        if (! empty($validated['warehouse_id'])) {
            $warehousesQuery->where('id', $validated['warehouse_id']);
        }

        $warehouses = $warehousesQuery
            ->get(['id', 'code', 'name']);

        if (! empty($validated['warehouse_id']) && $warehouses->isEmpty()) {
            return response()->json([
                'message' => 'The selected warehouse is inactive or unavailable.',
            ], 422);
        }

        $warehouseIds = $warehouses->pluck('id');

        // Retrieve matching active items and their existing stock records.
        $items = Item::query()
            ->where('is_active', true)
            ->where(function ($query) use ($search) {
                $query->where('item_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            })
            ->with([
                'category:id,name',
                'sellingUom:id,code,name',
                'inventoryStocks' => function ($query) use ($warehouseIds) {
                    $query->whereIn('warehouse_id', $warehouseIds)
                        ->select([
                            'id',
                            'item_id',
                            'warehouse_id',
                            'quantity',
                            'reorder_level',
                        ]);
                },
            ])
            ->orderBy('item_number')
            ->paginate($validated['per_page'] ?? 15);

        $data = $items->getCollection()->map(function ($item) use ($warehouses) {
            $stockRecords = $item->inventoryStocks->keyBy('warehouse_id');

            $warehouseStocks = $warehouses->map(function ($warehouse) use ($stockRecords) {
                $stock = $stockRecords->get($warehouse->id);

                $onHand = (float) ($stock?->quantity ?? 0);
                $reorderLevel = (float) ($stock?->reorder_level ?? 0);

                if ($onHand <= 0) {
                    $status = 'out_of_stock';
                } elseif ($reorderLevel > 0 && $onHand <= $reorderLevel) {
                    $status = 'low_stock';
                } elseif ($reorderLevel <= 0) {
                    $status = 'not_configured';
                } else {
                    $status = 'normal';
                }

                return [
                    'warehouse' => [
                        'id' => $warehouse->id,
                        'code' => $warehouse->code,
                        'name' => $warehouse->name,
                    ],
                    'on_hand' => $stock?->quantity ?? '0.0000',
                    'reorder_level' => $stock?->reorder_level ?? '0.0000',
                    'status' => $status,
                ];
            });

            return [
                'id' => $item->id,
                'item_number' => $item->item_number,
                'description' => $item->description,
                'short_description' => $item->short_description,

                'category' => $item->category
                    ? [
                        'id' => $item->category->id,
                        'name' => $item->category->name,
                    ]
                    : null,

                'selling_uom' => $item->sellingUom
                    ? [
                        'id' => $item->sellingUom->id,
                        'code' => $item->sellingUom->code,
                        'name' => $item->sellingUom->name,
                    ]
                    : null,

                'total_on_hand' => number_format(
                    $warehouseStocks->sum(fn ($stock) => (float) $stock['on_hand']),
                    4,
                    '.',
                    ''
                ),

                'warehouses' => $warehouseStocks->values(),
            ];
        });

        return response()->json([
            'data' => $data,
            'meta' => [
                'current_page' => $items->currentPage(),
                'per_page' => $items->perPage(),
                'last_page' => $items->lastPage(),
                'total' => $items->total(),
            ],
        ]);
    }
}