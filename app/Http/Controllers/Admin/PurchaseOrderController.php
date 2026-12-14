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
    
    public function index(Request $request)
    {
        Gate::authorize('purchase-orders.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                Rule::in([
                    'draft',
                    'ordered',
                    'partially_received',
                    'fully_received',
                    'closed_incomplete',
                    'cancelled',
                ]),
            ],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? '';

        $purchaseOrders = PurchaseOrder::query()
            ->with([
                'supplier:id,name',
                'warehouse:id,name',
                'creator:id,name',
            ])
            ->withCount('items')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery
                        ->where('po_number', 'like', "%{$search}%")
                        ->orWhereHas('supplier', function ($supplierQuery) use ($search) {
                            $supplierQuery->where(
                                'name',
                                'like',
                                "%{$search}%"
                            );
                        });
                });
            })
            ->when($status !== '', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/purchase-orders/index', [
            'purchaseOrders' => $purchaseOrders,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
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
                ->with('notification', [
                    'type' => 'success',
                    'message' => "Purchase Order {$purchaseOrder->po_number} created successfully.",
                ]);
        });
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.view');

        $purchaseOrder->load([
            'supplier:id,name',
            'warehouse:id,name',
            'creator:id,name',
            'closedBy:id,name',
            'items.uom:id,code,name',
        ]);

        $items = $purchaseOrder->items->map(function ($line) {
            $quantity = (float) $line->quantity;
            $unitCost = (float) $line->unit_cost;

            return [
                'id' => $line->id,
                'item_id' => $line->item_id,
                'item_number' => $line->item_number,
                'description' => $line->description,
                'uom' => $line->uom
                    ? [
                        'id' => $line->uom->id,
                        'code' => $line->uom->code,
                        'name' => $line->uom->name,
                    ]
                    : null,
                'quantity' => $line->quantity,
                'received_qty' => $line->received_qty ?? '0',
                'unserved_qty' => $line->unserved_qty ?? '0',
                'uom_conversion' => $line->uom_conversion,
                'unit_cost' => $line->unit_cost,
                'line_total' => round($quantity * $unitCost, 4),
            ];
        });

        $totalAmount = $items->sum('line_total');

        return Inertia::render('admin/purchase-orders/show', [
            'purchaseOrder' => [
                'id' => $purchaseOrder->id,
                'po_number' => $purchaseOrder->po_number,
                'status' => $purchaseOrder->status,
                'supplier' => $purchaseOrder->supplier,
                'warehouse' => $purchaseOrder->warehouse,
                'creator' => $purchaseOrder->creator,
                'order_date' => $purchaseOrder->order_date?->format('Y-m-d'),
                'expected_date' => $purchaseOrder->expected_date?->format('Y-m-d'),
                'notes' => $purchaseOrder->notes,
                'created_at' => $purchaseOrder->created_at?->format('Y-m-d H:i'),
                'items' => $items,
                'closed_at' => $purchaseOrder->closed_at?->format('Y-m-d H:i'),
                'closed_by' => $purchaseOrder->closedBy,
                'closure_notes' => $purchaseOrder->closure_notes,
                'total_amount' => round($totalAmount, 4),
            ],
            'canEdit' => $purchaseOrder->status === 'draft'
                && Gate::allows('purchase-orders.update'),
            'canSubmit' => $purchaseOrder->status === 'draft'
                        && Gate::allows('purchase-orders.update'),

            'canCancel' => in_array(
                        $purchaseOrder->status,
                        ['draft', 'ordered'],
                        true
                    ) && Gate::allows('purchase-orders.update'),

        ]);
    }

    public function edit(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.update');

        abort_unless(
            $purchaseOrder->status === 'draft',
            403,
            'Only draft purchase orders can be edited.'
        );

        $purchaseOrder->load([
            'items.item.purchaseUom:id,code,name',
            'items.item.sellingUom:id,code,name',
            'items.item.prices' => function ($query) {
                $query->whereHas('priceType', function ($priceTypeQuery) {
                    $priceTypeQuery
                        ->where('code', 'PUR')
                        ->where('is_active', true);
                });
            },
            'items.uom:id,code,name',
        ]);

        $selectedItems = [];
        $formItems = [];

        foreach ($purchaseOrder->items as $index => $line) {
            $item = $line->item;

            $purchasePrice = $item?->prices->first()?->price;

            $purchaseQty = (float) ($item?->purchase_qty ?? 1);
            $sellingQty = (float) ($item?->selling_qty ?? 1);

            $conversionRatio = (
                $item &&
                $item->purchase_uom_id !== $item->selling_uom_id &&
                $sellingQty > 0
            )
                ? $purchaseQty / $sellingQty
                : 1;

            $selectedItems[$index] = [
                'id' => $line->item_id,
                'item_number' => $line->item_number,
                'description' => $line->description,
                'purchase_uom' => $item?->purchaseUom
                    ? [
                        'id' => $item->purchaseUom->id,
                        'code' => $item->purchaseUom->code,
                        'name' => $item->purchaseUom->name,
                    ]
                    : null,
                'selling_uom' => $item?->sellingUom
                    ? [
                        'id' => $item->sellingUom->id,
                        'code' => $item->sellingUom->code,
                        'name' => $item->sellingUom->name,
                    ]
                    : null,
                'conversion_ratio' => $conversionRatio,
                'purchase_price' => $purchasePrice,
            ];

            $formItems[] = [
                'item_id' => (string) $line->item_id,
                'uom_id' => (string) $line->uom_id,
                'uom_conversion' => (string) $line->uom_conversion,
                'quantity' => (string) $line->quantity,
                'unit_cost' => (string) round(
                    (float) ($purchasePrice ?? 0)
                        * (float) $line->uom_conversion,
                    4
                ),
            ];
        }

        return Inertia::render('admin/purchase-orders/edit', [
            'purchaseOrder' => [
                'id' => $purchaseOrder->id,
                'po_number' => $purchaseOrder->po_number,
                'supplier_id' => (string) $purchaseOrder->supplier_id,
                'warehouse_id' => (string) $purchaseOrder->warehouse_id,
                'order_date' => $purchaseOrder->order_date?->format('Y-m-d'),
                'expected_date' => $purchaseOrder->expected_date?->format('Y-m-d') ?? '',
                'notes' => $purchaseOrder->notes ?? '',
                'items' => $formItems,
            ],
            'selectedItems' => $selectedItems,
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

    
    public function update(Request $request, PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.update');

        abort_unless(
            $purchaseOrder->status === 'draft',
            403,
            'Only draft purchase orders can be edited.'
        );

        $validated = $request->validate([
            'supplier_id' => [
                'required',
                Rule::exists('suppliers', 'id')
                    ->where('is_active', true),
            ],
            'warehouse_id' => [
                'required',
                Rule::exists('warehouses', 'id')
                    ->where('is_active', true),
            ],
            'order_date' => ['required', 'date'],
            'expected_date' => [
                'nullable',
                'date',
                'after_or_equal:order_date',
            ],
            'notes' => ['nullable', 'string', 'max:1000'],

            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.item_id' => [
                'required',
                'integer',
                'distinct',
                'exists:items,id',
            ],
            'items.*.uom_id' => [
                'required',
                'integer',
                'exists:uoms,id',
            ],
            'items.*.quantity' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
        ]);

        DB::transaction(function () use ($validated, $purchaseOrder) {
            // Lock and reload the PO to prevent concurrent updates.
            $po = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($purchaseOrder->id);

            if ($po->status !== 'draft') {
                throw ValidationException::withMessages([
                    'status' => 'Only draft purchase orders can be edited.',
                ]);
            }

            $itemIds = collect($validated['items'])
                ->pluck('item_id')
                ->unique()
                ->values();

            $items = Item::query()
                ->whereIn('id', $itemIds)
                ->where('is_active', true)
                ->with([
                    'purchaseUom',
                    'sellingUom',
                    'prices' => function ($query) {
                        $query->whereHas('priceType', function ($priceTypeQuery) {
                            $priceTypeQuery
                                ->where('code', 'PUR')
                                ->where('is_active', true);
                        });
                    },
                ])
                ->get()
                ->keyBy('id');

            if ($items->count() !== $itemIds->count()) {
                throw ValidationException::withMessages([
                    'items' => 'One or more selected items are inactive or unavailable.',
                ]);
            }

            // Validate UOM selections and ensure each item has a PUR price.
            foreach ($validated['items'] as $index => $line) {
                $item = $items->get($line['item_id']);

                $allowedUomIds = array_filter([
                    $item->purchase_uom_id,
                    $item->selling_uom_id,
                ]);

                if (! in_array(
                    (int) $line['uom_id'],
                    array_map('intval', $allowedUomIds),
                    true
                )) {
                    throw ValidationException::withMessages([
                        "items.{$index}.uom_id" =>
                            'The selected UOM is not valid for this item.',
                    ]);
                }

                if (! $item->prices->first()) {
                    throw ValidationException::withMessages([
                        "items.{$index}.item_id" =>
                            'The selected item does not have an active PUR price.',
                    ]);
                }
            }

            $po->update([
                'supplier_id' => $validated['supplier_id'],
                'warehouse_id' => $validated['warehouse_id'],
                'order_date' => $validated['order_date'],
                'expected_date' => $validated['expected_date'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // Draft PO lines can be replaced because no stock has been posted.
            $po->items()->delete();

            foreach ($validated['items'] as $line) {
                $item = $items->get($line['item_id']);

                $purchasePrice = (float) $item->prices->first()->price;

                $selectedUomId = (int) $line['uom_id'];

                if (
                    $item->purchase_uom_id &&
                    $selectedUomId === (int) $item->purchase_uom_id &&
                    $item->purchase_uom_id !== $item->selling_uom_id
                ) {
                    $sellingQty = (float) $item->selling_qty;
                    $purchaseQty = (float) $item->purchase_qty;

                    if ($sellingQty <= 0 || $purchaseQty <= 0) {
                        throw ValidationException::withMessages([
                            'items' => 'The item has an invalid UOM conversion.',
                        ]);
                    }

                    $conversion = $purchaseQty / $sellingQty;
                } else {
                    $conversion = 1;
                }

                $unitCost = round($purchasePrice * $conversion, 4);

                $po->items()->create([
                    'item_id' => $item->id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom_id' => $selectedUomId,
                    'quantity' => $line['quantity'],
                    'uom_conversion' => $conversion,
                    'unit_cost' => $unitCost,
                ]);
            }
        });

        return redirect()
            ->route('purchase-orders.show', $purchaseOrder->id)
            ->with('notification', [
                'type' => 'success',
                'message' => 'Purchase order updated successfully.',
            ]);
    }
    
    public function submit(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.update');

        DB::transaction(function () use ($purchaseOrder) {
            $po = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($purchaseOrder->id);

            if ($po->status !== 'draft') {
                throw ValidationException::withMessages([
                    'status' => 'Only draft purchase orders can be confirmed.',
                ]);
            }

            if (! $po->items()->exists()) {
                throw ValidationException::withMessages([
                    'items' => 'A purchase order must contain at least one item.',
                ]);
            }

            $po->update([
                'status' => 'ordered',
            ]);
        });

        return redirect()
            ->route('purchase-orders.show', $purchaseOrder->id)
            ->with('notification', [
                'type' => 'success',
                'message' => 'Purchase order confirmed and ordered successfully.',
            ]);
    }

    
    public function cancel(PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.cancel-draft');

        DB::transaction(function () use ($purchaseOrder) {
            $po = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($purchaseOrder->id);

            if ($po->status !== 'draft') {
                throw ValidationException::withMessages([
                    'status' => 'Only draft purchase orders can be cancelled.',
                ]);
            }

            $po->update([
                'status' => 'cancelled',
            ]);
        });

        return redirect()
            ->route('purchase-orders.show', $purchaseOrder->id)
            ->with('notification', [
                'type' => 'success',
                'message' => 'Draft purchase order cancelled successfully.',
            ]);
    }


    public function close(Request $request, PurchaseOrder $purchaseOrder)
    {
        Gate::authorize('purchase-orders.close');

        $validated = $request->validate([
            'closure_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($purchaseOrder, $validated) {
            $po = PurchaseOrder::query()
                ->lockForUpdate()
                ->findOrFail($purchaseOrder->id);

            if ($po->closed_at !== null) {
                throw ValidationException::withMessages([
                    'status' => 'This purchase order has already been closed.',
                ]);
            }    

            if (! in_array(
                $po->status,
                ['ordered', 'partially_received', 'fully_received'],
                true
            )) {
                throw ValidationException::withMessages([
                    'status' => 'This purchase order cannot be closed in its current status.',
                ]);
            }

            // Lock receipt records before checking for outstanding verification.
            $hasOpenReceipts = $po->goodsReceipts()
                ->whereIn('status', ['draft', 'pending_verification'])
                ->lockForUpdate()
                ->exists();

            if ($hasOpenReceipts) {
                throw ValidationException::withMessages([
                    'status' => 'All draft and pending goods receipts must be resolved before closing this purchase order.',
                ]);
            }

            $items = $po->items()
                ->lockForUpdate()
                ->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages([
                    'items' => 'A purchase order without items cannot be closed.',
                ]);
            }

            $hasOutstandingQuantity = false;

            foreach ($items as $item) {
                $remainingQty = round(
                    (float) $item->quantity - (float) $item->received_qty,
                    4
                );

                if ($remainingQty < 0) {
                    throw ValidationException::withMessages([
                        'items' => 'Received quantities cannot exceed ordered quantities.',
                    ]);
                }

                if ($remainingQty > 0) {
                    $hasOutstandingQuantity = true;
                }
            }

            if ($hasOutstandingQuantity && empty(trim($validated['closure_notes'] ?? ''))) {
                throw ValidationException::withMessages([
                    'closure_notes' => 'A closure note is required when closing a purchase order with outstanding quantities.',
                ]);
            }

            foreach ($items as $item) {
                $remainingQty = round(
                    (float) $item->quantity - (float) $item->received_qty,
                    4
                );

                $item->update([
                    'unserved_qty' => $remainingQty,
                ]);
            }

            $po->update([
                'status' => $hasOutstandingQuantity
                    ? 'closed_incomplete'
                    : 'fully_received',
                'closed_at' => now(),
                'closed_by' => Auth::id(),
                'closure_notes' => $hasOutstandingQuantity
                    ? trim($validated['closure_notes'])
                    : null,
            ]);
        });

        return redirect()
            ->route('purchase-orders.show', $purchaseOrder->id)
            ->with('notification', [
                'type' => 'success',
                'message' => 'Purchase order closed successfully.',
            ]);
    }



    public function searchItems(Request $request)
    {
        abort_unless(
            Gate::allows('purchase-orders.create')
                || Gate::allows('purchase-orders.update'),
            403
        );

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