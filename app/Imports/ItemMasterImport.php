<?php

namespace App\Imports;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Item;
use App\Models\PriceType;
use App\Models\Supplier;
use App\Models\Uom;
use App\Models\ItemBarcode;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class ItemMasterImport implements ToCollection, WithHeadingRow
{
    private int $importedCount = 0;

    public function importedCount(): int
    {
        return $this->importedCount;
    }

    public function collection(Collection $rows): void
    {
        $errors = [];
        $preparedItems = [];
        $seenItemNumbers = [];
        $seenBarcodes = [];

        $priceTypes = PriceType::query()
            ->where('is_active', true)
            ->orderBy('code')
            ->get();

        $priceColumns = [];

        foreach ($priceTypes as $priceType) {
            $column = Str::slug('price_' . $priceType->code, '_');

            $priceColumns[$column] = $priceType;
        }

        $categories = Category::query()
            ->where('is_active', true)
            ->get()
            ->keyBy(fn ($category) => strtoupper(trim($category->code)));

        $brands = Brand::query()
            ->where('is_active', true)
            ->get()
            ->groupBy(fn ($brand) => strtoupper(trim($brand->name)));

        $suppliers = Supplier::query()
            ->where('is_active', true)
            ->get()
            ->keyBy(fn ($supplier) => strtoupper(trim($supplier->code)));

        $uoms = Uom::query()
            ->where('is_active', true)
            ->get()
            ->keyBy(fn ($uom) => strtoupper(trim($uom->code)));

        foreach ($rows as $index => $row) {
            $rowNumber = $index + 2;
            $data = $row->toArray();

            // Ignore completely blank spreadsheet rows.
            $hasData = collect($data)->contains(function ($value) {
                return $value !== null && trim((string) $value) !== '';
            });

            if (! $hasData) {
                continue;
            }

            $data['item_number'] = trim((string) ($data['item_number'] ?? ''));
            $data['category_code'] = trim((string) ($data['category_code'] ?? ''));
            $data['purchase_uom_code'] = trim((string) ($data['purchase_uom_code'] ?? ''));
            $data['selling_uom_code'] = trim((string) ($data['selling_uom_code'] ?? ''));
            $data['barcode'] = trim((string) ($data['barcode'] ?? ''));

            $data['barcode_uom_code'] = trim(
                (string) ($data['barcode_uom_code'] ?? '')
            );


            $data['brand_name'] = trim((string) ($data['brand_name'] ?? ''));
            $data['default_supplier_code'] = trim(
                (string) ($data['default_supplier_code'] ?? '')
            );

            $data['is_active'] = $this->normalizeActiveValue(
                $data['is_active'] ?? null
            );

            $rules = [
                'item_number' => ['required', 'string', 'regex:/^\d{7}$/'],
                'description' => ['required', 'string', 'max:255'],
                'short_description' => ['nullable', 'string', 'max:100'],

                'category_code' => ['required', 'string'],
                'brand_name' => ['nullable', 'string'],
                'default_supplier_code' => ['nullable', 'string'],

                'purchase_uom_code' => ['required', 'string'],
                'purchase_qty' => [
                    'required',
                    'numeric',
                    'gt:0',
                    'max:99999999.9999',
                ],

                'selling_uom_code' => ['required', 'string'],
                'selling_qty' => [
                    'required',
                    'numeric',
                    'gt:0',
                    'max:99999999.9999',
                ],

                'barcode' => ['nullable', 'string', 'max:100'],
                'barcode_uom_code' => ['nullable', 'string'],

                'weight_grams' => [
                    'nullable',
                    'numeric',
                    'min:0',
                    'max:99999999.9999',
                ],

                'tax_classification' => [
                    'required',
                    'in:VAT,VAT-EX,ZERO,NON-VAT',
                ],

                'is_active' => ['required', 'boolean'],
            ];

            foreach ($priceColumns as $column => $priceType) {
                $rules[$column] = [
                    'nullable',
                    'numeric',
                    'min:0',
                    'max:99999999999.9999',
                ];
            }

            $validator = Validator::make($data, $rules);

            if ($validator->fails()) {
                foreach ($validator->errors()->all() as $message) {
                    $errors[] = "Row {$rowNumber}: {$message}";
                }

                continue;
            }

            // Validate decimal precision against DECIMAL(..., 4) columns.
            foreach ([
                'purchase_qty',
                'selling_qty',
                'weight_grams',
            ] as $field) {
                if (
                    isset($data[$field]) &&
                    $data[$field] !== '' &&
                    $this->hasMoreThanDecimalPlaces($data[$field], 4)
                ) {
                    $errors[] = "Row {$rowNumber}: {$field} may have at most 4 decimal places.";
                }
            }

            if ($data['barcode'] === '' && $data['barcode_uom_code'] !== '') {
                $errors[] = "Row {$rowNumber}: barcode_uom_code requires a barcode.";
            }

            if ($data['barcode'] !== '' && $data['barcode_uom_code'] === '') {
                $errors[] = "Row {$rowNumber}: barcode_uom_code is required when a barcode is provided.";
            }

            foreach ($priceColumns as $column => $priceType) {
                if (
                    isset($data[$column]) &&
                    $data[$column] !== '' &&
                    $this->hasMoreThanDecimalPlaces($data[$column], 4)
                ) {
                    $errors[] = "Row {$rowNumber}: {$column} may have at most 4 decimal places.";
                }
            }

            $itemNumber = $data['item_number'];

            if (isset($seenItemNumbers[$itemNumber])) {
                $errors[] = "Row {$rowNumber}: item number {$itemNumber} is duplicated in this file.";
            }

            $seenItemNumbers[$itemNumber] = true;

            if (Item::where('item_number', $itemNumber)->exists()) {
                $errors[] = "Row {$rowNumber}: item number {$itemNumber} already exists.";
            }

            $category = $categories->get(
                strtoupper($data['category_code'])
            );

            if (! $category) {
                $errors[] = "Row {$rowNumber}: category code '{$data['category_code']}' is not found or inactive.";
            }

            $brand = null;

            if ($data['brand_name'] !== '') {
                $matchingBrands = $brands->get(
                    strtoupper($data['brand_name']),
                    collect()
                );

                if ($matchingBrands->count() === 1) {
                    $brand = $matchingBrands->first();
                } elseif ($matchingBrands->count() > 1) {
                    $errors[] = "Row {$rowNumber}: brand name '{$data['brand_name']}' is ambiguous.";
                } else {
                    $errors[] = "Row {$rowNumber}: brand '{$data['brand_name']}' is not found or inactive.";
                }
            }

            $supplier = null;

            if ($data['default_supplier_code'] !== '') {
                $supplier = $suppliers->get(
                    strtoupper($data['default_supplier_code'])
                );

                if (! $supplier) {
                    $errors[] = "Row {$rowNumber}: supplier code '{$data['default_supplier_code']}' is not found or inactive.";
                }
            }

            $purchaseUom = $uoms->get(
                strtoupper($data['purchase_uom_code'])
            );

            if (! $purchaseUom) {
                $errors[] = "Row {$rowNumber}: purchase UOM '{$data['purchase_uom_code']}' is not found or inactive.";
            }

            $sellingUom = $uoms->get(
                strtoupper($data['selling_uom_code'])
            );

            if (! $sellingUom) {
                $errors[] = "Row {$rowNumber}: selling UOM '{$data['selling_uom_code']}' is not found or inactive.";
            }

            if ($purchaseUom && $sellingUom) {
                if ($purchaseUom->measurement_type !== $sellingUom->measurement_type) {
                    $errors[] = "Row {$rowNumber}: purchase and selling UOMs must have the same measurement type.";
                }

                if (
                    $purchaseUom->id === $sellingUom->id &&
                    round((float) $data['purchase_qty'], 4) !==
                    round((float) $data['selling_qty'], 4)
                ) {
                    $errors[] = "Row {$rowNumber}: purchase_qty and selling_qty must match when both UOMs are the same.";
                }
            }

            $barcodeUom = null;

            if ($data['barcode'] !== '') {
                $barcode = $data['barcode'];

                if (isset($seenBarcodes[$barcode])) {
                    $errors[] = "Row {$rowNumber}: barcode '{$barcode}' is duplicated in this file.";
                }

                $seenBarcodes[$barcode] = true;

                if (ItemBarcode::where('barcode', $barcode)->exists()) {
                    $errors[] = "Row {$rowNumber}: barcode '{$barcode}' already exists.";
                }

                $barcodeUom = $uoms->get(
                    strtoupper($data['barcode_uom_code'])
                );

                if (! $barcodeUom) {
                    $errors[] = "Row {$rowNumber}: barcode UOM '{$data['barcode_uom_code']}' is not found or inactive.";
                }

                if (
                    $barcodeUom &&
                    $sellingUom &&
                    $barcodeUom->measurement_type !== $sellingUom->measurement_type
                ) {
                    $errors[] = "Row {$rowNumber}: barcode UOM must have the same measurement type as the selling UOM.";
                }
            }

            // Reject price columns that do not match current active price types.
            foreach (array_keys($data) as $column) {
                if (
                    str_starts_with($column, 'price_') &&
                    ! array_key_exists($column, $priceColumns)
                ) {
                    $errors[] = "Row {$rowNumber}: price column '{$column}' is not a recognized active price type.";
                }
            }

            $prices = [];

            foreach ($priceColumns as $column => $priceType) {
                $value = $data[$column] ?? null;

                if ($value === null || trim((string) $value) === '') {
                    continue;
                }

                $prices[] = [
                    'price_type_id' => $priceType->id,
                    'price' => $value,
                ];
            }

            $preparedItems[] = [
                'row_number' => $rowNumber,
                'item_number' => $itemNumber,
                'description' => trim($data['description']),
                'short_description' => $data['short_description'] ?? null,
                'category_id' => $category?->id,
                'brand_id' => $brand?->id,
                'default_supplier_id' => $supplier?->id,
                'purchase_uom_id' => $purchaseUom?->id,
                'selling_uom_id' => $sellingUom?->id,
                'barcode' => $data['barcode'],
                'barcode_uom_id' => $barcodeUom?->id,
                'purchase_qty' => $data['purchase_qty'],
                'selling_qty' => $data['selling_qty'],
                'weight_grams' => $data['weight_grams'] ?? null,
                'tax_classification' => $data['tax_classification'],
                'is_active' => $data['is_active'],
                'prices' => $prices,
            ];
        }

        if ($errors !== []) {
            throw ValidationException::withMessages([
                'import' => implode("\n", $errors),
            ]);
        }

        DB::transaction(function () use ($preparedItems) {
            foreach ($preparedItems as $itemData) {
                $prices = $itemData['prices'];

                $barcode = $itemData['barcode'];
                $barcodeUomId = $itemData['barcode_uom_id'];

                unset(
                    $itemData['row_number'],
                    $itemData['prices'],
                    $itemData['barcode'],
                    $itemData['barcode_uom_id']
                );

                $item = Item::create($itemData);

                foreach ($prices as $priceData) {
                    $item->prices()->create($priceData);
                }

                if ($barcode !== '') {
                    $item->barcodes()->create([
                        'barcode' => $barcode,
                        'uom_id' => $barcodeUomId,
                    ]);
                }

                $this->importedCount++;
            }
        });
    }

    private function normalizeActiveValue(mixed $value): bool
    {
        if (is_bool($value)) {
            return $value;
        }

        if ($value === null || trim((string) $value) === '') {
            return true;
        }

        return match (strtolower(trim((string) $value))) {
            '1', 'true', 'yes', 'active' => true,
            '0', 'false', 'no', 'inactive' => false,
            default => $value,
        };
    }

    private function hasMoreThanDecimalPlaces(mixed $value, int $places): bool
    {
        $value = trim((string) $value);

        if (! is_numeric($value)) {
            return false;
        }

        if (! str_contains($value, '.')) {
            return false;
        }

        $decimalPart = substr($value, strpos($value, '.') + 1);

        return strlen($decimalPart) > $places;
    }
}