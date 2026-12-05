<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Item;
use App\Models\PriceType;
use App\Models\Supplier;
use App\Models\Uom;
use App\Imports\ItemMasterImport;
use App\Exports\ItemMasterImportTemplateExport;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class ItemController extends Controller
{
        public function index(Request $request)
    {
        Gate::authorize('items.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:all,active,inactive'],
        ]);

        $search = $validated['search'] ?? null;
        $status = $validated['status'] ?? null;

        $items = Item::query()
            ->with([
                'category',
                'brand',
                'purchaseUom',
                'sellingUom',
            ])
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('item_number', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('short_description', 'like', "%{$search}%");
                });
            })
            ->when($status === 'active', function ($query) {
                $query->where('is_active', true);
            })
            ->when($status === 'inactive', function ($query) {
                $query->where('is_active', false);
            })
            ->orderBy('item_number')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/items/index', [
            'items' => $items,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

        public function create()
    {
        Gate::authorize('items.create');

        return Inertia::render('admin/items/create', [
            'categories' => Category::query()
                ->where('is_active', true)
                ->orderBy('code')
                ->get(['id', 'code', 'name', 'parent_id']),

            'brands' => Brand::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),

            'suppliers' => Supplier::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'code', 'name']), 

            'uoms' => Uom::query()
                ->where('is_active', true)
                ->orderBy('code')
                ->get(['id', 'code', 'name', 'measurement_type']),

            'priceTypes' => PriceType::query()
                ->where('is_active', true)
                ->orderBy('code')
                ->get(['id', 'code', 'name']),
        ]);
    }

        public function store(Request $request)
    {
        Gate::authorize('items.create');

        $validated = $request->validate([
            'item_number' => [
                'required',
                'string',
                'regex:/^[0-9]{7}$/',
                'unique:items,item_number',
            ],
            'description' => ['required', 'string', 'max:255'],
            
            'short_description' => ['nullable', 'string', 'max:100'],

            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where('is_active', true),
            ],
            'brand_id' => [
                'nullable',
                Rule::exists('brands', 'id')->where('is_active', true),
            ],

            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'purchase_uom_id' => [
                'required',
                Rule::exists('uoms', 'id')->where('is_active', true),
            ],

            'selling_uom_id' => [
                'required',
                Rule::exists('uoms', 'id')->where('is_active', true),
            ],

            'purchase_qty' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'barcodes' => ['nullable', 'array'],
            'barcodes.*.barcode' => [
                'required',
                'string',
                'max:100',
                'distinct',
                'unique:item_barcodes,barcode',
            ],
            'barcodes.*.uom_id' => [
                'required',
                'integer',
                Rule::exists('uoms', 'id')->where('is_active', true),
            ],

            'default_supplier_id' => [
                'nullable',
                Rule::exists('suppliers', 'id')->where('is_active', true),
            ],

            'selling_qty' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'weight_grams' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'tax_classification' => [
                'required',
                Rule::in(['VAT', 'VAT-EX', 'ZERO', 'NON-VAT']),
            ],

            'prices' => ['nullable', 'array'],
            'prices.*.price_type_id' => [
                'required',
                'distinct',
                Rule::exists('price_types', 'id')->where('is_active', true),
            ],
            'prices.*.price' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        // Validate purchase and selling UOM compatibility.
        $uoms = DB::table('uoms')
            ->whereIn('id', [
                $validated['purchase_uom_id'],
                $validated['selling_uom_id'],
            ])
            ->get()
            ->keyBy('id');

        $purchaseUom = $uoms->get($validated['purchase_uom_id']);
        $sellingUom = $uoms->get($validated['selling_uom_id']);

        if ($purchaseUom->measurement_type !== $sellingUom->measurement_type) {
            throw ValidationException::withMessages([
                'selling_uom_id' => 'Purchase and selling UOMs must have the same measurement type.',
            ]);
        }

        // Barcode UOM must be the item's purchase or selling UOM.
        $allowedBarcodeUomIds = [
            (int) $validated['purchase_uom_id'],
            (int) $validated['selling_uom_id'],
        ];

        foreach ($validated['barcodes'] ?? [] as $index => $barcode) {
            if (!in_array(
                (int) $barcode['uom_id'],
                $allowedBarcodeUomIds,
                true
            )) {
                throw ValidationException::withMessages([
                    "barcodes.{$index}.uom_id" =>
                        'Barcode UOM must be the item purchase or selling UOM.',
                ]);
            }
        }

        // Same purchase and selling UOM must have equal quantities.
        if (
            (int) $validated['purchase_uom_id'] === (int) $validated['selling_uom_id']
            && round((float) $validated['purchase_qty'], 4) !==
                round((float) $validated['selling_qty'], 4)
        ) {
            throw ValidationException::withMessages([
                'selling_qty' => 'Purchase and selling quantities must be equal when both UOMs are the same.',
            ]);
        }

        if (!empty($validated['prices'])) {
            Gate::authorize('items.manage-prices');
        }

        $imagePath = $request->file('image')?->store('items', 'public');

        DB::transaction(function () use ($validated, $imagePath) {
            $item = Item::create([
                'item_number' => $validated['item_number'],
                'description' => $validated['description'],
                'image' => $imagePath,
                'short_description' => $validated['short_description'] ?? null,
                'category_id' => $validated['category_id'],
                'brand_id' => $validated['brand_id'] ?? null,
                'purchase_uom_id' => $validated['purchase_uom_id'],
                'selling_uom_id' => $validated['selling_uom_id'],
                'purchase_qty' => $validated['purchase_qty'],
                'selling_qty' => $validated['selling_qty'],
                'default_supplier_id' => $validated['default_supplier_id'] ?? null,
                'weight_grams' => $validated['weight_grams'] ?? 0,
                'tax_classification' => $validated['tax_classification'],
                'is_active' => true,
            ]);

            foreach ($validated['prices'] ?? [] as $price) {
                $item->prices()->create([
                    'price_type_id' => $price['price_type_id'],
                    'price' => $price['price'],
                ]);
            }

            foreach ($validated['barcodes'] ?? [] as $barcode) {
                $item->barcodes()->create([
                    'barcode' => trim($barcode['barcode']),
                    'uom_id' => $barcode['uom_id'],
                ]);
            }
        });

        return redirect()
            ->route('items.index')
            ->with('success', 'Item created successfully.');
    }

        public function edit(Item $item)
    {
        Gate::authorize('items.update');

        $item->load([
            'category',
            'brand',
            'purchaseUom',
            'sellingUom',
            'defaultSupplier',
            'prices.priceType',
            'barcodes.uom',
        ]);

        return Inertia::render('admin/items/edit', [
            'item' => $item,

            'categories' => Category::query()
                ->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->category_id);
                })
                ->orderBy('code')
                ->get(['id', 'code', 'name', 'parent_id', 'is_active']),

            'brands' => Brand::query()
                ->where(function ($query) use ($item) {
                    $query->where('is_active', true);

                    if ($item->brand_id) {
                        $query->orWhere('id', $item->brand_id);
                    }
                })
                ->orderBy('name')
                ->get(['id', 'name', 'is_active']),

            'suppliers' => Supplier::query()
            ->where(function ($query) use ($item) {
                $query->where('is_active', true);

                if ($item->default_supplier_id) {
                    $query->orWhere('id', $item->default_supplier_id);
                }
            })
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'is_active']),

            'uoms' => Uom::query()
            ->where(function ($query) use ($item) {
                $query->where('is_active', true)
                    ->orWhereIn('id', [
                        $item->purchase_uom_id,
                        $item->selling_uom_id,
                    ])
                    ->orWhereIn(
                        'id',
                        $item->barcodes->pluck('uom_id')
                    );
            })
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'measurement_type', 'is_active']),

            'priceTypes' => PriceType::query()
                ->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhereIn(
                            'id',
                            $item->prices->pluck('price_type_id')
                        );
                })
                ->orderBy('code')
                ->get(['id', 'code', 'name', 'is_active']),
        ]);
    }

        public function update(Request $request, Item $item)
    {
        Gate::authorize('items.update');


        $barcodesInput = $request->input('barcodes');

        if (is_array($barcodesInput)) {
            foreach ($barcodesInput as $index => $barcode) {
                if (isset($barcode['barcode'])) {
                    $barcodesInput[$index]['barcode'] = trim(
                        (string) $barcode['barcode']
                    );
                }
            }

            $request->merge([
                'barcodes' => $barcodesInput,
            ]);
        }
        
        $validated = $request->validate([
            'item_number' => [
                'required',
                'string',
                'regex:/^[0-9]{7}$/',
                Rule::unique('items', 'item_number')->ignore($item->id),
            ],
            'description' => ['required', 'string', 'max:255'],
            'short_description' => ['nullable', 'string', 'max:100'],
            'remove_image' => ['required', 'boolean'],
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->category_id);
                }),
            ],

            'brand_id' => [
                'nullable',
                Rule::exists('brands', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->brand_id);
                }),
            ],

            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'default_supplier_id' => [
                'nullable',
                Rule::exists('suppliers', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->default_supplier_id);
                }),
            ],

            'purchase_uom_id' => [
                'required',
                Rule::exists('uoms', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->purchase_uom_id);
                }),
            ],

            'selling_uom_id' => [
                'required',
                Rule::exists('uoms', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhere('id', $item->selling_uom_id);
                }),
            ],
            'purchase_qty' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'selling_qty' => [
                'required',
                'numeric',
                'gt:0',
            ],

            'barcodes' => ['sometimes', 'array'],
            'barcodes.*.id' => [
                'nullable',
                'integer',
                'exists:item_barcodes,id',
            ],
            'barcodes.*.barcode' => [
                'required',
                'string',
                'max:100',
                'distinct:ignore_case',
            ],
            'barcodes.*.uom_id' => [
                'required',
                'integer',
                Rule::exists('uoms', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhereIn(
                            'id',
                            $item->barcodes()->select('uom_id')
                        );
                }),
            ],

            'weight_grams' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'tax_classification' => [
                'required',
                Rule::in(['VAT', 'VAT-EX', 'ZERO', 'NON-VAT']),
            ],

            'prices' => ['sometimes', 'array'],
            'prices.*.price_type_id' => [
                'required',
                'distinct',
                Rule::exists('price_types', 'id')->where(function ($query) use ($item) {
                    $query->where('is_active', true)
                        ->orWhereIn(
                            'id',
                            $item->prices()->select('price_type_id')
                        );
                }),
            ],
            'prices.*.price' => [
                'required',
                'numeric',
                'min:0',
            ],
        ]);

        // Ensure submitted barcode IDs belong to this item.
        $barcodeIds = collect($validated['barcodes'] ?? [])
            ->pluck('id')
            ->filter()
            ->values();

        if ($barcodeIds->count() !== $barcodeIds->unique()->count()) {
            throw ValidationException::withMessages([
                'barcodes' => 'A barcode record was submitted more than once.',
            ]);
        }

        $ownedBarcodeIds = $item->barcodes()
            ->whereIn('id', $barcodeIds)
            ->pluck('id')
            ->map(fn ($id) => (int) $id);

        if ($ownedBarcodeIds->count() !== $barcodeIds->count()) {
            throw ValidationException::withMessages([
                'barcodes' => 'One or more barcode records do not belong to this item.',
            ]);
        }

        // Ensure barcode values are unique across all items.
        foreach ($validated['barcodes'] ?? [] as $index => $barcode) {
            $existingBarcode = DB::table('item_barcodes')
                ->where('barcode', $barcode['barcode'])
                ->first();

            if (
                $existingBarcode &&
                (int) $existingBarcode->id !== (int) ($barcode['id'] ?? 0)
            ) {
                throw ValidationException::withMessages([
                    "barcodes.{$index}.barcode" =>
                        'This barcode is already assigned to another item or barcode record.',
                ]);
            }
        }

        // Validate barcode UOM compatibility.
        foreach ($validated['barcodes'] ?? [] as $index => $barcode) {
            $barcodeUomId = (int) $barcode['uom_id'];

            $isPurchaseOrSellingUom = in_array(
                $barcodeUomId,
                [
                    (int) $validated['purchase_uom_id'],
                    (int) $validated['selling_uom_id'],
                ],
                true
            );

            $isExistingUom = false;

            if (!empty($barcode['id'])) {
                $isExistingUom = $item->barcodes()
                    ->whereKey($barcode['id'])
                    ->where('uom_id', $barcodeUomId)
                    ->exists();
            }

            if (!$isPurchaseOrSellingUom && !$isExistingUom) {
                throw ValidationException::withMessages([
                    "barcodes.{$index}.uom_id" =>
                        'Barcode UOM must match the item purchase or selling UOM.',
                ]);
            }
        }

        // Validate purchase and selling UOM compatibility.
        $uoms = DB::table('uoms')
            ->whereIn('id', [
                $validated['purchase_uom_id'],
                $validated['selling_uom_id'],
            ])
            ->get()
            ->keyBy('id');

        $purchaseUom = $uoms->get($validated['purchase_uom_id']);
        $sellingUom = $uoms->get($validated['selling_uom_id']);

        if ($purchaseUom->measurement_type !== $sellingUom->measurement_type) {
            throw ValidationException::withMessages([
                'selling_uom_id' => 'Purchase and selling UOMs must have the same measurement type.',
            ]);
        }

        if (
            (int) $validated['purchase_uom_id'] === (int) $validated['selling_uom_id']
            && round((float) $validated['purchase_qty'], 4) !==
                round((float) $validated['selling_qty'], 4)
        ) {
            throw ValidationException::withMessages([
                'selling_qty' => 'Purchase and selling quantities must be equal when both UOMs are the same.',
            ]);
        }

        // Check whether submitted prices actually change existing prices.
        if (array_key_exists('prices', $validated)) {
            $existingPrices = $item->prices()
                ->get()
                ->keyBy('price_type_id');

            $pricesChanged = false;

            foreach ($validated['prices'] as $price) {
                $existingPrice = $existingPrices->get($price['price_type_id']);

                if (
                    !$existingPrice ||
                    number_format((float) $existingPrice->price, 4, '.', '') !==
                    number_format((float) $price['price'], 4, '.', '')
                ) {
                    $pricesChanged = true;
                    break;
                }
            }

            if ($pricesChanged) {
                Gate::authorize('items.manage-prices');
            }
        }

        $oldImagePath = $item->image;
        $newImagePath = $request->file('image')?->store('items', 'public');

        $imagePath = $oldImagePath;

        if ($newImagePath) {
            $imagePath = $newImagePath;
        } elseif ($validated['remove_image']) {
            $imagePath = null;
        }

        try {
            DB::transaction(function () use ($validated, $item, $imagePath) {
                $item->update([
                    'item_number' => $validated['item_number'],
                    'description' => $validated['description'],
                    'image' => $imagePath,
                    'short_description' => $validated['short_description'] ?? null,
                    'category_id' => $validated['category_id'],
                    'brand_id' => $validated['brand_id'] ?? null,
                    'purchase_uom_id' => $validated['purchase_uom_id'],
                    'selling_uom_id' => $validated['selling_uom_id'],
                    'purchase_qty' => $validated['purchase_qty'],
                    'selling_qty' => $validated['selling_qty'],
                    'default_supplier_id' => $validated['default_supplier_id'] ?? null,
                    'weight_grams' => $validated['weight_grams'] ?? 0,
                    'tax_classification' => $validated['tax_classification'],
                ]);

                // Synchronize submitted barcode entries.
                if (array_key_exists('barcodes', $validated)) {
                    $submittedBarcodeIds = [];

                    foreach ($validated['barcodes'] as $barcode) {
                        $barcodeData = [
                            'barcode' => $barcode['barcode'],
                            'uom_id' => $barcode['uom_id'],
                        ];

                        if (!empty($barcode['id'])) {
                            $item->barcodes()
                                ->whereKey($barcode['id'])
                                ->update($barcodeData);

                            $submittedBarcodeIds[] = $barcode['id'];
                        } else {
                            $createdBarcode = $item->barcodes()
                                ->create($barcodeData);

                            $submittedBarcodeIds[] = $createdBarcode->id;
                        }
                    }

                    // Remove existing barcode records that were deleted from the form.
                    if (count($submittedBarcodeIds) > 0) {
                        $item->barcodes()
                            ->whereNotIn('id', $submittedBarcodeIds)
                            ->delete();
                    } else {
                        $item->barcodes()->delete();
                    }
                }

                // Only synchronize submitted price entries.
                // Existing price records not submitted are preserved.
                if (array_key_exists('prices', $validated)) {
                    foreach ($validated['prices'] as $price) {
                        $item->prices()->updateOrCreate(
                            [
                                'price_type_id' => $price['price_type_id'],
                            ],
                            [
                                'price' => $price['price'],
                            ]
                        );
                    }
                }
            });
        } catch (\Throwable $exception) {
            // Clean up the newly uploaded file if the database update fails.
            if ($newImagePath) {
                Storage::disk('public')->delete($newImagePath);
            }

            throw $exception;
        }

        // Delete the previous image only after the database update succeeds.
        if ($oldImagePath && $oldImagePath !== $imagePath) {
            Storage::disk('public')->delete($oldImagePath);
        }

        return redirect()
            ->route('items.index')
            ->with('success', 'Item updated successfully.');
    }

        public function updateStatus(Item $item)
    {
        Gate::authorize('items.manage-status');

        $item->update([
            'is_active' => !$item->is_active,
        ]);

        return redirect()
            ->route('items.index')
            ->with(
                'success',
                $item->is_active
                    ? 'Item activated successfully.'
                    : 'Item deactivated successfully.'
            );
    }

    public function downloadImportTemplate()
    {
        Gate::authorize('items.import');

        return Excel::download(
            new ItemMasterImportTemplateExport(),
            'item-master-import-template.xlsx'
        );
    }

    public function import(Request $request)
    {
        Gate::authorize('items.import');

        $request->validate([
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:10240'],
        ]);

        $import = new ItemMasterImport();

        Excel::import($import, $request->file('file'));

        return redirect()
            ->route('items.index')
            ->with('success', "{$import->importedCount()} items imported successfully.");
    }

    public function importPage()
    {
        Gate::authorize('items.import');

        return Inertia::render('admin/items/import');
    }
}
