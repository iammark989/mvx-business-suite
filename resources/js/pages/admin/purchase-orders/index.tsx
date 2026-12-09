import { Head, Link, usePage } from '@inertiajs/react';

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

type PurchaseOrder = {
    id: number;
    po_number: string;
    order_date: string;
    expected_date: string | null;
    status: string;
    supplier: Supplier;
    warehouse: Warehouse;
    creator: Creator | null;
    items_count: number;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedPurchaseOrders = {
    data: PurchaseOrder[];
    current_page: number;
    last_page: number;
    links: PaginationLink[];
    total: number;
};

type Notification = {
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
} | null;

type PageProps = {
    purchaseOrders: PaginatedPurchaseOrders;
    notification: Notification;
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

export default function Index() {
    const { purchaseOrders, notification } =
        usePage<PageProps>().props;

    return (
        <>
            <Head title="Purchase Orders" />

            <div className="space-y-6 p-4">
                {/* Page heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Purchase Orders
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage and monitor purchase orders.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/admin/purchase-orders/create"
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            + Create Purchase Order
                        </Link>
                    </div>
                </div>

                {/* Notification */}
                {renderNotification(notification)}

                {/* Purchase Order List */}
                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">
                                Purchase Order List
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {purchaseOrders.total} purchase orders
                            </p>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        PO Number
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Supplier
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Order Date
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 text-center font-medium">
                                        Items
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Status
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Created By
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {purchaseOrders.data.map((po) => (
                                    <tr
                                        key={po.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                            {po.po_number}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {po.supplier?.name ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {po.warehouse?.name ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {po.order_date?.slice(0, 10) ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-center text-muted-foreground">
                                            {po.items_count}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            <StatusBadge status={po.status} />
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {po.creator?.name ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <Link
                                                    href={`/admin/purchase-orders/${po.id}`}
                                                    className="font-medium text-primary hover:underline"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {purchaseOrders.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No purchase orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {purchaseOrders.current_page} of{' '}
                            {purchaseOrders.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {purchaseOrders.links.map((link, index) => (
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
                                                value === '&laquo;'
                                                    ? '«'
                                                    : '»',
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

Index.layout = {
    breadcrumbs: [
        {
            title: 'Purchase Orders',
            href: '/admin/purchase-orders',
        },
    ],
};