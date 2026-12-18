<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Item;
use App\Models\OpeningInventory;
use App\Models\Warehouse;
use App\Services\OpeningInventoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class OpeningInventoryController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('opening-inventories.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:DRAFT,POSTED'],
            'warehouse_id' => [
                'nullable',
                'integer',
                'exists:warehouses,id',
            ],
        ]);

        $search = $validated['search'] ?? null;
        $status = $validated['status'] ?? null;
        $warehouseId = $validated['warehouse_id'] ?? null;

        $openingInventories = OpeningInventory::query()
            ->with([
                'warehouse:id,code,name',
                'creator:id,name',
                'poster:id,name',
            ])
            ->withCount('items')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('opening_number', 'like', "%{$search}%")
                        ->orWhere('remarks', 'like', "%{$search}%");
                });
            })
            ->when($status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($warehouseId, function ($query, $warehouseId) {
                $query->where('warehouse_id', $warehouseId);
            })
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/inventory/opening-inventories/index', [
            'openingInventories' => $openingInventories,

            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'filters' => [
                'search' => $search,
                'status' => $status,
                'warehouse_id' => $warehouseId,
            ],
        ]);
    }

    public function create()
    {
        Gate::authorize('opening-inventories.create');

        return Inertia::render('admin/inventory/opening-inventories/create', [
            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'items' => $this->activeItems(),
        ]);
    }

    public function store(
        Request $request,
        OpeningInventoryService $openingInventoryService
    ) {
        Gate::authorize('opening-inventories.create');

        $openingInventory = $openingInventoryService->createDraft(
            $request->all(),
            (int) $request->user()->id,
        );

        return redirect()
            ->route('opening-inventories.show', $openingInventory)
            ->with('success', 'Opening inventory draft created successfully.');
    }

    public function show(OpeningInventory $openingInventory)
    {
        Gate::authorize('opening-inventories.view');

        $openingInventory->load([
            'warehouse:id,code,name',
            'creator:id,name',
            'poster:id,name',
            'items.item:id,item_number,description,short_description,selling_uom_id',
            'items.item.sellingUom:id,code,name',
        ]);

        return Inertia::render('admin/inventory/opening-inventories/show', [
            'openingInventory' => $openingInventory,
        ]);
    }

    public function edit(OpeningInventory $openingInventory)
    {
        Gate::authorize('opening-inventories.create');

        if ($openingInventory->status !== 'DRAFT') {
            return redirect()
                ->route('opening-inventories.show', $openingInventory)
                ->with('error', 'Posted opening inventory documents cannot be edited.');
        }

        $openingInventory->load([
            'warehouse:id,code,name',
            'items.item:id,item_number,description,short_description,selling_uom_id',
            'items.item.sellingUom:id,code,name',
        ]);

        return Inertia::render('admin/inventory/opening-inventories/edit', [
            'openingInventory' => $openingInventory,

            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'items' => $this->activeItems(),
        ]);
    }

    public function update(
        Request $request,
        OpeningInventory $openingInventory,
        OpeningInventoryService $openingInventoryService
    ) {
        Gate::authorize('opening-inventories.create');

        $openingInventoryService->updateDraft(
            $openingInventory,
            $request->all(),
        );

        return redirect()
            ->route('opening-inventories.show', $openingInventory)
            ->with('success', 'Opening inventory draft updated successfully.');
    }

    public function post(
        OpeningInventory $openingInventory,
        OpeningInventoryService $openingInventoryService
    ) {
        Gate::authorize('opening-inventories.create');

        $openingInventoryService->post(
            $openingInventory,
            (int) auth()->id(),
        );

        return redirect()
            ->route('opening-inventories.show', $openingInventory)
            ->with('success', 'Opening inventory posted successfully.');
    }

    private function activeItems()
    {
        return Item::query()
            ->with('sellingUom:id,code,name')
            ->where('is_active', true)
            ->orderBy('item_number')
            ->get([
                'id',
                'item_number',
                'description',
                'short_description',
                'selling_uom_id',
            ]);
    }

    public function import(OpeningInventoryService $openingInventoryService)
    {
        Gate::authorize('opening-inventories.create');

        return Inertia::render('admin/inventory/opening-inventories/import', [
            'warehouses' => $openingInventoryService->availableWarehouses(),
        ]);
    }
}