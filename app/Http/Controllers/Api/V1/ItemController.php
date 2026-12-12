<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Item;
use App\Models\PriceType;
use App\Models\ItemBarcode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ItemController extends Controller
{
    /**
     * Search active items using the applicable customer price type.
     */
    public function search(Request $request)
    {
        Gate::authorize('items.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'customer_id' => ['nullable', 'integer', 'exists:customers,id'],
        ]);

        $search = trim($validated['search'] ?? '');

        if (mb_strlen($search) < 2) {
            return response()->json([
                'data' => [],
            ]);
        }

        /*
         * Determine the applicable selling price type.
         *
         * Registered customer: use assigned price type.
         * Walk-in / no customer: use RET (Retail Price).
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

        return response()->json([
            'data' => $items->map(function ($item) use ($priceType) {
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
                    'short_description' => $item->short_description,

                    'purchase_uom' => $item->purchaseUom,
                    'selling_uom' => $item->sellingUom,

                    'purchase_qty' => $item->purchase_qty,
                    'selling_qty' => $item->selling_qty,
                    'conversion_ratio' => $conversionRatio,

                    'selling_price' => $item->prices->first()?->price,

                    'price_type' => [
                        'id' => $priceType->id,
                        'code' => $priceType->code,
                        'name' => $priceType->name,
                    ],
                ];
            }),
        ]);
    }

    /**
     * Retrieve complete details for an active item.
     */
    public function show(Request $request, int $item)
    {
        Gate::authorize('items.view');

        $validated = $request->validate([
            'customer_id' => ['nullable', 'integer', 'exists:customers,id'],
        ]);

        /*
        * Determine applicable selling price type.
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
        * Retrieve active item with related information.
        */
        $item = Item::query()
            ->where('is_active', true)
            ->with([
                'category',
                'brand',
                'purchaseUom',
                'sellingUom',
                'barcodes.uom',
            ])
            ->findOrFail($item);

        /*
        * Retrieve the applicable selling price.
        */
        $price = $item->prices()
            ->where('price_type_id', $priceType->id)
            ->first();

        if (! $price) {
            return response()->json([
                'message' => 'No selling price is configured for this item and price type.',
            ], 422);
        }

        $purchaseQty = (float) $item->purchase_qty;
        $sellingQty = (float) $item->selling_qty;

        $conversionRatio = (
            (int) $item->purchase_uom_id === (int) $item->selling_uom_id
            || $purchaseQty <= 0
            || $sellingQty <= 0
        )
            ? 1
            : $purchaseQty / $sellingQty;

        return response()->json([
            'data' => [
                'id' => $item->id,
                'item_number' => $item->item_number,
                'description' => $item->description,
                'short_description' => $item->short_description,
                'image' => $item->image,

                'category' => $item->category
                    ? [
                        'id' => $item->category->id,
                        'name' => $item->category->name,
                    ]
                    : null,

                'brand' => $item->brand
                    ? [
                        'id' => $item->brand->id,
                        'name' => $item->brand->name,
                    ]
                    : null,

                'purchase_uom' => $item->purchaseUom
                    ? [
                        'id' => $item->purchaseUom->id,
                        'code' => $item->purchaseUom->code,
                        'name' => $item->purchaseUom->name,
                    ]
                    : null,

                'selling_uom' => $item->sellingUom
                    ? [
                        'id' => $item->sellingUom->id,
                        'code' => $item->sellingUom->code,
                        'name' => $item->sellingUom->name,
                    ]
                    : null,

                'purchase_qty' => $item->purchase_qty,
                'selling_qty' => $item->selling_qty,
                'conversion_ratio' => $conversionRatio,

                'weight_grams' => $item->weight_grams,
                'tax_classification' => $item->tax_classification,

                'selling_price' => $price->price,

                'price_type' => [
                    'id' => $priceType->id,
                    'code' => $priceType->code,
                    'name' => $priceType->name,
                ],

                'barcodes' => $item->barcodes->map(function ($barcode) {
                    return [
                        'id' => $barcode->id,
                        'barcode' => $barcode->barcode,
                        'uom' => $barcode->uom
                            ? [
                                'id' => $barcode->uom->id,
                                'code' => $barcode->uom->code,
                                'name' => $barcode->uom->name,
                            ]
                            : null,
                    ];
                })->values(),
            ],
        ]);
    }

    /**
     * Retrieve item details using an exact barcode.
     */
    public function showByBarcode(Request $request, string $barcode)
    {
        Gate::authorize('items.view');

        $barcodeRecord = ItemBarcode::query()
            ->with('item')
            ->where('barcode', $barcode)
            ->firstOrFail();

        $item = $barcodeRecord->item;

        if (! $item || ! $item->is_active) {
            abort(404, 'Item not found or inactive.');
        }

        return $this->show($request, $item->id);
    }
}