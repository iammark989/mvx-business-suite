<?php

namespace App\Http\Controllers\Admin;

use App\Models\Warehouse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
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

    public function index(Request $request)
    {
        Gate::authorize('physical-inventory-counts.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => [
                'nullable',
                'in:DRAFT,IN_PROGRESS,POSTED,CANCELLED',
            ],
            'warehouse_id' => [
                'nullable',
                'integer',
                'exists:warehouses,id',
            ],
        ]);

        $search = $validated['search'] ?? null;
        $status = $validated['status'] ?? null;
        $warehouseId = $validated['warehouse_id'] ?? null;

        $physicalInventoryCounts = PhysicalInventoryCount::query()
            ->with([
                'warehouse:id,code,name',
                'creator:id,name',
            ])
            ->withCount('items')
            ->when($search, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where(
                        'count_number',
                        'like',
                        "%{$search}%"
                    )->orWhere(
                        'remarks',
                        'like',
                        "%{$search}%"
                    );
                });
            })
            ->when($status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($warehouseId, function ($query, $warehouseId) {
                $query->where('warehouse_id', $warehouseId);
            })
            ->orderByDesc('count_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render(
            'admin/inventory/physical-inventory-counts/index',
            [
                'physicalInventoryCounts' => $physicalInventoryCounts,

                'warehouses' => Warehouse::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get(['id', 'code', 'name']),

                'filters' => [
                    'search' => $search,
                    'status' => $status,
                    'warehouse_id' => $warehouseId,
                ],
            ]
        );
    }


    public function create()
    {
        Gate::authorize('physical-inventory-counts.view');

        return Inertia::render(
            'admin/inventory/physical-inventory-counts/create',
            [
                'warehouses' => Warehouse::query()
                    ->where('is_active', true)
                    ->orderBy('name')
                    ->get(['id', 'code', 'name']),
            ]
        );
    }

    public function store(
        Request $request,
        PhysicalInventoryCountService $service
    ) {
        Gate::authorize('physical-inventory-counts.view');

        $count = $service->createDraft(
            $request->all(),
            (int) $request->user()->id,
        );

        return redirect()
            ->route('physical-inventory-counts.index')
            ->with(
                'success',
                'Physical inventory count draft created successfully.'
            );
    }

    
    public function show(PhysicalInventoryCount $physicalInventoryCount)
    {
        Gate::authorize('physical-inventory-counts.view');

        $physicalInventoryCount->load([
            'warehouse:id,code,name',
            'creator:id,name',
            'starter:id,name',
            'poster:id,name',
            'canceller:id,name',
        ]);

        $countItems = $physicalInventoryCount->items()
            ->with([
                'item:id,item_number,description,short_description,selling_uom_id',
                'item.sellingUom:id,code,name',
            ])
            ->orderBy('id')
            ->paginate(100)
            ->withQueryString();

        $summary = $physicalInventoryCount->items()
            ->selectRaw('
                COUNT(*) as total_items,
                SUM(system_quantity) as total_system_quantity,
                SUM(CASE WHEN actual_quantity > 0 THEN 1 ELSE 0 END) as positive_actual_items,
                SUM(CASE WHEN actual_quantity = 0 THEN 1 ELSE 0 END) as zero_actual_items,
                SUM(CASE WHEN variance_quantity IS NOT NULL AND variance_quantity <> 0 THEN 1 ELSE 0 END) as variance_items,
                SUM(CASE WHEN is_included = 1 THEN 1 ELSE 0 END) as included_items,
                SUM(
                    CASE
                        WHEN is_included = 1
                        THEN COALESCE(variance_quantity, 0) * COALESCE(valuation_unit_cost, 0)
                        ELSE 0
                    END
                ) as estimated_variance_value
            ')
            ->first();

        return Inertia::render(
            'admin/inventory/physical-inventory-counts/show',
            [
                'canPost' => Gate::allows('physical-inventory-counts.post'),
                'physicalInventoryCount' => $physicalInventoryCount,
                'countItems' => $countItems,
                'summary' => [
                    'total_items' => (int) ($summary->total_items ?? 0),
                    'total_system_quantity' => (float) ($summary->total_system_quantity ?? 0),
                    'positive_actual_items' => (int) ($summary->positive_actual_items ?? 0),
                    'zero_actual_items' => (int) ($summary->zero_actual_items ?? 0),
                    'variance_items' => (int) ($summary->variance_items ?? 0),
                    'included_items' => (int) ($summary->included_items ?? 0),
                    'estimated_variance_value' => (float) ($summary->estimated_variance_value ?? 0),
                ],
            ]
        );
    }


    public function start(
        PhysicalInventoryCount $physicalInventoryCount,
        PhysicalInventoryCountService $physicalInventoryCountService
    ): RedirectResponse {
        Gate::authorize('physical-inventory-counts.view');

        $physicalInventoryCountService->startCount(
            $physicalInventoryCount->id,
            auth()->id()
        );

        return redirect()
            ->route('physical-inventory-counts.show', $physicalInventoryCount)
            ->with('success', 'Physical inventory count started successfully.');
    }


    public function post(
        Request $request,
        PhysicalInventoryCount $physicalInventoryCount,
        PhysicalInventoryCountService $physicalInventoryCountService
    ): RedirectResponse {
        Gate::authorize('physical-inventory-counts.post');

        $physicalInventoryCountService->postCount(
            $physicalInventoryCount->id,
            $request->user()
        );

        return redirect()
            ->route('physical-inventory-counts.show', $physicalInventoryCount)
            ->with('success', 'Physical inventory count posted successfully.');
    }

    public function cancel(
        PhysicalInventoryCount $physicalInventoryCount,
        PhysicalInventoryCountService $physicalInventoryCountService
    ): RedirectResponse {
        Gate::authorize('physical-inventory-counts.view');

        $physicalInventoryCountService->cancelCount(
            $physicalInventoryCount->id,
            auth()->id()
        );

        return redirect()
            ->route('physical-inventory-counts.show', $physicalInventoryCount)
            ->with('success', 'Physical inventory count cancelled successfully.');
    }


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

        return redirect()
            ->back()
            ->with('notification', [
                'type' => 'success',
                'message' => 'Physical inventory count spreadsheet imported successfully. Please review the imported quantities and variances before posting.',
            ]);
    }
}