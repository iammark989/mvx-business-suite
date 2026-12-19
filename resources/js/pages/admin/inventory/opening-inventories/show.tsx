import { Head, Link, router, usePage } from '@inertiajs/react';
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

type OpeningInventoryItem = {
    id: number;
    item_id: number;
    quantity: string;
    item: Item;
};

type OpeningInventory = {
    id: number;
    opening_number: string;
    status: 'DRAFT' | 'POSTED';
    transaction_date: string;
    remarks: string | null;
    created_at: string;
    updated_at: string;
    posted_at: string | null;
    warehouse: Warehouse;
    creator: User;
    poster: User;
    items: OpeningInventoryItem[];
};

type PageProps = {
    openingInventory: OpeningInventory;
};

export default function Show({ openingInventory }: PageProps) {
    const isDraft = openingInventory.status === 'DRAFT';

    const { confirm } = useConfirmation();

    const { auth, errors } = usePage<{
        auth: {
            permissions: string[];
        };
        errors: Record<string, string>;
    }>().props;

    const canManageOpeningInventory =
        auth.permissions.includes('opening-inventories.create');

    function formatQuantity(quantity: string) {
        return Number(quantity).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    function formatDate(date: string | null) {
        if (!date) {
            return '—';
        }

        return new Date(date).toLocaleString();
    }

    async function handlePost() {
        const confirmed = await confirm({
            title: 'Post Opening Inventory?',
            message: `Are you sure you want to post opening inventory ${openingInventory.opening_number}?\n\nThis will update stock balances and create inventory transactions. This action cannot be undone.`,
            confirmLabel: 'Post Opening Inventory',
            cancelLabel: 'Cancel',
            variant: 'destructive',
        });

        if (!confirmed) {
            return;
        }

        router.post(
            `/admin/inventory/opening-inventories/${openingInventory.id}/post`,
        );
    }

    return (
        <>
            <Head
                title={`Opening Inventory - ${openingInventory.opening_number}`}
            />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Opening Inventory
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            View opening inventory document details and items.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/inventory/opening-inventories"
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Back to List
                        </Link>

                        {isDraft && canManageOpeningInventory && (
    <>
                        <Link
                            href={`/admin/inventory/opening-inventories/${openingInventory.id}/edit`}
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Edit Draft
                        </Link>

                        <button
                            type="button"
                            onClick={handlePost}
                            className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Post Opening Inventory
                        </button>
                    </>
                )}
                    </div>
                </div>

                {Object.keys(errors).length > 0 && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
                        <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                            Unable to process Opening Inventory
                        </p>

                        <div className="mt-2 space-y-1">
                            {Object.values(errors).map((error, index) => (
                                <p
                                    key={index}
                                    className="text-sm text-red-700 dark:text-red-400"
                                >
                                    {error}
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                {/* Document Summary */}
                <div className="rounded-xl border bg-card p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Opening Number
                            </p>

                            <h2 className="mt-1 text-xl font-bold tracking-tight">
                                {openingInventory.opening_number}
                            </h2>
                        </div>

                        <span
                            className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                isDraft
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                    : 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                            }`}
                        >
                            {openingInventory.status}
                        </span>
                    </div>

                    <div className="mt-5 grid gap-5 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Transaction Date
                            </p>
                            <p className="mt-1 font-medium">
                                {formatDate(openingInventory.transaction_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Warehouse
                            </p>
                            <p className="mt-1 font-medium">
                                {openingInventory.warehouse.code} -{' '}
                                {openingInventory.warehouse.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Created By
                            </p>
                            <p className="mt-1 font-medium">
                                {openingInventory.creator?.name ?? 'System'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Created At
                            </p>
                            <p className="mt-1 font-medium">
                                {formatDate(openingInventory.created_at)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Posting Information */}
                {openingInventory.status === 'POSTED' && (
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
                                    {openingInventory.poster?.name ?? 'System'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Posted At
                                </p>
                                <p className="mt-1 font-medium">
                                    {formatDate(openingInventory.posted_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Opening Inventory Items */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">
                            Opening Inventory Items
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {openingInventory.items.length} item records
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
                                        Opening Quantity
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {openingInventory.items.map((entry, index) => (
                                    <tr
                                        key={entry.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {index + 1}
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

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                                            {formatQuantity(entry.quantity)}
                                        </td>
                                    </tr>
                                ))}

                                {openingInventory.items.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No opening inventory items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-2 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Total item records: {openingInventory.items.length}
                        </p>

                        <p className="text-sm font-semibold">
                            Total Quantity:{' '}
                            {formatQuantity(
                                openingInventory.items.reduce(
                                    (total, entry) =>
                                        total + Number(entry.quantity),
                                    0,
                                ).toString(),
                            )}
                        </p>
                    </div>
                </div>

                {/* Remarks */}
                <div className="rounded-xl border bg-card p-5">
                    <h2 className="font-semibold">Remarks</h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                        {openingInventory.remarks || 'No remarks provided.'}
                    </p>
                </div>

                {/* Draft Notice */}
                {isDraft && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
                        <p className="text-sm font-medium">
                            This document is still a draft.
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Inventory stock balances have not been updated.
                            Review the item quantities before posting. Once
                            posted, this document cannot be edited.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Opening Inventory',
            href: '/admin/inventory/opening-inventories',
        },
        {
            title: 'Document Details',
            href: '#',
        },
    ],
};