<?php

namespace App\Imports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class PhysicalInventoryCountImport implements ToCollection, WithHeadingRow
{
    public Collection $rows;

    public function __construct()
    {
        $this->rows = collect();
    }

    /**
     * Capture spreadsheet rows using normalized heading names.
     */
    public function collection(Collection $rows): void
    {
        $this->rows = $rows;
    }
}