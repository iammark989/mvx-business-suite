<?php

namespace App\Http\Controllers\Admin;

use App\Exports\PhysicalInventoryCountTemplateExport;
use App\Http\Controllers\Controller;
use App\Imports\PhysicalInventoryCountImport;
use App\Models\PhysicalInventoryCount;
use App\Services\PhysicalInventoryCountService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class PhysicalInventoryCountController extends Controller
{
    public function downloadTemplate(
        PhysicalInventoryCount $physicalInventoryCount
    ) {
        if ($physicalInventoryCount->status !== 'IN_PROGRESS') {
            abort(
                422,
                'The counting template is only available for counts that are in progress.'
            );
        }

        $filename = 'physical-inventory-count-'
            . $physicalInventoryCount->count_number
            . '.xlsx';

        return Excel::download(
            new PhysicalInventoryCountTemplateExport($physicalInventoryCount),
            $filename
        );
    }

    /**
     * Import actual counted quantities from an Excel spreadsheet.
     */
    public function import(
        Request $request,
        PhysicalInventoryCount $physicalInventoryCount,
        PhysicalInventoryCountService $service
    ): RedirectResponse {
        $request->validate([
            'file' => [
                'required',
                'file',
                'mimes:xlsx',
                'max:10240',
            ],
        ]);

        if ($physicalInventoryCount->status !== 'IN_PROGRESS') {
            abort(
                422,
                'Actual counts can only be imported while the count is in progress.'
            );
        }

        $file = $request->file('file');

        $import = new PhysicalInventoryCountImport();

        Excel::import($import, $file);

        $rows = $import->rows
            ->map(fn ($row) => $row instanceof \Illuminate\Support\Collection
                ? $row->toArray()
                : (array) $row
            )
            ->all();

        $service->importCountRows(
            countId: $physicalInventoryCount->id,
            rows: $rows,
            originalFileName: $file->getClientOriginalName()
        );

        return redirect()->back()->with(
            'success',
            'Physical inventory count spreadsheet imported successfully.'
        );
    }
}