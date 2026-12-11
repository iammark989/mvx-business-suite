<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Item;
use App\Models\PriceType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use App\Models\Warehouse;
use Inertia\Inertia;

class SalesController extends Controller
{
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

        if (! empty($validated['customer_id'])) {
            $customer = Customer::query()
                ->with('priceType')
                ->where('is_active', true)
                ->findOrFail($validated['customer_id']);

            $priceType = $customer->priceType;

            if (! $priceType || ! $priceType->is_active) {
                return response()->json([
                    'message' => 'The customer does not have an active price type assigned.',
                ], 422);
            }
        } else {
            $priceType = PriceType::query()
                ->where('code', 'RET')
                ->where('is_active', true)
                ->firstOrFail();
        }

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

                $purchaseQty = (float) $item->purchase_qty;
                $sellingQty = (float) $item->selling_qty;

                $conversionRatio = (
                    $item->purchase_uom_id === $item->selling_uom_id
                    || $sellingQty <= 0
                    || $purchaseQty <= 0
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

                    'selling_price' => $sellingPrice,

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

        $customers = Customer::query()
            ->where('is_active', true)
            ->with('priceType:id,code,name')
            ->orderBy('name')
            ->get([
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
            'customers' => $customers,
            'warehouses' => $warehouses,
        ]);
    }
}