import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function ImportSuppliers() {
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    function submitImport() {
        if (!importFile) {
            return;
        }

        const formData = new FormData();
        formData.append('file', importFile);

        setIsImporting(true);

        router.post('/admin/suppliers/import', formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setImportFile(null);
            },
            onFinish: () => {
                setIsImporting(false);
            },
        });
    }

    return (
        <>
            <Head title="Supplier Import" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Supplier Import
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Import supplier master data during business setup.
                        This process does not create purchase orders,
                        goods receipts, or inventory transactions.
                    </p>
                </div>

                <div className="max-w-3xl rounded-xl border bg-card p-6">
                    <h2 className="font-semibold">Import Suppliers</h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Download the template, fill in your supplier details,
                        and upload the completed file.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                        <a
                            href="/admin/suppliers/import-template"
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Download Template
                        </a>

                        <Link
                            href="/admin/master-data-import"
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Back to Master Data Import
                        </Link>
                    </div>

                    <div className="mt-6 space-y-3 border-t pt-5">
                        <div className="space-y-1 text-sm text-muted-foreground">
                            <p>
                                <span className="font-medium text-foreground">
                                    Required:
                                </span>{' '}
                                Enter a unique supplier code and supplier name.
                            </p>

                            <p>
                                <span className="font-medium text-foreground">
                                    Supplier Code:
                                </span>{' '}
                                Must be 6–7 characters, uppercase
                                alphanumeric, and contain at least one
                                letter and one number.
                            </p>

                            <p>
                                <span className="font-medium text-foreground">
                                    Optional:
                                </span>{' '}
                                Contact person, contact number, email,
                                TIN number, address, and remarks.
                            </p>
                        </div>

                        <label
                            htmlFor="supplier-import-file"
                            className="block text-sm font-medium"
                        >
                            Select import file
                        </label>

                        <input
                            id="supplier-import-file"
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            onChange={(event) => {
                                setImportFile(
                                    event.target.files?.[0] ?? null,
                                );
                            }}
                            className="w-full rounded-md border bg-background p-2 text-sm"
                        />

                        {importFile && (
                            <p className="text-sm text-muted-foreground">
                                Selected: {importFile.name}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={submitImport}
                            disabled={!importFile || isImporting}
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isImporting ? 'Importing...' : 'Upload & Import'}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

ImportSuppliers.layout = {
    breadcrumbs: [
        {
            title: 'Business Setup',
            href: '/admin/master-data-import',
        },
        {
            title: 'Master Data Import',
            href: '/admin/master-data-import',
        },
        {
            title: 'Supplier Import',
            href: '/admin/suppliers/import',
        },
    ],
};