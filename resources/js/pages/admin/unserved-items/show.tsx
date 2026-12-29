import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Fulfillment = {
    id: number;
    quantity: string;
    selected_uom_quantity: string;
    uom_conversion: string;
    fulfilled_at: string;
    fulfiller: {
        id: number;
        name: string;
    };
    inventory_transaction: {
        id: number;
        transaction_type: string;
        reference_number: string;
        transaction_date: string;
        unit_cost: string;
        total_cost: string;
        balance_after: string;
    } | null;
};

type UnservedItem = {
    id: number;
    requested_quantity: string;
    served_quantity: string;
    unserved_quantity: string;
    reason_code: string;
    status: 'open' | 'resolved' | 'cancelled';
    notes: string | null;
    created_at: string;
    resolved_at: string | null;
    sale: {
        id: number;
        sales_number: string;
        sales_date: string;
    };
    item: {
        id: number;
        item_number: string;
        description: string;
    };
    warehouse: {
        id: number;
        code: string;
        name: string;
    };
    base_uom: {
        id: number;
        code: string;
        name: string;
    };
    creator: {
        id: number;
        name: string;
    };
    resolver: {
        id: number;
        name: string;
    } | null;
    fulfillments: Fulfillment[];
};

type PageProps = {
    unservedItem: UnservedItem;
    canFulfill: boolean;
};

