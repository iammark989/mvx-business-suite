import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useConfirmation } from '@/contexts/ConfirmationContext';

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type User = {
    id: number;
    name: string;
} | null;

type Item = {
    id: number;
    item_number: string;
    description: string;
    short_description: string | null;
    selling_uom: {
        id: number;
        code: string;
        name: string;
    } | null;
};

type CountItem = {
    id: number;
    item_id: number;
    system_quantity: string;
    actual_quantity: string | null;
    variance_quantity: string | null;
    valuation_unit_cost: string | null;
    is_included: boolean;
    remarks: string | null;
    item: Item;
};

type PhysicalInventoryCount = {
    id: number;
    count_number: string;
    status: 'DRAFT' | 'IN_PROGRESS' | 'POSTED' | 'CANCELLED';
    count_date: string;
    remarks: string | null;
    created_at: string;
    started_at: string | null;
    imported_file_name: string | null;
    imported_at: string | null;
    posted_at: string | null;
    cancelled_at: string | null;
    warehouse: Warehouse;
    creator: User;
    starter: User;
    poster: User;
    canceller: User;
};

type Notification = {
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
} | null;

type PageProps = {
    canPost: boolean;
    physicalInventoryCount: PhysicalInventoryCount;
    countItems: PaginatedCountItems;
    summary: CountSummary;
    notification: Notification;
};

type PaginatedCountItems = {
    data: CountItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};

type CountSummary = {
    total_items: number;
    total_system_quantity: number;
    positive_actual_items: number;
    zero_actual_items: number;
    variance_items: number;
    included_items: number;
    estimated_variance_value: number;
};

