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
use Illuminate\Support\Facades\Auth;

class PurchaseOrderController extends Controller
{
    public function index()
    {
        Gate::authorize('purchase-orders.view');

       $purchaseOrders = PurchaseOrder::query()
            ->with([
                'supplier:id,name',
                'warehouse:id,name',
                'creator:id,name',
            ])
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
            'max:1000',
        ],

        'items' => [
            'required',
            'array',
            'min:1',
            'max:30',
        ],

        'items.*.item_id' => [
            'required',
            'integer',
            'distinct',
        ],

        'items.*.uom_id' => [
            'required',
            'integer',
            Rule::exists('uoms', 'id'),
        ],

        'items.*.quantity' => [
            'required',
            'numeric',
            'decimal:0,4',
            'gt:0',
        ],
    ]);

    return DB::transaction(function () use ($validated) {
        $itemIds = collect($validated['items'])
            ->pluck('item_id')
            ->map(fn ($id) => (int) $id)
            ->unique()
            ->values();

        /*
        |--------------------------------------------------------------------------
        | Load active items
        |--------------------------------------------------------------------------
        */

        $items = Item::query()
            ->whereIn('id', $itemIds)
            ->where('is_active', true)
            ->get()
            ->keyBy('id');

        if ($items->count() !== $itemIds->count()) {
            throw ValidationException::withMessages([
                'items' => 'One or more selected items are inactive or invalid.',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Load active PUR prices
        |--------------------------------------------------------------------------
        */

        $purchasePrices = DB::table('item_prices as ip')
            ->join('price_types as pt', 'pt.id', '=', 'ip.price_type_id')
            ->where('pt.code', 'PUR')
            ->where('pt.is_active', true)
            ->whereIn('ip.item_id', $itemIds)
            ->select([
                'ip.item_id',
                'ip.price',
            ])
            ->get()
            ->keyBy('item_id');

        /*
        |--------------------------------------------------------------------------
        | Create Purchase Order
        |--------------------------------------------------------------------------
        */

        $purchaseOrder = PurchaseOrder::create([
            'po_number' => 'TMP-' . Str::random(8),
            'supplier_id' => $validated['supplier_id'],
            'warehouse_id' => $validated['warehouse_id'],
            'order_date' => $validated['order_date'],
            'expected_date' => $validated['expected_date'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'draft',
            'created_by' => Auth::id(),
        ]);

        $purchaseOrder->update([
            'po_number' => 'PO-' . now()->format('Y') . '-'
                . str_pad(
                    (string) $purchaseOrder->id,
                    6,
                    '0',
                    STR_PAD_LEFT
                ),
        ]);

        /*
        |--------------------------------------------------------------------------
        | Create Purchase Order Items
        |--------------------------------------------------------------------------
        */

        foreach ($validated['items'] as $index => $line) {
            $itemId = (int) $line['item_id'];
            $uomId = (int) $line['uom_id'];

            $item = $items->get($itemId);
            $purchasePrice = $purchasePrices->get($itemId);

            if (!$purchasePrice) {
                throw ValidationException::withMessages([
                    "items.{$index}.item_id" =>
                        "Item {$item->item_number} does not have an active PUR price.",
                ]);
            }

            $purchaseUomId = (int) $item->purchase_uom_id;
            $sellingUomId = (int) $item->selling_uom_id;

            /*
            |--------------------------------------------------------------------------
            | Determine selected UOM and conversion
            |--------------------------------------------------------------------------
            */

            if ($uomId === $sellingUomId) {
                $conversion = 1;
            } elseif ($uomId === $purchaseUomId) {
                $purchaseQty = (float) $item->purchase_qty;
                $sellingQty = (float) $item->selling_qty;

                if ($purchaseQty <= 0 || $sellingQty <= 0) {
                    throw ValidationException::withMessages([
                        "items.{$index}.uom_id" =>
                            "Item {$item->item_number} has an invalid UOM conversion.",
                    ]);
                }

                $conversion = $purchaseQty / $sellingQty;
            } else {
                throw ValidationException::withMessages([
                    "items.{$index}.uom_id" =>
                        "The selected UOM is not valid for item {$item->item_number}.",
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | Calculate unit cost
            |--------------------------------------------------------------------------
            |
            | PUR price is stored per selling UOM.
            | Selected UOM unit cost = PUR price × conversion.
            |
            */

            $purPrice = (float) $purchasePrice->price;

            $unitCost = round(
                $purPrice * $conversion,
                4
            );

            $purchaseOrder->items()->create([
                'item_id' => $item->id,
                'item_number' => $item->item_number,
                'description' => $item->description,
                'uom_id' => $uomId,
                'uom_conversion' => $conversion,
                'quantity' => $line['quantity'],
                'unit_cost' => $unitCost,
            ]);
        }

        return redirect()
            ->route('purchase-orders.index')
            ->with('success', 'Purchase Order created successfully.');
    });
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