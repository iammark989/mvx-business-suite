import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

type PageProps = {
    auth: {
        permissions: string[];
    };
};

export default function ImportItems() {
    const { auth } = usePage<PageProps>().props;

    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    const canImport = auth.permissions.includes('items.import');

    function submitImport() {
        if (!importFile || !canImport) {
            return;
        }

        const formData = new FormData();
        formData.append('file', importFile);

        setIsImporting(true);

        router.post('/admin/items/import', formData, {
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
            <Head title="Item Master Import" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Item Master Import
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Import initial item master data during business setup.
                        This process does not create opening stock or inventory
                        transactions.
                    </p>
                </div>

                <div className="max-w-3xl rounded-xl border bg-card p-6">
                    <h2 className="font-semibold">Import Items</h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Download the template, fill in your item details, and
                        upload the completed file.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                        <a
                            href="/admin/items/import-template"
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
                        <label
                            htmlFor="item-import-file"
                            className="block text-sm font-medium"
                        >
                            Select import file
                        </label>

                        <input
                            id="item-import-file"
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
                            disabled={!importFile || isImporting || !canImport}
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

ImportItems.layout = {
    breadcrumbs: [
        {
            title: 'Business Setup',
            href: '/admin/items/import',
        },
        {
            title: 'Item Master Import',
            href: '/admin/items/import',
        },
    ],
};