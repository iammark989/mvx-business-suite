<?php

namespace App\Http\Controllers\Admin;

use App\Models\Item;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

class PurchaseOrderController extends Controller
{
    public function index()
    {
        Gate::authorize('purchase-orders.view');

        $purchaseOrders = PurchaseOrder::query()
            ->with(['supplier:id,name', 'warehouse:id,name', 'creator:id,first_name,last_name'])
            ->withCount('items')
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/PurchaseOrders/Index', [
            'purchaseOrders' => $purchaseOrders,
        ]);
    }

    public function create()
    {
        Gate::authorize('purchase-orders.create');

        return Inertia::render('admin/purchase-orders/create', [
            'suppliers' => Supplier::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),

            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),

        ]);
    }

    
    public function store(Request $request)
    {
        Gate::authorize('purchase-orders.create');

        $validated = $request->validate([
            'supplier_id' => [
                'required',
                'integer',
                Rule::exists('suppliers', 'id')
                    ->where('is_active', true),
            ],

            'warehouse_id' => [
                'required',
                'integer',
                Rule::exists('warehouses', 'id')
                    ->where('is_active', true),
            ],

            'order_date' => [
                'required',
                'date',
            ],

            'expected_date' => [
                'nullable',
                'date',
                'after_or_equal:order_date',
            ],

            'notes' => [
                'nullable',
                'string',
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
                Rule::exists('items', 'id')
                    ->where('is_active', true),
            ],

            'items.*.quantity' => [
                'required',
                'numeric',
                'decimal:0,4',
                'gt:0',
            ],

            'items.*.unit_cost' => [
                'required',
                'numeric',
                'decimal:0,4',
                'min:0',
            ],
        ]);

        $purchaseOrder = DB::transaction(function () use ($validated, $request) {
            $items = Item::query()
                ->whereIn(
                    'id',
                    collect($validated['items'])->pluck('item_id')
                )
                ->where('is_active', true)
                ->get()
                ->keyBy('id');

            if ($items->count() !== count($validated['items'])) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected items are no longer active. Please refresh and try again.',
                ]);
            }

            $purchaseOrder = PurchaseOrder::create([
                'po_number' => 'TMP-' . Str::random(20),
                'supplier_id' => $validated['supplier_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'order_date' => $validated['order_date'],
                'expected_date' => $validated['expected_date'] ?? null,
                'status' => 'draft',
                'notes' => $validated['notes'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            $year = substr($validated['order_date'], 0, 4);

            $poNumber = 'PO-' . $year . '-' .
                str_pad(
                    (string) $purchaseOrder->id,
                    6,
                    '0',
                    STR_PAD_LEFT
                );

            $purchaseOrder->update([
                'po_number' => $poNumber,
            ]);

            foreach ($validated['items'] as $line) {
                $item = $items->get($line['item_id']);

                $purchaseOrder->items()->create([
                    'item_id' => $item->id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom_id' => $item->purchase_uom_id,
                    'quantity' => $line['quantity'],
                    'unit_cost' => $line['unit_cost'],
                ]);
            }

            return $purchaseOrder;
        });

        return redirect()
            ->route('purchase-orders.index')
            ->with(
                'success',
                "Purchase Order {$purchaseOrder->po_number} created successfully."
            );
    }


    public function show(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.view');

        // We will implement the PO detail page next.
    }

    public function update(Request $request, PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.update');

        // We will implement draft PO updates next.
    }

    public function submit(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.submit');

        // We will implement the PO submission workflow next.
    }

    public function searchItems(Request $request)
    {
        Gate::authorize('purchase-orders.create');

        $search = trim($request->query('q', ''));

        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        $items = Item::query()
            ->where('is_active', true)
            ->where(function ($query) use ($search) {
                $query
                    ->where('item_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->with([
                'purchaseUom:id,code,name',
                'sellingUom:id,code,name',
                'prices' => function ($query) {
                    $query
                        ->whereHas('priceType', function ($priceTypeQuery) {
                            $priceTypeQuery->where('code', 'PUR');
                        })
                        ->with('priceType:id,code');
                },
            ])
            ->orderBy('item_number')
            ->limit(25)
            ->get();

        return response()->json(
            $items->map(function ($item) {
                $purchasePrice = $item->prices->first()?->price;

                $purchaseQty = (float) $item->purchase_qty;
                $sellingQty = (float) $item->selling_qty;

                $conversionRatio = (
                    $item->purchase_uom_id === $item->selling_uom_id
                    || $sellingQty <= 0
                )
                    ? 1
                    : $purchaseQty / $sellingQty;

                return [
                    'id' => $item->id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,

                    'purchase_uom' => $item->purchaseUom,
                    'selling_uom' => $item->sellingUom,

                    'purchase_qty' => $item->purchase_qty,
                    'selling_qty' => $item->selling_qty,

                    'conversion_ratio' => $conversionRatio,

                    'purchase_price' => $purchasePrice,
                ];
            })
        );
    }
}