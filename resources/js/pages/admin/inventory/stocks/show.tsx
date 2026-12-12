import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect } from 'react';

type Item = {
    id: number;
    item_number: string;
    description: string;
    short_description: string | null;
    category: {
        id: number;
        name: string;
    } | null;
    selling_uom: {
        id: number;
        code: string;
        name: string;
    } | null;
};

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type Creator = {
    id: number;
    name: string;
} | null;

type Transaction = {
    id: number;
    transaction_type: string;
    reference_number: string | null;
    quantity_in: string;
    quantity_out: string;
    balance_after: string;
    transaction_date: string;
    creator: Creator;
    remarks: string | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PageProps = {
    item: Item;
    warehouse: Warehouse;
    stockQuantity: string;
    transactions: {
        data: Transaction[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    reorderLevel: string;
    canUpdateReorderLevel: boolean;
};

export default function Show({
    item,
    warehouse,
    stockQuantity,
    reorderLevel,
    canUpdateReorderLevel,
    transactions,
}: PageProps) {
    function formatQuantity(quantity: string) {
        return Number(quantity).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    function formatDate(date: string) {
        return new Date(date).toLocaleString();
    }

    const { data, setData, patch, processing, errors, recentlySuccessful } =
        useForm({
            reorder_level: reorderLevel,
        });

    useEffect(() => {
        setData('reorder_level', reorderLevel);
    }, [reorderLevel, setData]);

    function submitReorderLevel(event: React.FormEvent) {
        event.preventDefault();

        patch(
            `/admin/inventory/stocks/${item.id}/${warehouse.id}/reorder-level`,
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title={`Stock Details - ${item.item_number}`} />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Stock Details
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            View item stock information and inventory movement
                            history.
                        </p>
                    </div>

                    <Link
                        href="/admin/inventory/stocks"
                        className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                    >
                        Back to Stock List
                    </Link>
                </div>

                {/* Item and Warehouse Information */}
                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Item Information</h2>

                        <div className="mt-4 space-y-3">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Item Number
                                </p>
                                <p className="font-semibold">
                                    {item.item_number}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Description
                                </p>
                                <p className="font-medium">
                                    {item.description}
                                </p>

                                {item.short_description && (
                                    <p className="text-sm text-muted-foreground">
                                        {item.short_description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Category
                                </p>
                                <p className="font-medium">
                                    {item.category?.name ?? '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Selling UOM
                                </p>
                                <p className="font-medium">
                                    {item.selling_uom?.code ?? '—'}
                                    {item.selling_uom?.name
                                        ? ` - ${item.selling_uom.name}`
                                        : ''}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <h2 className="font-semibold">Warehouse Information</h2>

                        <div className="mt-4 space-y-3">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Warehouse Code
                                </p>
                                <p className="font-semibold">
                                    {warehouse.code}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Warehouse Name
                                </p>
                                <p className="font-medium">
                                    {warehouse.name}
                                </p>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-xs text-muted-foreground">
                                    Current Stock Balance
                                </p>

                                <p className="mt-1 text-3xl font-bold tracking-tight">
                                    {formatQuantity(stockQuantity)}
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    {item.selling_uom?.code ?? ''}
                                </p>
                            </div>

                            <div className="border-t pt-4">
                                <p className="text-xs text-muted-foreground">
                                    Reorder Level
                                </p>

                                {canUpdateReorderLevel ? (
                                    <form onSubmit={submitReorderLevel} className="mt-2 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.0001"
                                                value={data.reorder_level}
                                                onChange={(event) =>
                                                    setData('reorder_level', event.target.value)
                                                }
                                                className="h-9 w-full max-w-48 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                            />

                                            <span className="text-sm text-muted-foreground">
                                                {item.selling_uom?.code ?? ''}
                                            </span>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                            >
                                                {processing ? 'Saving...' : 'Save'}
                                            </button>
                                        </div>

                                        {errors.reorder_level && (
                                            <p className="text-sm text-destructive">
                                                {errors.reorder_level}
                                            </p>
                                        )}

                                        {recentlySuccessful && (
                                            <p className="text-sm text-green-600">
                                                Reorder level saved successfully.
                                            </p>
                                        )}
                                    </form>
                                ) : (
                                    <p className="mt-1 font-semibold">
                                        {formatQuantity(reorderLevel)}{' '}
                                        <span className="text-sm font-normal text-muted-foreground">
                                            {item.selling_uom?.code ?? ''}
                                        </span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Transaction History */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">
                            Inventory Transaction History
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {transactions.total} transaction records
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Date
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Transaction Type
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Reference Number
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Quantity In
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Quantity Out
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Balance After
                                    </th>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Created By
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Remarks
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {transactions.data.map((transaction) => (
                                    <tr
                                        key={transaction.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3">
                                            {formatDate(
                                                transaction.transaction_date,
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                                            {transaction.transaction_type}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {transaction.reference_number ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-green-600">
                                            {Number(transaction.quantity_in) > 0
                                                ? formatQuantity(
                                                      transaction.quantity_in,
                                                  )
                                                : '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-red-600">
                                            {Number(transaction.quantity_out) > 0
                                                ? formatQuantity(
                                                      transaction.quantity_out,
                                                  )
                                                : '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                                            {formatQuantity(
                                                transaction.balance_after,
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {transaction.creator?.name ?? 'System'}
                                        </td>

                                        <td className="min-w-48 px-4 py-3 text-muted-foreground">
                                            {transaction.remarks ?? '—'}
                                        </td>
                                    </tr>
                                ))}

                                {transactions.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No inventory transactions found for
                                            this item and warehouse.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {transactions.current_page} of{' '}
                            {transactions.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {transactions.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    aria-current={
                                        link.active ? 'page' : undefined
                                    }
                                    className={`rounded-md border px-3 py-1.5 text-sm ${
                                        link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'hover:bg-muted'
                                    } ${
                                        !link.url
                                            ? 'pointer-events-none opacity-40'
                                            : ''
                                    }`}
                                >
                                    <span>
                                        {link.label.replace(
                                            /&laquo;|&raquo;/g,
                                            (value) =>
                                                value === '&laquo;' ? '«' : '»',
                                        )}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Inventory Stocks',
            href: '/admin/inventory/stocks',
        },
        {
            title: 'Stock Details',
            href: '#',
        },
    ],
};