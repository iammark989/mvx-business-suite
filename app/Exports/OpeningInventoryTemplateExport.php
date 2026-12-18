<?php

namespace App\Exports;

use App\Models\Item;
use App\Models\PriceType;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

class OpeningInventoryTemplateExport implements FromCollection, WithHeadings
{
    public function __construct(
        private readonly int $warehouseId,
    ) {}

    public function collection(): Collection
    {
        $purchasePriceType = PriceType::query()
            ->where('code', 'PUR')
            ->where('is_active', true)
            ->first();

        return Item::query()
            ->with([
                'sellingUom:id,code',
                'prices' => function ($query) use ($purchasePriceType) {
                    $query->where('price_type_id', $purchasePriceType?->id ?? 0);
                },
            ])
            ->where('is_active', true)
            ->orderBy('item_number')
            ->get([
                'id',
                'item_number',
                'description',
                'selling_uom_id',
            ])
            ->map(function (Item $item) {
                return [
                    'item_number' => $item->item_number,
                    'description' => $item->description,
                    'uom' => $item->sellingUom?->code,
                    'opening_quantity' => null,
                    'unit_cost' => $item->prices->first()?->price,
                    'remarks' => null,
                ];
            });
    }

    public function headings(): array
    {
        return [
            'item_number',
            'description',
            'uom',
            'opening_quantity',
            'unit_cost',
            'remarks',
        ];
    }
}