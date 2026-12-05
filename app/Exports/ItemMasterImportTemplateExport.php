<?php

namespace App\Exports;

use App\Models\PriceType;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ItemMasterImportTemplateExport implements FromCollection, WithHeadings
{
    public function collection(): Collection
    {
        return collect([]);
    }

    public function headings(): array
    {
        $baseHeadings = [
            'item_number',
            'description',
            'short_description',
            'category_code',
            'brand_name',
            'default_supplier_code',
            'purchase_uom_code',
            'purchase_qty',
            'selling_uom_code',
            'selling_qty',
            'barcode',
            'barcode_uom_code',
            'weight_grams',
            'tax_classification',
            'is_active',
        ];

        $priceHeadings = PriceType::query()
            ->where('is_active', true)
            ->orderBy('code')
            ->pluck('code')
            ->map(fn (string $code) => 'price_' . strtolower($code))
            ->all();

        return array_merge($baseHeadings, $priceHeadings);
    }
}