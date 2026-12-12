<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use App\Models\InventoryTransaction;
use App\Models\Item;
use App\Models\InventoryStock;

class InventoryStockController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('inventory.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'warehouse_id' => [
                'nullable',
                'integer',
                'exists:warehouses,id',
            ],
        ]);

        $search = $validated['search'] ?? null;
        $warehouseId = $validated['warehouse_id'] ?? null;

        /*
        |--------------------------------------------------------------------------
        | Inventory Stock Listing
        |--------------------------------------------------------------------------
        | Start with active items and active warehouses.
        | Cross join ensures items without stock records are also displayed.
        | Left join retrieves existing stock quantities when available.
        */

        $stocks = DB::table('items')
            ->crossJoin('warehouses')
            ->leftJoin('inventory_stocks', function ($join) {
                $join->on('inventory_stocks.item_id', '=', 'items.id')
                    ->on('inventory_stocks.warehouse_id', '=', 'warehouses.id');
            })
            ->leftJoin('categories', 'categories.id', '=', 'items.category_id')
            ->leftJoin('uoms as selling_uoms', 'selling_uoms.id', '=', 'items.selling_uom_id')
            ->where('items.is_active', true)
            ->where('warehouses.is_active', true)
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('items.item_number', 'like', "%{$search}%")
                        ->orWhere('items.description', 'like', "%{$search}%")
                        ->orWhere('items.short_description', 'like', "%{$search}%");
                });
            })
            ->when($warehouseId, function ($query, $warehouseId) {
                $query->where('warehouses.id', $warehouseId);
            })
            ->select([
                'items.id as item_id',
                'items.item_number',
                'items.description',
                'items.short_description',
                'categories.name as category_name',
                'warehouses.id as warehouse_id',
                'warehouses.code as warehouse_code',
                'warehouses.name as warehouse_name',
                'selling_uoms.code as selling_uom_code',
                'selling_uoms.name as selling_uom_name',
            ])
            ->selectRaw('COALESCE(inventory_stocks.quantity, 0) as stock_quantity')
            ->selectRaw('COALESCE(inventory_stocks.reorder_level, 0) as reorder_level')
            ->orderBy('items.item_number')
            ->orderBy('warehouses.name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/inventory/stocks/index', [
            'stocks' => $stocks,

            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'filters' => [
                'search' => $search,
                'warehouse_id' => $warehouseId,
            ],
        ]);
    }


    public function show(Item $item, Warehouse $warehouse)
    {
        Gate::authorize('inventory.view');

        $item->load([
            'category:id,name',
            'sellingUom:id,code,name',
        ]);

        $stock = InventoryStock::query()
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->first();

        $stockQuantity = $stock?->quantity ?? '0.0000';
        $reorderLevel = $stock?->reorder_level ?? '0.0000';

        $transactions = InventoryTransaction::query()
            ->with('creator:id,name')
            ->where('item_id', $item->id)
            ->where('warehouse_id', $warehouse->id)
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/inventory/stocks/show', [
            'item' => $item,
            'warehouse' => $warehouse,
            'stockQuantity' => $stockQuantity,
            'transactions' => $transactions,
            'reorderLevel' => $reorderLevel,
            'canUpdateReorderLevel' => auth()->user()->can('inventory.reorder-level.update'),
        ]);
    }

    public function updateReorderLevel(Request $request, Item $item, Warehouse $warehouse)
    {
        Gate::authorize('inventory.reorder-level.update');

        $validated = $request->validate([
            'reorder_level' => [
                'required',
                'numeric',
                'decimal:0,4',
                'min:0',
                'max:99999999999.9999',
            ],
        ]);

        $stock = InventoryStock::firstOrNew([
            'item_id' => $item->id,
            'warehouse_id' => $warehouse->id,
        ]);

        if (!$stock->exists) {
            $stock->quantity = 0;
        }

        $stock->reorder_level = $validated['reorder_level'];
        $stock->save();

        return back()->with('success', 'Reorder level updated successfully.');
    }

}