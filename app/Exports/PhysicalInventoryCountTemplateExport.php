<?php

namespace App\Exports;

use App\Models\PhysicalInventoryCount;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;

class PhysicalInventoryCountTemplateExport implements FromCollection, WithHeadings, ShouldAutoSize
{
    public function __construct(
        protected PhysicalInventoryCount $count
    ) {}

    public function collection(): Collection
    {
        return $this->count
            ->items()
            ->with(['item.sellingUom'])
            ->orderBy('id')
            ->get()
            ->map(function ($countItem) {
                return [
                    $countItem->item->item_number,
                    $countItem->item->description,
                    $countItem->item->sellingUom?->code ?? '',
                    $countItem->system_quantity,
                    null, // Actual Count - user input
                    null, // Remarks - user input
                ];
            });
    }

    public function headings(): array
    {
        return [
            'Item Number',
            'Description',
            'UOM',
            'System Quantity',
            'Actual Count',
            'Remarks',
        ];
    }
}