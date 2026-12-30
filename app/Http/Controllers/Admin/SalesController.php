<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Item;
use App\Models\PriceType;
use App\Services\Sales\SalesService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use App\Models\Warehouse;
use Inertia\Inertia;
use App\Models\Sale;
use Illuminate\Validation\Rule;

class SalesController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('sales-orders.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                Rule::in([
                    'draft',
                    'confirmed',
                    'cancelled',
                ]),
            ],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? '';

        $sales = Sale::query()
            ->with([
                'customer:id,customer_code,name',
                'warehouse:id,name',
                'creator:id,name',
            ])
            ->withCount('items')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery
                        ->where('sales_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($customerQuery) use ($search) {
                            $customerQuery->where(function ($customerSubQuery) use ($search) {
                                $customerSubQuery
                                    ->where('name', 'like', "%{$search}%")
                                    ->orWhere('customer_code', 'like', "%{$search}%");
                            });
                        });
                });
            })
            ->when($status !== '', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/sales/index', [
            'sales' => $sales,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }


    public function show(Sale $sale)
    {
        Gate::authorize('sales-orders.view');

        $sale->load([
            'customer:id,customer_code,name',
            'warehouse:id,name',
            'creator:id,name',
            'confirmer:id,name',
            'items' => function ($query) {
                $query->with([
                    'uom:id,code,name',
                    'voider:id,name',
                ])->orderBy('id');
            },
        ]);

        return Inertia::render('admin/sales/show', [
            'sale' => $sale,
        ]);
    }


    public function searchCustomers(Request $request)
    {
        Gate::authorize('sales-orders.create');

        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $search = trim($validated['q'] ?? '');

        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        $customers = Customer::query()
            ->where('is_active', true)
            ->where(function ($query) use ($search) {
                $query
                    ->where('customer_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%");
            })
            ->with('priceType:id,code,name')
            ->orderBy('name')
            ->limit(10)
            ->get([
                'id',
                'customer_code',
                'name',
                'price_type_id',
                'credit_enabled',
                'credit_limit',
                'payment_term_id',
            ]);

        return response()->json($customers);
    }

    public function searchItems(Request $request)
    {
        abort_unless(
            Gate::allows('sales-orders.create')
                || Gate::allows('sales-orders.update'),
            403
        );

        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'customer_id' => ['nullable', 'integer', 'exists:customers,id'],
        ]);

        $search = trim($validated['q'] ?? '');

        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        /*
        |--------------------------------------------------------------------------
        | Determine Selling Price Type
        |--------------------------------------------------------------------------
        |
        | Registered customer: use assigned price type.
        | Walk-in / no customer: use RET (Retail Price).
        |
        */

        $resolved = $this->resolveCustomerAndPriceType(
            $validated['customer_id'] ?? null
        );

        $priceType = $resolved['priceType'];

        /*
        |--------------------------------------------------------------------------
        | Search Active Items With Applicable Selling Price
        |--------------------------------------------------------------------------
        */

        $items = Item::query()
            ->where('is_active', true)
            ->whereHas('prices', function ($query) use ($priceType) {
                $query->where('price_type_id', $priceType->id);
            })
            ->where(function ($query) use ($search) {
                $query
                    ->where('item_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            })
            ->with([
                'purchaseUom:id,code,name',
                'sellingUom:id,code,name',
                'prices' => function ($query) use ($priceType) {
                    $query->where('price_type_id', $priceType->id);
                },
            ])
            ->orderBy('item_number')
            ->limit(25)
            ->get();

        return response()->json(
            $items->map(function ($item) use ($priceType) {
                $sellingPrice = $item->prices->first()?->price;

                $purchaseQty = (string) $item->purchase_qty;
                $sellingQty = (string) $item->selling_qty;

                if (
                    (int) $item->purchase_uom_id
                    === (int) $item->selling_uom_id
                ) {
                    $conversionRatio = '1.0000';
                } else {
                    if (
                        bccomp($purchaseQty, '0.0000', 4) <= 0
                        || bccomp($sellingQty, '0.0000', 4) <= 0
                    ) {
                        throw \Illuminate\Validation\ValidationException::withMessages([
                            'item' => "Item {$item->item_number} has an invalid purchase or selling quantity conversion. Please correct the item setup before proceeding.",
                        ]);
                    }

                    // Number of selling UOM units contained in one purchase UOM.
                    $conversionRatio = bcdiv(
                        $sellingQty,
                        $purchaseQty,
                        4
                    );
                }

                return [
                    'id' => $item->id,
                    'item_number' => $item->item_number,
                    'description' => $item->description,

                    'purchase_uom' => $item->purchaseUom,
                    'selling_uom' => $item->sellingUom,

                    'purchase_qty' => $item->purchase_qty,
                    'selling_qty' => $item->selling_qty,

                    'conversion_ratio' => $conversionRatio,

                    'selling_price' => $sellingPrice,

                    'purchase_price' => bcmul(
                        (string) $sellingPrice,
                        $conversionRatio,
                        4
                    ),

                    'price_type' => [
                        'id' => $priceType->id,
                        'code' => $priceType->code,
                        'name' => $priceType->name,
                    ],
                ];
            })
        );
    }

    public function create()
    {
        Gate::authorize('sales-orders.create');

        $walkInCustomer = Customer::query()
            ->where('customer_code', 'CUST000001')
            ->where('is_active', true)
            ->with('priceType:id,code,name')
            ->first([
                'id',
                'customer_code',
                'name',
                'price_type_id',
                'credit_enabled',
                'credit_limit',
                'payment_term_id',
            ]);

        $warehouses = Warehouse::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('admin/sales/create', [
            'walkInCustomer' => $walkInCustomer,
            'warehouses' => $warehouses,
        ]);
    }

    private function resolveCustomerAndPriceType(?int $customerId): array
    {
        if ($customerId) {
            $customer = Customer::query()
                ->with('priceType')
                ->where('is_active', true)
                ->findOrFail($customerId);
        } else {
            $customer = Customer::query()
                ->with('priceType')
                ->where('customer_code', 'CUST000001')
                ->where('is_active', true)
                ->firstOrFail();
        }

        $priceType = $customer->priceType;

        if (! $priceType || ! $priceType->is_active) {
            abort(422, 'The customer does not have an active price type assigned.');
        }

        return [
            'customer' => $customer,
            'priceType' => $priceType,
        ];
    }

    public function store(Request $request, SalesService $salesService)
    {
        Gate::authorize('sales-orders.create');

        $validated = $request->validate([
            'customer_id' => ['nullable', 'integer', 'exists:customers,id'],
            'warehouse_id' => ['required', 'integer', 'exists:warehouses,id'],
            'sales_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],

            'items' => ['required', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'integer', 'exists:items,id'],
            'items.*.uom_id' => ['required', 'integer', 'exists:uoms,id'],
            'items.*.quantity' => [
                'required',
                'regex:/^\d{1,11}(\.\d{1,4})?$/',
            ],
            'items.*.discount_amount' => [
                'nullable',
                'numeric',
                'min:0',
                'decimal:0,2',
            ],
        ]);

        $sale = $salesService->createDraftSale(
            $validated,
            $request->user()
        );

        return redirect()->route('sales.show', $sale->id)
            ->with('success', 'Sales order created successfully.');
    }
}