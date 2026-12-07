import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { router } from '@inertiajs/react';


type Supplier = {
    id: number;
    name: string;
};

type Warehouse = {
    id: number;
    name: string;
};

type Creator = {
    id: number;
    name: string;
};

type Uom = {
    id: number;
    code: string;
    name: string;
} | null;

type PurchaseOrderItem = {
    id: number;
    item_id: number;
    item_number: string;
    description: string;
    uom: Uom;
    quantity: string | number;
    uom_conversion: string | number;
    unit_cost: string | number;
    line_total: number;
};

type PurchaseOrder = {
    id: number;
    po_number: string;
    status: string;
    supplier: Supplier | null;
    warehouse: Warehouse | null;
    creator: Creator | null;
    order_date: string | null;
    expected_date: string | null;
    notes: string | null;
    created_at: string | null;
    items: PurchaseOrderItem[];
    total_amount: number;
};

type Notification = {
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
} | null;

type PageProps = {
    purchaseOrder: PurchaseOrder;
    canEdit: boolean;
    notification: Notification;
    canSubmit: boolean;
    canCancel: boolean;
};

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        draft: 'bg-gray-100 text-gray-700',
        ordered: 'bg-blue-100 text-blue-700',
        partially_received: 'bg-amber-100 text-amber-700',
        received: 'bg-green-100 text-green-700',
        cancelled: 'bg-red-100 text-red-700',
    };

    const labels: Record<string, string> = {
        draft: 'Draft',
        ordered: 'Ordered',
        partially_received: 'Partially Received',
        received: 'Received',
        cancelled: 'Cancelled',
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[status] ?? 'bg-gray-100 text-gray-700'
            }`}
        >
            {labels[status] ?? status}
        </span>
    );
}

function renderNotification(notification: Notification) {
    if (!notification) {
        return null;
    }

    const styles: Record<string, string> = {
        success: 'border-green-200 bg-green-50 text-green-700',
        error: 'border-red-200 bg-red-50 text-red-700',
        warning: 'border-amber-200 bg-amber-50 text-amber-700',
        info: 'border-blue-200 bg-blue-50 text-blue-700',
    };

    return (
        <div
            className={`rounded-md border px-4 py-3 text-sm ${
                styles[notification.type] ??
                'border-blue-200 bg-blue-50 text-blue-700'
            }`}
        >
            {notification.message}
        </div>
    );
}

function formatNumber(value: string | number) {
    return Number(value).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 4,
    });
}

function formatDate(value: string | null) {
    if (!value) {
        return '—';
    }

    return value.slice(0, 10);
}

export default function Show() {
    const { purchaseOrder, canEdit, notification,canSubmit,canCancel } =
        usePage<PageProps>().props;

    return (
        <>
            <Head title={`Purchase Order ${purchaseOrder.po_number}`} />

            <div className="space-y-6 p-4">
                {/* Page heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight">
                                {purchaseOrder.po_number}
                            </h1>

                            <StatusBadge status={purchaseOrder.status} />
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Purchase order details and item information.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/admin/purchase-orders"
                            className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Back to Purchase Orders
                        </Link>

                        {canEdit && (
                            <Link
                                href={`/admin/purchase-orders/${purchaseOrder.id}/edit`}
                                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                            >
                                Edit Purchase Order
                            </Link>
                        )}

                        {canSubmit && (
                            <button
                                type="button"
                                
                                className="cursor-pointer inline-flex h-9 items-center justify-center gap-2 rounded-md bg-sky-600 px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                                onClick={() => {
                                    if (window.confirm('Confirm and order this purchase order?')) {
                                        router.post(
                                            `/admin/purchase-orders/${purchaseOrder.id}/submit`
                                        );
                                    }
                                }}
                            >
                                <CheckCircle2 className="size-4" />Confirm / Order
                            </button>
                        )}

                        {canCancel && (
                            <button
                                type="button"
                                className="cursor-pointer inline-flex h-9 items-center justify-center gap-2 rounded-md border border-destructive/40 bg-background px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                                onClick={() => {
                                    if (window.confirm('Are you sure you want to cancel this purchase order?')) {
                                        router.post(
                                            `/admin/purchase-orders/${purchaseOrder.id}/cancel`
                                        );
                                    }
                                }}
                            >
                                <XCircle className="size-4" />Cancel PO
                            </button>
                        )}

                    </div>
                </div>

                {/* Notification */}
                {renderNotification(notification)}

                {/* Purchase Order Information */}
                <div className="rounded-xl border bg-card">
                    <div className="border-b p-4">
                        <h2 className="font-semibold">
                            Purchase Order Information
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            General information about this purchase order.
                        </p>
                    </div>

                    <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                PO Number
                            </p>
                            <p className="mt-1 font-medium">
                                {purchaseOrder.po_number}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Supplier
                            </p>
                            <p className="mt-1 font-medium">
                                {purchaseOrder.supplier?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Warehouse
                            </p>
                            <p className="mt-1 font-medium">
                                {purchaseOrder.warehouse?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Order Date
                            </p>
                            <p className="mt-1 font-medium">
                                {formatDate(purchaseOrder.order_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Expected Date
                            </p>
                            <p className="mt-1 font-medium">
                                {formatDate(purchaseOrder.expected_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Created By
                            </p>
                            <p className="mt-1 font-medium">
                                {purchaseOrder.creator?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Created At
                            </p>
                            <p className="mt-1 font-medium">
                                {purchaseOrder.created_at ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">
                                Status
                            </p>
                            <div className="mt-1">
                                <StatusBadge status={purchaseOrder.status} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Purchase Order Items */}
                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-2 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">
                                Purchase Order Items
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {purchaseOrder.items.length} items
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Item Number
                                    </th>

                                    <th className="min-w-[220px] px-4 py-3 font-medium">
                                        Description
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        UOM
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Quantity
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Unit Cost
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Line Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {purchaseOrder.items.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                                            {item.item_number}
                                        </td>

                                        <td className="px-4 py-3">
                                            {item.description}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {item.uom?.code ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatNumber(item.quantity)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatNumber(item.unit_cost)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">
                                            {formatNumber(item.line_total)}
                                        </td>
                                    </tr>
                                ))}

                                {purchaseOrder.items.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No items found for this purchase
                                            order.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Total */}
                    <div className="flex justify-end border-t p-4">
                        <div className="w-full max-w-xs space-y-2">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-muted-foreground">
                                    Total Amount
                                </span>

                                <span className="text-lg font-semibold tabular-nums">
                                    {formatNumber(
                                        purchaseOrder.total_amount,
                                    )}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                {purchaseOrder.notes && (
                    <div className="rounded-xl border bg-card">
                        <div className="border-b p-4">
                            <h2 className="font-semibold">Notes</h2>
                        </div>

                        <div className="whitespace-pre-wrap p-4 text-sm text-muted-foreground">
                            {purchaseOrder.notes}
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
            title: 'Purchase Orders',
            href: '/admin/purchase-orders',
        },
        {
            title: 'View Purchase Order',
            href: '#',
        },
    ],
};