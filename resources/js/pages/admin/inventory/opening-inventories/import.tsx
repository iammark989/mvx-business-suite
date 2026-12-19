import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type PageProps = {
    auth: {
        permissions: string[];
    };
    warehouses: Warehouse[];
};

export default function ImportOpeningInventory() {
    const { auth, warehouses } = usePage<PageProps>().props;

    const [warehouseId, setWarehouseId] = useState('');
    const [transactionDate, setTransactionDate] = useState(
        new Date().toISOString().slice(0, 10),
    );
    const [remarks, setRemarks] = useState('');
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    const canImport = auth.permissions.includes('opening-inventories.import');

    function downloadTemplate() {
        if (!warehouseId) return;

        window.location.href =
            `/admin/inventory/opening-inventories/import-template?warehouse_id=${encodeURIComponent(warehouseId)}`;
    }

    function submitImport() {
        if (!warehouseId || !transactionDate || !importFile || !canImport) {
            return;
        }

        const formData = new FormData();
        formData.append('warehouse_id', warehouseId);
        formData.append('transaction_date', transactionDate);
        formData.append('remarks', remarks);
        formData.append('file', importFile);

        setIsImporting(true);

        router.post(
            '/admin/inventory/opening-inventories/import',
            formData,
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setImportFile(null);
                },
                onFinish: () => {
                    setIsImporting(false);
                },
            },
        );
    }

    return (
        <>
            <Head title="Opening Inventory Import" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Opening Inventory Import
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Import initial opening stock for a warehouse during
                        business system setup.
                    </p>
                </div>

                <div className="max-w-3xl rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                    <p className="font-semibold">
                        Important: Initial Setup Only
                    </p>
                    <p className="mt-1">
                        Opening Inventory is intended only for recording
                        initial stock when setting up the system. Each
                        warehouse can have only one posted Opening Inventory
                        document. After posting, use Goods Receipt, Inventory
                        Adjustment, or Physical Inventory Count for subsequent
                        stock changes.
                    </p>
                </div>

                <div className="max-w-3xl rounded-xl border bg-card p-6">
                    <h2 className="font-semibold">
                        Import Opening Stock
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Select a warehouse, download its item template, fill
                        in the opening quantities and unit costs, then upload
                        the completed spreadsheet.
                    </p>

                    <div className="mt-5 space-y-4">
                        <div className="space-y-2">
                            <label
                                htmlFor="warehouse"
                                className="block text-sm font-medium"
                            >
                                Warehouse
                            </label>

                            <select
                                id="warehouse"
                                value={warehouseId}
                                onChange={(event) => {
                                    setWarehouseId(event.target.value);
                                    setImportFile(null);
                                }}
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                disabled={isImporting}
                            >
                                <option value="">Select warehouse</option>

                                {warehouses.map((warehouse) => (
                                    <option
                                        key={warehouse.id}
                                        value={warehouse.id}
                                    >
                                        {warehouse.code} - {warehouse.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="transaction-date"
                                className="block text-sm font-medium"
                            >
                                Transaction Date
                            </label>

                            <input
                                id="transaction-date"
                                type="date"
                                value={transactionDate}
                                onChange={(event) =>
                                    setTransactionDate(event.target.value)
                                }
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                                disabled={isImporting}
                            />
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="remarks"
                                className="block text-sm font-medium"
                            >
                                Remarks
                            </label>

                            <textarea
                                id="remarks"
                                value={remarks}
                                onChange={(event) =>
                                    setRemarks(event.target.value)
                                }
                                rows={3}
                                maxLength={5000}
                                placeholder="Optional opening inventory remarks"
                                className="w-full rounded-md border bg-background p-3 text-sm"
                                disabled={isImporting}
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={downloadTemplate}
                                disabled={!warehouseId || isImporting}
                                className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Download Template
                            </button>

                            <Link
                                href="/admin/inventory/opening-inventories"
                                className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                            >
                                Back to Opening Inventory
                            </Link>
                        </div>

                        <div className="space-y-3 border-t pt-5">
                            <label
                                htmlFor="opening-import-file"
                                className="block text-sm font-medium"
                            >
                                Select completed spreadsheet
                            </label>

                            <input
                                id="opening-import-file"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={(event) =>
                                    setImportFile(
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                                disabled={!warehouseId || isImporting}
                                className="cursor-pointer w-full rounded-md border bg-background p-2 text-sm"
                            />

                            {importFile && (
                                <p className="text-sm text-muted-foreground">
                                    Selected: {importFile.name}
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={submitImport}
                                disabled={
                                    !warehouseId ||
                                    !transactionDate ||
                                    !importFile ||
                                    isImporting ||
                                    !canImport
                                }
                                className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isImporting
                                    ? 'Importing...'
                                    : 'Upload & Create Draft'}
                            </button>
                        </div>
                    </div>
                </div>

                {warehouses.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        No warehouses are currently eligible for Opening
                        Inventory. A warehouse becomes available only if it
                        has not yet had a posted Opening Inventory document.
                    </p>
                )}
            </div>
        </>
    );
}

ImportOpeningInventory.layout = {
    breadcrumbs: [
        {
            title: 'Inventory',
            href: '/admin/inventory/opening-inventories',
        },
        {
            title: 'Opening Inventory Import',
            href: '/admin/inventory/opening-inventories/import',
        },
    ],
};