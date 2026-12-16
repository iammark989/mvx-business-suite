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
use Illuminate\Validation\ValidationException;
use App\Services\InventoryService;
use Illuminate\Validation\Rule;

class GoodsReceiptController extends Controller
{
        public function index(Request $request)
    {
        Gate::authorize('goods-receipts.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                'string',
                Rule::in([
                    'draft',
                    'pending_verification',
                    'returned',
                    'posted',
                    'cancelled',
                ]),
            ],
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

        return Inertia::render('admin/goods-receipts/create');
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
                $receivedQty = (float) ($poItem->received_qty ?? 0);
                $requestedQty = (float) $row['quantity_received'];

                $reservedQty = (float) GoodsReceiptItem::query()
                    ->where('purchase_order_item_id', $poItem->id)
                    ->whereHas('goodsReceipt', function ($query) {
                        $query->whereIn('status', ['draft', 'pending_verification']);
                    })
                    ->sum('quantity_received');

                $remainingQty = max(
                    0,
                    $orderedQty - $receivedQty - $reservedQty
                );

                if ($requestedQty > $remainingQty) {
                    throw ValidationException::withMessages([
                        'items' => "Item {$poItem->item_number} has only "
                            . number_format($remainingQty, 4)
                            . "Another Goods Receipt may have reserved some of the remaining quantity. "
                            . "Please review the quantities and try again.",
                    ]);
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

    public function update(Request $request, GoodsReceipt $goodsReceipt)
    {
        Gate::authorize('goods-receipts.update');

        $validated = $request->validate([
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

        DB::transaction(function () use ($validated, $goodsReceipt) {
            // Read the PO ID first, then lock in a consistent PO -> GR order.
            $purchaseOrderId = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->value('purchase_order_id');

            $purchaseOrder = PurchaseOrder::query()
                ->whereKey($purchaseOrderId)
                ->lockForUpdate()
                ->firstOrFail();

            $receipt = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($receipt->status, ['draft', 'returned'], true)) {
                abort(422, 'Only draft or returned Goods Receipts can be edited.');
            }

            if (! in_array($purchaseOrder->status, ['ordered', 'partially_received'], true)) {
                abort(422, 'This Purchase Order can no longer receive goods.');
            }

            foreach ($validated['items'] as $row) {
                $poItem = PurchaseOrderItem::query()
                    ->where('purchase_order_id', $purchaseOrder->id)
                    ->whereKey($row['purchase_order_item_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                $orderedQty = (float) $poItem->quantity;
                $receivedQty = (float) ($poItem->received_qty ?? 0);
                $requestedQty = (float) $row['quantity_received'];

                // Exclude this receipt because its items are being replaced.
                $reservedQty = (float) GoodsReceiptItem::query()
                    ->where('purchase_order_item_id', $poItem->id)
                    ->where('goods_receipt_id', '!=', $receipt->id)
                    ->whereHas('goodsReceipt', function ($query) {
                        $query->whereIn('status', ['draft', 'pending_verification']);
                    })
                    ->sum('quantity_received');

                $remainingQty = max(
                    0,
                    $orderedQty - $receivedQty - $reservedQty
                );

                if ($requestedQty > $remainingQty) {
                    throw ValidationException::withMessages([
                        'items' => "Item {$poItem->item_number} has only "
                            . number_format($remainingQty, 4)
                            . " available to receive.",
                    ]);
                }

                $conversion = (float) $poItem->uom_conversion;

                if ($conversion <= 0) {
                    abort(422, "Invalid UOM conversion for item {$poItem->item_number}.");
                }
            }

            // Remove old receipt lines and recreate the corrected lines.
            GoodsReceiptItem::query()
                ->where('goods_receipt_id', $receipt->id)
                ->delete();

            foreach ($validated['items'] as $row) {
                $poItem = PurchaseOrderItem::query()
                    ->where('purchase_order_id', $purchaseOrder->id)
                    ->whereKey($row['purchase_order_item_id'])
                    ->firstOrFail();

                $requestedQty = (float) $row['quantity_received'];
                $conversion = (float) $poItem->uom_conversion;

                GoodsReceiptItem::create([
                    'goods_receipt_id' => $receipt->id,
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

            $receipt->update([
                'receipt_date' => $validated['receipt_date'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return redirect()
            ->route('goods-receipts.show', $goodsReceipt)
            ->with('success', 'Goods Receipt updated successfully.');
    }

    public function edit(GoodsReceipt $goodsReceipt)
    {
        Gate::authorize('goods-receipts.update');

        if (! in_array($goodsReceipt->status, ['draft', 'returned'], true)) {
            abort(403, 'Only draft or returned Goods Receipts can be edited.');
        }

        $goodsReceipt->load([
            'purchaseOrder.supplier',
            'warehouse',
            'items.uom',
            'items.purchaseOrderItem',
        ]);

        return Inertia::render('admin/goods-receipts/edit', [
            'goodsReceipt' => $goodsReceipt,
        ]);
    }


    public function submit(GoodsReceipt $goodsReceipt)
    {
        Gate::authorize('goods-receipts.submit');

        DB::transaction(function () use ($goodsReceipt) {
            // Lock the Purchase Order first to maintain consistent lock ordering.
            $purchaseOrderId = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->value('purchase_order_id');

            $purchaseOrder = PurchaseOrder::query()
                ->whereKey($purchaseOrderId)
                ->lockForUpdate()
                ->firstOrFail();

            $receipt = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($receipt->status, ['draft', 'returned'], true)) {
                abort(422, 'Only draft or returned Goods Receipts can be submitted.');
            }

            if (! in_array($purchaseOrder->status, ['ordered', 'partially_received'], true)) {
                abort(422, 'This Purchase Order can no longer receive goods.');
            }

            $items = GoodsReceiptItem::query()
                ->where('goods_receipt_id', $receipt->id)
                ->orderBy('id')
                ->get();

            if ($items->isEmpty()) {
                abort(422, 'Cannot submit a Goods Receipt without items.');
            }

            foreach ($items as $receiptItem) {
                $poItem = PurchaseOrderItem::query()
                    ->where('purchase_order_id', $purchaseOrder->id)
                    ->whereKey($receiptItem->purchase_order_item_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $orderedQty = (float) $poItem->quantity;
                $receivedQty = (float) ($poItem->received_qty ?? 0);
                $requestedQty = (float) $receiptItem->quantity_received;

                // Exclude this receipt from reservations.
                $otherReservedQty = (float) GoodsReceiptItem::query()
                    ->where('purchase_order_item_id', $poItem->id)
                    ->where('goods_receipt_id', '!=', $receipt->id)
                    ->whereHas('goodsReceipt', function ($query) {
                        $query->whereIn('status', ['draft', 'pending_verification']);
                    })
                    ->sum('quantity_received');

                $remainingQty = max(
                    0,
                    $orderedQty - $receivedQty - $otherReservedQty
                );

                if ($requestedQty <= 0 || $requestedQty > $remainingQty) {
                    throw ValidationException::withMessages([
                        'items' => "Item {$poItem->item_number} exceeds the available PO quantity. "
                            . "Available quantity: "
                            . number_format($remainingQty, 4),
                    ]);
                }
            }

            $receipt->update([
                'status' => 'pending_verification',
                'submitted_by' => auth()->id(),
                'submitted_at' => now(),
            ]);
        });

        return redirect()
            ->route('goods-receipts.show', $goodsReceipt)
            ->with('success', 'Goods Receipt submitted for Accounting verification.');
    }

    public function returnForCorrection(Request $request, GoodsReceipt $goodsReceipt)
    {
        Gate::authorize('goods-receipts.return');

        $validated = $request->validate([
            'return_reason' => [
                'required',
                'string',
                'min:5',
                'max:2000',
            ],
        ]);

        DB::transaction(function () use ($validated, $goodsReceipt) {
            $purchaseOrderId = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->value('purchase_order_id');

            PurchaseOrder::query()
                ->whereKey($purchaseOrderId)
                ->lockForUpdate()
                ->firstOrFail();

            $receipt = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($receipt->status !== 'pending_verification') {
                abort(422, 'Only pending-verification Goods Receipts can be returned.');
            }

            $receipt->returnHistory()->create([
                'returned_by' => auth()->id(),
                'return_reason' => trim($validated['return_reason']),
                'returned_at' => now(),
            ]);

            $receipt->update([
                'status' => 'returned',
            ]);
        });

        return redirect()
            ->route('goods-receipts.show', $goodsReceipt)
            ->with('success', 'Goods Receipt returned to Warehouseman for correction.');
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

        // Total quantities reserved by draft and pending-verification Goods Receipts.
        $reservedQuantities = GoodsReceiptItem::query()
            ->selectRaw('purchase_order_item_id, SUM(quantity_received) as reserved_quantity')
            ->whereIn('purchase_order_item_id', $items->pluck('id'))
            ->whereHas('goodsReceipt', function ($query) {
                $query->whereIn('status', ['draft', 'pending_verification']);
            })
            ->groupBy('purchase_order_item_id')
            ->pluck('reserved_quantity', 'purchase_order_item_id');

        return response()->json([
            'purchase_order' => [
                'id' => $purchaseOrder->id,
                'po_number' => $purchaseOrder->po_number,
            ],

            'items' => $items->map(function ($item) use ($reservedQuantities) {
                $receivedQty = (float) ($item->received_qty ?? 0);
                $orderedQty = (float) $item->quantity;

                $reservedQty = (float) (
                    $reservedQuantities[$item->id] ?? 0
                );

                $remainingQty = max(
                    0,
                    $orderedQty - $receivedQty - $reservedQty
                );

                return [
                    'purchase_order_item_id' => $item->id,
                    'item_id' => $item->item_id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom_id' => $item->uom_id,
                    'ordered_quantity' => $item->quantity,
                    'received_quantity' => $item->received_qty ?? '0',
                    'draft_reserved_quantity' => number_format($reservedQty, 4, '.', ''),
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
            'submitter',
            'poster',
            'returnHistory.returner',
            'items.uom',
            'items.purchaseOrderItem',
        ]);

        return Inertia::render('admin/goods-receipts/show', [
            'goodsReceipt' => $goodsReceipt,
        ]);
    }

    public function cancel(GoodsReceipt $goodsReceipt)
    {
        Gate::authorize('goods-receipts.cancel');

        DB::transaction(function () use ($goodsReceipt) {
            $receipt = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($receipt->status !== 'draft') {
                abort(422, 'Only draft Goods Receipts can be cancelled.');
            }

            $receipt->update([
                'status' => 'cancelled',
            ]);
        });

        return redirect(
            "/admin/goods-receipts/{$goodsReceipt->id}"
        )->with(
            'success',
            'Goods Receipt cancelled successfully.'
        );
    }


    public function searchPurchaseOrders(Request $request): JsonResponse
    {
        Gate::authorize('goods-receipts.create');

        $validated = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        $search = trim($validated['q']);

        $purchaseOrders = PurchaseOrder::query()
            ->whereIn('status', ['ordered', 'partially_received'])
            ->where(function ($query) use ($search) {
                $query->where('po_number', 'like', "%{$search}%")
                    ->orWhereHas('supplier', function ($query) use ($search) {
                        $query->where('name', 'like', "%{$search}%");
                    });
            })
            ->with([
                'supplier:id,name',
                'warehouse:id,code,name',
            ])
            ->orderByDesc('order_date')
            ->orderByDesc('id')
            ->limit(10)
            ->get([
                'id',
                'po_number',
                'supplier_id',
                'warehouse_id',
                'order_date',
                'status',
            ]);

        return response()->json(
            $purchaseOrders->map(function ($purchaseOrder) {
                return [
                    'id' => $purchaseOrder->id,
                    'po_number' => $purchaseOrder->po_number,
                    'supplier_name' => $purchaseOrder->supplier?->name,
                    'warehouse_code' => $purchaseOrder->warehouse?->code,
                    'warehouse_name' => $purchaseOrder->warehouse?->name,
                    'order_date' => $purchaseOrder->order_date,
                    'status' => $purchaseOrder->status,
                ];
            })->values()
        );
    }

    
    public function post(GoodsReceipt $goodsReceipt)
    {
        // Verification and posting are one atomic Accounting action.
        Gate::authorize('goods-receipts.verify');
        Gate::authorize('goods-receipts.post');

        DB::transaction(function () use ($goodsReceipt) {
            // Lock the PO first to maintain consistent lock ordering.
            $purchaseOrderId = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->value('purchase_order_id');

            $purchaseOrder = PurchaseOrder::query()
                ->whereKey($purchaseOrderId)
                ->lockForUpdate()
                ->firstOrFail();

            $receipt = GoodsReceipt::query()
                ->whereKey($goodsReceipt->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($receipt->purchase_order_id !== $purchaseOrder->id) {
                abort(422, 'Goods Receipt Purchase Order reference has changed.');
            }

            if ($receipt->status !== 'pending_verification') {
                abort(422, 'Only pending-verification Goods Receipts can be posted.');
            }

            // Prevent the creator from posting their own receipt.
            $user = auth()->user();

            if (
                (int) $receipt->created_by === (int) auth()->id()
                && ! $user->hasRole('System Administrator')
            ) {
                abort(403, 'You cannot post your own Goods Receipt.');
            }

            if (! in_array($purchaseOrder->status, ['ordered', 'partially_received'], true)) {
                abort(422, 'This Purchase Order cannot receive goods.');
            }

            $items = GoodsReceiptItem::query()
                ->where('goods_receipt_id', $receipt->id)
                ->orderBy('id')
                ->get();

            if ($items->isEmpty()) {
                abort(422, 'Cannot post a Goods Receipt without items.');
            }

            foreach ($items as $receiptItem) {
                $poItem = PurchaseOrderItem::query()
                    ->whereKey($receiptItem->purchase_order_item_id)
                    ->where('purchase_order_id', $purchaseOrder->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $conversion = (string) $receiptItem->uom_conversion;
                $purchaseUnitCost = (string) $receiptItem->unit_cost;

                if (bccomp($conversion, '0', 4) <= 0) {
                    throw ValidationException::withMessages([
                        'items' => "Invalid UOM conversion for item {$receiptItem->item_number}.",
                    ]);
                }

                $baseUnitCost = bcdiv($purchaseUnitCost, $conversion, 4);    

                $receivedQty = (float) $receiptItem->quantity_received;
                $orderedQty = (float) $poItem->quantity;
                $alreadyReceivedQty = (float) ($poItem->received_qty ?? 0);

                // Exclude this receipt, but respect all other active reservations.
                $otherReservedQty = (float) GoodsReceiptItem::query()
                    ->where('purchase_order_item_id', $poItem->id)
                    ->where('goods_receipt_id', '!=', $receipt->id)
                    ->whereHas('goodsReceipt', function ($query) {
                        $query->whereIn('status', ['draft', 'pending_verification']);
                    })
                    ->sum('quantity_received');

                $remainingQty = max(
                    0,
                    $orderedQty - $alreadyReceivedQty - $otherReservedQty
                );

                if ($receivedQty <= 0 || $receivedQty > $remainingQty) {
                    abort(
                        422,
                        "Received quantity exceeds the available PO quantity for item {$poItem->item_number}. "
                        . "Available quantity: " . number_format($remainingQty, 4)
                    );
                }

                // Post physical inventory movement.
                app(InventoryService::class)->recordMovement(
                    itemId: $receiptItem->item_id,
                    warehouseId: $receipt->warehouse_id,
                    transactionType: 'RECEIPT',
                    direction: 'IN',
                    quantity: (string) $receiptItem->stock_quantity,
                    unitCost: $baseUnitCost,
                    referenceNumber: $receipt->gr_number,
                    createdBy: auth()->id(),
                    remarks: "Goods Receipt {$receipt->gr_number}",
                    transactionDate: $receipt->receipt_date->toDateString(),
                );

                // Update PO received quantity after successful inventory movement.
                $poItem->received_qty = $alreadyReceivedQty + $receivedQty;
                $poItem->save();
            }

            $allPoItems = PurchaseOrderItem::query()
                ->where('purchase_order_id', $purchaseOrder->id)
                ->get(['quantity', 'received_qty']);

            $allReceived = $allPoItems->every(
                fn ($item) => (float) ($item->received_qty ?? 0) >= (float) $item->quantity
            );

            $purchaseOrder->status = $allReceived
                ? 'fully_received'
                : 'partially_received';

            $purchaseOrder->save();

            // Mark the receipt as posted only after all movements succeed.
            $receipt->status = 'posted';
            $receipt->posted_by = auth()->id();
            $receipt->posted_at = now();
            $receipt->save();
        });

        return redirect()
            ->route('goods-receipts.show', $goodsReceipt)
            ->with('success', 'Goods Receipt verified and posted successfully.');
    }

    public function editPurchaseOrderItems(
        GoodsReceipt $goodsReceipt
    ): JsonResponse {
        Gate::authorize('goods-receipts.update');

        if (! in_array($goodsReceipt->status, ['draft', 'returned'], true)) {
            abort(422, 'Only draft or returned Goods Receipts can be edited.');
        }

        $goodsReceipt->load('items');

        $purchaseOrder = PurchaseOrder::query()
            ->whereKey($goodsReceipt->purchase_order_id)
            ->firstOrFail();

        if (! in_array($purchaseOrder->status, ['ordered', 'partially_received'], true)) {
            abort(422, 'This Purchase Order can no longer receive goods.');
        }

        $items = PurchaseOrderItem::query()
            ->where('purchase_order_id', $purchaseOrder->id)
            ->whereRaw('quantity > COALESCE(received_qty, 0)')
            ->orderBy('id')
            ->get();

        $reservedQuantities = GoodsReceiptItem::query()
            ->selectRaw('purchase_order_item_id, SUM(quantity_received) as reserved_quantity')
            ->whereIn('purchase_order_item_id', $items->pluck('id'))
            ->where('goods_receipt_id', '!=', $goodsReceipt->id)
            ->whereHas('goodsReceipt', function ($query) {
                $query->whereIn('status', ['draft', 'pending_verification']);
            })
            ->groupBy('purchase_order_item_id')
            ->pluck('reserved_quantity', 'purchase_order_item_id');

        $currentQuantities = $goodsReceipt->items
            ->keyBy('purchase_order_item_id');

        return response()->json([
            'purchase_order' => [
                'id' => $purchaseOrder->id,
                'po_number' => $purchaseOrder->po_number,
                'warehouse' => $goodsReceipt->warehouse,
                'supplier' => $purchaseOrder->supplier,
            ],
            'items' => $items->map(function ($item) use (
                $reservedQuantities,
                $currentQuantities
            ) {
                $receivedQty = (float) ($item->received_qty ?? 0);
                $orderedQty = (float) $item->quantity;
                $reservedQty = (float) ($reservedQuantities[$item->id] ?? 0);

                $remainingQty = max(
                    0,
                    $orderedQty - $receivedQty - $reservedQty
                );

                $currentItem = $currentQuantities->get($item->id);

                return [
                    'purchase_order_item_id' => $item->id,
                    'item_id' => $item->item_id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom_id' => $item->uom_id,
                    'ordered_quantity' => $item->quantity,
                    'received_quantity' => $item->received_qty ?? '0',
                    'remaining_quantity' => number_format($remainingQty, 4, '.', ''),
                    'current_quantity' => $currentItem?->quantity_received ?? '0',
                    'uom_conversion' => $item->uom_conversion,
                    'unit_cost' => $item->unit_cost,
                ];
            })->values(),
        ]);
    }    

}
