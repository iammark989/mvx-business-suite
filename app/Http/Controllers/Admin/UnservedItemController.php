<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UnservedItem;
use App\Models\Warehouse;
use App\Models\User;
use App\Services\UnservedItemService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UnservedItemController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('unserved-items.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                Rule::in([
                    'all',
                    UnservedItem::STATUS_OPEN,
                    UnservedItem::STATUS_RESOLVED,
                    UnservedItem::STATUS_CANCELLED,
                ]),
            ],
            'warehouse_id' => [
                'nullable',
                'integer',
                'exists:warehouses,id',
            ],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? UnservedItem::STATUS_OPEN;
        $warehouseId = $validated['warehouse_id'] ?? null;

        $unservedItems = UnservedItem::query()
            ->with([
                'sale:id,sales_number,sales_date',
                'item:id,item_number,description',
                'warehouse:id,code,name',
                'baseUom:id,code,name',
                'creator:id,name',
                'resolver:id,name',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery
                        ->whereHas('sale', function ($saleQuery) use ($search) {
                            $saleQuery->where(
                                'sales_number',
                                'like',
                                "%{$search}%"
                            );
                        })
                        ->orWhereHas('item', function ($itemQuery) use ($search) {
                            $itemQuery->where(function ($itemSubQuery) use ($search) {
                                $itemSubQuery
                                    ->where('item_number', 'like', "%{$search}%")
                                    ->orWhere('description', 'like', "%{$search}%");
                            });
                        });
                });
            })
            ->when($status !== 'all', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($warehouseId, function ($query) use ($warehouseId) {
                $query->where('warehouse_id', $warehouseId);
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/unserved-items/index', [
            'unservedItems' => $unservedItems,

            'warehouses' => Warehouse::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']),

            'filters' => [
                'search' => $search,
                'status' => $status,
                'warehouse_id' => $warehouseId,
            ],

            'canFulfill' => Gate::allows('unserved-items.fulfill'),
        ]);
    }

    public function show(UnservedItem $unservedItem): Response
    {
        Gate::authorize('unserved-items.view');

        $unservedItem->load([
            'sale:id,sales_number,sales_date',
            'item:id,item_number,description',
            'warehouse:id,code,name',
            'baseUom:id,code,name',
            'creator:id,name',
            'resolver:id,name',
            'fulfillments' => function ($query) {
                $query->reorder()
                    ->orderByDesc('fulfilled_at')
                    ->orderByDesc('id');
            },
            'fulfillments.fulfiller:id,name',
            'fulfillments.inventoryTransaction:id,transaction_type,reference_number,transaction_date,unit_cost,total_cost,balance_after',
        ]);

        return Inertia::render('admin/unserved-items/show', [
            'unservedItem' => $unservedItem,
            'canFulfill' => Gate::allows('unserved-items.fulfill'),
        ]);
    }

    public function fulfill(
        Request $request,
        UnservedItem $unservedItem,
        UnservedItemService $unservedItemService
    ): RedirectResponse {
        Gate::authorize('unserved-items.fulfill');

        $validated = $request->validate([
            'quantity' => ['required', 'string', 'max:16'],
        ]);

        $actor = $request->user();

        if (! $actor instanceof User) {
            abort(403);
        }

        $unservedItemService->fulfill(
            unservedItemId: $unservedItem->id,
            quantity: $validated['quantity'],
            actor: $actor,
        );

        return redirect()
            ->route('unserved-items.show', $unservedItem->id)
            ->with('success', 'Additional fulfillment recorded successfully.');
    }
}