export default function Show({
    canPost,
    physicalInventoryCount: count,
    countItems,
    summary,
}: PageProps) {
    const isDraft = count.status === 'DRAFT';
    const isInProgress = count.status === 'IN_PROGRESS';
    const isPosted = count.status === 'POSTED';
    const isCancelled = count.status === 'CANCELLED';
    const { confirm } = useConfirmation();
    const { notification } = usePage<PageProps>().props;

    const importForm = useForm<{ file: File | null }>({
        file: null,
    });

    async function handleImport(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!importForm.data.file) {
            return;
        }

        const confirmed = await confirm({
            title: 'Import Physical Inventory Count',
            message:
                `Are you sure you want to import "${importForm.data.file.name}"?\n\n` +
                'Importing this file will replace the previously imported count data. Please ensure the Excel template has been completed and reviewed before proceeding.',
            confirmLabel: 'Import Count',
            variant: 'warning',
        });

        if (!confirmed) {
            return;
        }

        importForm.post(
            `/admin/inventory/physical-inventory-counts/${count.id}/import`,
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => importForm.reset(),
            },
        );
    }

    function formatQuantity(quantity: string | null) {
        if (quantity === null) {
            return '—';
        }

        return Number(quantity).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    function formatCurrency(amount: number) {
        return amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    function formatDate(date: string | null) {
        if (!date) {
            return '—';
        }

        return new Date(date).toLocaleString();
    }

    async function handleStart() {
        const confirmed = await confirm({
            title: 'Start Physical Inventory Count',
            message:
                `Are you sure you want to start physical inventory count ${count.count_number}?\n\n` +
                'The system will capture current stock quantities for all active items in this warehouse. Inventory movements will be temporarily blocked until the count is posted or cancelled.',
            confirmLabel: 'Start Count',
            variant: 'warning',
        });

        if (!confirmed) {
            return;
        }

        router.post(
            `/admin/inventory/physical-inventory-counts/${count.id}/start`,
        );
    }

    function handleDownloadTemplate() {
        window.location.href =
            `/admin/inventory/physical-inventory-counts/${count.id}/download-template`;
    }

    async function handlePost() {
        const confirmed = await confirm({
            title: 'Post Physical Inventory Count',
            message:
                `Are you sure you want to post physical inventory count ${count.count_number}?\n\n` +
                'This action will permanently adjust warehouse inventory quantities to match the imported actual counts for all included items.\n\n' +
                'Items omitted from the import will remain unchanged. This action cannot be undone.',
            confirmLabel: 'Post Count',
            variant: 'warning',
        });

        if (!confirmed) {
            return;
        }

        router.post(
            `/admin/inventory/physical-inventory-counts/${count.id}/post`,
        );
    }

    async function handleCancel() {
        const confirmed = await confirm({
            title: 'Cancel Physical Inventory Count',
            message:
                `Are you sure you want to cancel physical inventory count ${count.count_number}?\n\n` +
                'This document will be marked as CANCELLED. Its count data and audit history will be preserved.' +
                (isInProgress
                    ? '\n\nCancelling will also release the warehouse inventory movement restriction.'
                    : ''),
            confirmLabel: 'Cancel Count',
            variant: 'warning',
        });

        if (!confirmed) {
            return;
        }

        router.post(
            `/admin/inventory/physical-inventory-counts/${count.id}/cancel`,
        );
    }

    return (
        <>
            <Head
                title={`Physical Inventory Count - ${count.count_number}`}
            />

            {notification && (
                <div
                    className={`rounded-md border px-4 py-3 text-sm ${
                        notification.type === 'success'
                            ? 'border-green-200 bg-green-50 text-green-800'
                            : notification.type === 'error'
                            ? 'border-red-200 bg-red-50 text-red-800'
                            : notification.type === 'warning'
                                ? 'border-yellow-200 bg-yellow-50 text-yellow-800'
                                : 'border-blue-200 bg-blue-50 text-blue-800'
                    }`}
                >
                    {notification.message}
                </div>
            )}

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Physical Inventory Count
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Review the count document and inventory quantities.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/inventory/physical-inventory-counts"
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Back to List
                        </Link>

                        {isDraft && (
                            <button
                                type="button"
                                onClick={handleStart}
                                className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                            >
                                Start Count
                            </button>
                        )}

                        {(isDraft || isInProgress) && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md border border-destructive px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
                            >
                                Cancel Count
                            </button>
                        )}

                    </div>
                </div>

                {/* Document Summary */}
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Count Number
                            </p>

                            <h2 className="mt-1 text-xl font-bold tracking-tight">
                                {count.count_number}
                            </h2>
                        </div>

                        <span
                            className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                isDraft
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    : isInProgress
                                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                      : isPosted
                                        ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                                        : 'bg-muted text-muted-foreground'
                            }`}
                        >
                            {count.status}
                        </span>
                    </div>

                    <div className="mt-5 grid gap-5 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Count Date
                            </p>

                            <p className="mt-1 font-medium">
                                {formatDate(count.count_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Warehouse
                            </p>

                            <p className="mt-1 font-medium">
                                {count.warehouse.code} - {count.warehouse.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Created By
                            </p>

                            <p className="mt-1 font-medium">
                                {count.creator?.name ?? 'System'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Created At
                            </p>

                            <p className="mt-1 font-medium">
                                {formatDate(count.created_at)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Count Information */}
                {(count.started_at || count.imported_at) && (
                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">
                            Count Information
                        </h2>

                        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {count.started_at && (
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Started By
                                    </p>

                                    <p className="mt-1 font-medium">
                                        {count.starter?.name ?? 'System'}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {formatDate(count.started_at)}
                                    </p>
                                </div>
                            )}

                            {count.imported_at && (
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Last Import
                                    </p>

                                    <p className="mt-1 font-medium">
                                        {count.imported_file_name ?? 'Excel file'}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {formatDate(count.imported_at)}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Import Count Spreadsheet */}
                {isInProgress && (
                    <div className="rounded-xl border bg-card p-5">
                        <div>
                            <h2 className="font-semibold">
                                Import Count Spreadsheet
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Download the Excel template, enter the actual counted
                                quantities and remarks, then upload the completed file.
                            </p>
                        </div>

                        <form
                            onSubmit={handleImport}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="count-file"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Excel File (.xlsx)
                                </label>

                                <input
                                    id="count-file"
                                    type="file"
                                    accept=".xlsx"
                                    onChange={(event) =>
                                        importForm.setData(
                                            'file',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="cursor-pointer block w-full rounded-md border bg-background px-3 py-2 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm file:font-medium"
                                />

                                {importForm.errors.file && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {importForm.errors.file}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={handleDownloadTemplate}
                                    className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                                >
                                    Download Excel Template
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        !importForm.data.file ||
                                        importForm.processing
                                    }
                                    className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {importForm.processing
                                        ? 'Importing...'
                                        : 'Import Count'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handlePost}
                                    disabled={
                                        !canPost ||
                                        !count.imported_at ||
                                        summary.included_items === 0
                                    }
                                    className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md bg-green-600 px-4 text-sm font-medium text-white hover:bg-green-700 disabled:pointer-events-none disabled:opacity-50"
                                >
                                    Post Count
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Count Review Summary */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            Snapshot Items
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {summary.total_items.toLocaleString()}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            All active items in the warehouse
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            Items Included
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {summary.included_items.toLocaleString()}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {summary.total_items > 0
                                ? `${((summary.included_items / summary.total_items) * 100).toFixed(1)}% coverage`
                                : '0% coverage'}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            Items With Variance
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {summary.variance_items.toLocaleString()}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Items with quantity differences
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">
                            Estimated Variance Value
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {formatCurrency(summary.estimated_variance_value)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Based on saved purchase price snapshots
                        </p>
                    </div>
                </div>


                {/* Count Items */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">
                            Physical Inventory Count Items
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {summary.total_items} item records
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        #
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Item Number
                                    </th>
                                    <th className="min-w-64 px-4 py-3 font-medium">
                                        Description
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Stock UOM
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        System Qty
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Actual Qty
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Variance
                                    </th>
                                    <th className="min-w-48 px-4 py-3 font-medium">
                                        Remarks
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Import Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {countItems.data.map((entry, index) => (
                                    <tr
                                        key={entry.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {(countItems.current_page - 1) * countItems.per_page + index + 1}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                                            {entry.item.item_number}
                                        </td>

                                        <td className="px-4 py-3">
                                            <p className="font-medium">
                                                {entry.item.short_description ||
                                                    entry.item.description}
                                            </p>

                                            {entry.item.short_description && (
                                                <p className="text-xs text-muted-foreground">
                                                    {entry.item.description}
                                                </p>
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {entry.item.selling_uom?.code ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            {formatQuantity(entry.system_quantity)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            {formatQuantity(entry.actual_quantity)}
                                        </td>

                                        <td
                                            className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                                                Number(entry.variance_quantity) < 0
                                                    ? 'text-destructive'
                                                    : Number(entry.variance_quantity) > 0
                                                      ? 'text-green-600'
                                                      : ''
                                            }`}
                                        >
                                            {formatQuantity(entry.variance_quantity)}
                                        </td>

                                        <td className="px-4 py-3">
                                            {entry.remarks || '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {entry.is_included ? (
                                                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-950 dark:text-green-300">
                                                    Included
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                                    Not Included
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}

                                {countItems.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No count items have been generated.
                                            Start the count to capture the
                                            warehouse inventory snapshot.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                         <div className="flex items-center justify-between border-t px-4 py-3">
                        <p className="text-sm text-muted-foreground">
                            Page {countItems.current_page} of {countItems.last_page}
                        </p>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={countItems.current_page <= 1}
                                onClick={() =>
                                    router.get(
                                        `/admin/inventory/physical-inventory-counts/${count.id}`,
                                        { page: countItems.current_page - 1 },
                                        { preserveState: true, preserveScroll: true },
                                    )
                                }
                                className="inline-flex h-8 items-center justify-center rounded-md border px-3 text-sm font-medium hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={countItems.current_page >= countItems.last_page}
                                onClick={() =>
                                    router.get(
                                        `/admin/inventory/physical-inventory-counts/${count.id}`,
                                        { page: countItems.current_page + 1 },
                                        { preserveState: true, preserveScroll: true },
                                    )
                                }
                                className="inline-flex h-8 items-center justify-center rounded-md border px-3 text-sm font-medium hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>               

                    </div>

                    <div className="flex flex-col gap-2 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">
                                Items Included: {summary.included_items.toLocaleString()} of{' '}
                                {summary.total_items.toLocaleString()}
                            </p>

                            <p className="text-xs text-muted-foreground">
                                Count Coverage:{' '}
                                {summary.total_items > 0
                                    ? `${((summary.included_items / summary.total_items) * 100).toFixed(1)}%`
                                    : '0%'}
                            </p>
                        </div>

                        <p className="text-sm font-semibold">
                            Total System Quantity:{' '}
                            {formatQuantity(summary.total_system_quantity.toString())}
                        </p>
                    </div>
                </div>

                {/* Remarks */}
                <div className="rounded-xl border bg-card p-5">
                    <h2 className="font-semibold">Document Remarks</h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                        {count.remarks || 'No remarks provided.'}
                    </p>
                </div>

                {/* Status Notice */}
                {isDraft && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                        <p className="text-sm font-medium">
                            This document is still a draft.
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            No inventory snapshot has been created yet.
                            Starting the count will capture the warehouse's
                            current stock quantities and temporarily block
                            inventory movements.
                        </p>
                    </div>
                )}

                {isInProgress && (
                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                        <p className="text-sm font-medium">
                            Physical count is in progress.
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Import the completed Excel count sheet to record
                            actual quantities and calculate variances.
                            Inventory movements remain blocked until this
                            document is posted or cancelled.
                        </p>
                    </div>
                )}

                {isPosted && (
                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">
                            Posting Information
                        </h2>

                        <div className="mt-4 grid gap-5 sm:grid-cols-2">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Posted By
                                </p>

                                <p className="mt-1 font-medium">
                                    {count.poster?.name ?? 'System'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Posted At
                                </p>

                                <p className="mt-1 font-medium">
                                    {formatDate(count.posted_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {isCancelled && (
                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">
                            Cancellation Information
                        </h2>

                        <div className="mt-4 grid gap-5 sm:grid-cols-2">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Cancelled By
                                </p>

                                <p className="mt-1 font-medium">
                                    {count.canceller?.name ?? 'System'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Cancelled At
                                </p>

                                <p className="mt-1 font-medium">
                                    {formatDate(count.cancelled_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Physical Inventory Counts',
            href: '/admin/inventory/physical-inventory-counts',
        },
        {
            title: 'Document Details',
            href: '#',
        },
    ],
};