export default function Show({
    unservedItem,
    canFulfill,
}: PageProps) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
    });

    const item = unservedItem;
    const isOpen = item.status === 'open';

    function formatQuantity(value: string) {
        return Number(value).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    function formatDate(value: string | null) {
        if (!value) {
            return '—';
        }

        return new Date(value).toLocaleString();
    }

    function renderStatus() {
        const styles = {
            open: 'bg-amber-100 text-amber-700',
            resolved: 'bg-green-100 text-green-700',
            cancelled: 'bg-gray-100 text-gray-700',
        };

        const labels = {
            open: 'Open',
            resolved: 'Resolved',
            cancelled: 'Cancelled',
        };

        return (
            <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${styles[item.status]}`}
            >
                {labels[item.status]}
            </span>
        );
    }

    function submitFulfillment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(`/admin/unserved-items/${item.id}/fulfill`, {
            preserveScroll: true,
            onSuccess: () => setData('quantity', ''),
        });
    }

    return (
        <>
            <Head title={`Unserved Item #${item.id}`} />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2">
                            <Link
                                href="/admin/unserved-items"
                                className="text-sm text-primary hover:underline"
                            >
                                ← Back to Unserved Items
                            </Link>
                        </div>

                        <h1 className="text-2xl font-semibold tracking-tight">
                            Unserved Item Details
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Fulfillment record #{item.id}
                        </p>
                    </div>

                    <div>{renderStatus()}</div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-card p-4">
                        <h2 className="mb-4 font-semibold">
                            Sale Information
                        </h2>

                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Sales Number
                                </dt>
                                <dd className="font-medium">
                                    <Link
                                        href={`/admin/sales/${item.sale.id}`}
                                        className="text-primary hover:underline"
                                    >
                                        {item.sale.sales_number}
                                    </Link>
                                </dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Sales Date
                                </dt>
                                <dd>{formatDate(item.sale.sales_date)}</dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Created By
                                </dt>
                                <dd>{item.creator.name}</dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Created At
                                </dt>
                                <dd>{formatDate(item.created_at)}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="rounded-xl border bg-card p-4">
                        <h2 className="mb-4 font-semibold">
                            Item Information
                        </h2>

                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Item Number
                                </dt>
                                <dd className="font-medium">
                                    {item.item.item_number}
                                </dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Description
                                </dt>
                                <dd className="text-right font-medium">
                                    {item.item.description}
                                </dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Warehouse
                                </dt>
                                <dd className="text-right">
                                    {item.warehouse.code} - {item.warehouse.name}
                                </dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Base Selling UOM
                                </dt>
                                <dd>{item.base_uom.code}</dd>
                            </div>

                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">
                                    Reason
                                </dt>
                                <dd>
                                    {item.reason_code
                                        .replaceAll('_', ' ')
                                        .replace(/\b\w/g, (char) =>
                                            char.toUpperCase(),
                                        )}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-4">
                    <h2 className="mb-4 font-semibold">
                        Fulfillment Summary
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-lg bg-muted/40 p-4">
                            <p className="text-sm text-muted-foreground">
                                Requested Quantity
                            </p>
                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {formatQuantity(item.requested_quantity)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {item.base_uom.code}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted/40 p-4">
                            <p className="text-sm text-muted-foreground">
                                Served Quantity
                            </p>
                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {formatQuantity(item.served_quantity)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {item.base_uom.code}
                            </p>
                        </div>

                        <div className="rounded-lg bg-muted/40 p-4">
                            <p className="text-sm text-muted-foreground">
                                Outstanding Quantity
                            </p>
                            <p className="mt-2 text-2xl font-semibold tabular-nums">
                                {formatQuantity(item.unserved_quantity)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {item.base_uom.code}
                            </p>
                        </div>
                    </div>

                    {item.notes && (
                        <div className="mt-4 border-t pt-4">
                            <p className="text-sm font-medium">Notes</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {item.notes}
                            </p>
                        </div>
                    )}
                </div>

                {canFulfill && isOpen && (
                    <div className="rounded-xl border bg-card p-4">
                        <h2 className="font-semibold">
                            Additional Fulfillment
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Enter the additional quantity to serve using the
                            base selling UOM ({item.base_uom.code}).
                        </p>

                        <form
                            onSubmit={submitFulfillment}
                            className="mt-4 space-y-4"
                        >
                            <div className="max-w-sm">
                                <label
                                    htmlFor="quantity"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Fulfillment Quantity
                                </label>

                                <div className="flex gap-2">
                                    <input
                                        id="quantity"
                                        type="number"
                                        min="0.0001"
                                        max={item.unserved_quantity}
                                        step="0.0001"
                                        value={data.quantity}
                                        onChange={(event) =>
                                            setData('quantity', event.target.value)
                                        }
                                        placeholder="Enter quantity"
                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                        required
                                    />

                                    <span className="flex h-10 items-center rounded-md border bg-muted px-3 text-sm">
                                        {item.base_uom.code}
                                    </span>
                                </div>

                                {errors.quantity && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.quantity}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Maximum outstanding quantity:{' '}
                                    {formatQuantity(item.unserved_quantity)}{' '}
                                    {item.base_uom.code}
                                </p>
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.quantity ||
                                    Number(data.quantity) <= 0
                                }
                                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing
                                    ? 'Processing...'
                                    : 'Record Fulfillment'}
                            </button>
                        </form>
                    </div>
                )}

                {!isOpen && (
                    <div className="rounded-lg border bg-muted/30 p-4 text-sm">
                        This unserved item is {item.status}. Additional
                        fulfillment is no longer available.
                        {item.resolver && (
                            <p className="mt-2 text-muted-foreground">
                                Resolved by {item.resolver.name} on{' '}
                                {formatDate(item.resolved_at)}.
                            </p>
                        )}
                    </div>
                )}

                <div className="rounded-xl border bg-card">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">
                            Fulfillment History
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {item.fulfillments.length} additional fulfillment
                            record(s)
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Base Quantity
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Selected UOM Quantity
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Conversion
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Fulfilled By
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Inventory Reference
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {item.fulfillments.map((fulfillment) => (
                                    <tr key={fulfillment.id}>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            {formatDate(fulfillment.fulfilled_at)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">
                                            {formatQuantity(fulfillment.quantity)}{' '}
                                            {item.base_uom.code}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatQuantity(
                                                fulfillment.selected_uom_quantity,
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatQuantity(
                                                fulfillment.uom_conversion,
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {fulfillment.fulfiller.name}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {fulfillment.inventory_transaction
                                                ?.reference_number ?? '—'}
                                        </td>
                                    </tr>
                                ))}

                                {item.fulfillments.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No additional fulfillment records yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Unserved Items',
            href: '/admin/unserved-items',
        },
        {
            title: 'Details',
            href: '#',
        },
    ],
};