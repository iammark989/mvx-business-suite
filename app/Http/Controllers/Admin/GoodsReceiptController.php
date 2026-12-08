<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GoodsReceipt;
use App\Models\PurchaseOrder;
use App\Models\Warehouse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use App\Models\GoodsReceiptItem;
use App\Models\PurchaseOrderItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Http\JsonResponse;

class GoodsReceiptController extends Controller
{
        public function index(Request $request)
    {
        Gate::authorize('goods-receipts.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'in:draft,posted,cancelled'],
        ]);

        $search = $validated['search'] ?? null;
        $status = $validated['status'] ?? null;

        $goodsReceipts = GoodsReceipt::query()
            ->with([
                'purchaseOrder:id,po_number',
                'warehouse:id,code,name',
                'creator:id,name',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('gr_number', 'like', "%{$search}%")
                        ->orWhereHas('purchaseOrder', function ($query) use ($search) {
                            $query->where('po_number', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->orderByDesc('receipt_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/goods-receipts/index', [
            'goodsReceipts' => $goodsReceipts,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create()
    {
        Gate::authorize('goods-receipts.create');

        $purchaseOrders = PurchaseOrder::query()
            ->whereIn('status', ['ordered', 'partially_received'])
            ->with([
                'supplier:id,name',
                'warehouse:id,code,name',
            ])
            ->orderByDesc('order_date')
            ->get([
                'id',
                'po_number',
                'supplier_id',
                'warehouse_id',
                'order_date',
                'status',
            ]);

        return Inertia::render('admin/goods-receipts/create', [
            'purchaseOrders' => $purchaseOrders,
        ]);
    }



    public function store(Request $request)
    {
        Gate::authorize('goods-receipts.create');

        $validated = $request->validate([
            'purchase_order_id' => [
                'required',
                'integer',
                'exists:purchase_orders,id',
            ],
            'receipt_date' => [
                'required',
                'date',
            ],
            'notes' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.purchase_order_item_id' => [
                'required',
                'integer',
                'distinct',
                'exists:purchase_order_items,id',
            ],
            'items.*.quantity_received' => [
                'required',
                'numeric',
                'gt:0',
                'decimal:0,4',
            ],
        ]);

        $goodsReceipt = DB::transaction(function () use ($validated) {
            $purchaseOrder = PurchaseOrder::query()
                ->whereKey($validated['purchase_order_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($purchaseOrder->status, [
                'ordered',
                'partially_received',
            ], true)) {
                abort(422, 'Goods Receipt can only be created from an ordered or partially received Purchase Order.');
            }

            $goodsReceipt = GoodsReceipt::create([
                'gr_number' => 'GR-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6)),
                'purchase_order_id' => $purchaseOrder->id,
                'warehouse_id' => $purchaseOrder->warehouse_id,
                'receipt_date' => $validated['receipt_date'],
                'status' => 'draft',
                'notes' => $validated['notes'] ?? null,
                'created_by' => auth()->id(),
            ]);

            foreach ($validated['items'] as $row) {
                $poItem = PurchaseOrderItem::query()
                    ->where('purchase_order_id', $purchaseOrder->id)
                    ->whereKey($row['purchase_order_item_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                $orderedQty = (float) $poItem->quantity;
                $receivedQty = (float) $poItem->received_qty;
                $requestedQty = (float) $row['quantity_received'];

                $remainingQty = $orderedQty - $receivedQty;

                if ($requestedQty > $remainingQty) {
                    abort(
                        422,
                        "Received quantity for item {$poItem->item_number} exceeds the remaining quantity."
                    );
                }

                $conversion = (float) $poItem->uom_conversion;

                if ($conversion <= 0) {
                    abort(422, "Invalid UOM conversion for item {$poItem->item_number}.");
                }

                GoodsReceiptItem::create([
                    'goods_receipt_id' => $goodsReceipt->id,
                    'purchase_order_item_id' => $poItem->id,
                    'item_id' => $poItem->item_id,
                    'item_number' => $poItem->item_number,
                    'description' => $poItem->description,
                    'uom_id' => $poItem->uom_id,
                    'quantity_received' => $requestedQty,
                    'uom_conversion' => $conversion,
                    'stock_quantity' => $requestedQty * $conversion,
                    'unit_cost' => $poItem->unit_cost,
                ]);
            }

            return $goodsReceipt;
        });

        return redirect()
            ->route('goods-receipts.show', $goodsReceipt)
            ->with('success', 'Goods Receipt draft created successfully.');
    }


public function purchaseOrderItems(PurchaseOrder $purchaseOrder): JsonResponse
{
    Gate::authorize('goods-receipts.create');

    if (! in_array($purchaseOrder->status, ['ordered', 'partially_received'], true)) {
        abort(422, 'Only ordered or partially received purchase orders can be received.');
    }

    $items = PurchaseOrderItem::query()
        ->where('purchase_order_id', $purchaseOrder->id)
        ->whereRaw('quantity > COALESCE(received_qty, 0)')
        ->orderBy('id')
        ->get([
            'id',
            'item_id',
            'item_number',
            'description',
            'uom_id',
            'quantity',
            'received_qty',
            'uom_conversion',
            'unit_cost',
        ]);

    return response()->json([
        'purchase_order' => [
            'id' => $purchaseOrder->id,
            'po_number' => $purchaseOrder->po_number,
        ],

        'items' => $items->map(function ($item) {
            $receivedQty = (float) ($item->received_qty ?? 0);
            $orderedQty = (float) $item->quantity;
            $remainingQty = max(0, $orderedQty - $receivedQty);

            return [
                'purchase_order_item_id' => $item->id,
                'item_id' => $item->item_id,
                'item_number' => $item->item_number,
                'description' => $item->description,
                'uom_id' => $item->uom_id,
                'ordered_quantity' => $item->quantity,
                'received_quantity' => $item->received_qty ?? '0',
                'remaining_quantity' => number_format($remainingQty, 4, '.', ''),
                'uom_conversion' => $item->uom_conversion,
                'unit_cost' => $item->unit_cost,
            ];
        })->values(),
    ]);
}


public function show(GoodsReceipt $goodsReceipt)
{
    Gate::authorize('goods-receipts.view');

    $goodsReceipt->load([
        'purchaseOrder.supplier',
        'warehouse',
        'creator',
        'poster',
        'items.uom',
        'items.purchaseOrderItem',
    ]);

    return Inertia::render('admin/goods-receipts/show', [
        'goodsReceipt' => $goodsReceipt,
    ]);
}


}
