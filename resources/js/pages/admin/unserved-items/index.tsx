import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

type UnservedItem = {
    id: number;
    requested_quantity: string;
    served_quantity: string;
    unserved_quantity: string;
    reason_code: string;
    status: 'open' | 'resolved' | 'cancelled';
    notes: string | null;
    created_at: string;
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
};

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PageProps = {
    unservedItems: {
        data: UnservedItem[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    warehouses: Warehouse[];
    filters: {
        search: string;
        status: string;
        warehouse_id: number | null;
    };
    canFulfill: boolean;
};

export default function Index({
    unservedItems,
    warehouses,
    filters,
}: PageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'open');
    const [warehouseId, setWarehouseId] = useState(
        filters.warehouse_id ? String(filters.warehouse_id) : 'all',
    );

    function applyFilters(
        nextSearch: string = search,
        nextStatus: string = status,
        nextWarehouseId: string = warehouseId,
    ) {
        router.get(
            '/admin/unserved-items',
            {
                search: nextSearch,
                status: nextStatus,
                warehouse_id:
                    nextWarehouseId === 'all' ? '' : nextWarehouseId,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function renderStatus(item: UnservedItem) {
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
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${styles[item.status]}`}
            >
                {labels[item.status]}
            </span>
        );
    }

    function formatQuantity(quantity: string) {
        return Number(quantity).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    function formatDate(date: string) {
        if (!date) {
            return '—';
        }

        return new Date(date).toLocaleDateString();
    }

    return (
        <>
            <Head title="Unserved Items" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Unserved Items
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Monitor outstanding sale quantities and additional
                        fulfillment activities.
                    </p>
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4">
                        <div>
                            <h2 className="font-semibold">Unserved Item List</h2>
                            <p className="text-sm text-muted-foreground">
                                {unservedItems.total} records found
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 lg:flex-row">
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setSearch(value);
                                    applyFilters(
                                        value,
                                        status,
                                        warehouseId,
                                    );
                                }}
                                placeholder="Search sale number or item..."
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary lg:w-80"
                            />

                            <select
                                value={status}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setStatus(value);
                                    applyFilters(search, value, warehouseId);
                                }}
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                            >
                                <option value="open">Open</option>
                                <option value="resolved">Resolved</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="all">All statuses</option>
                            </select>

                            <select
                                value={warehouseId}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    setWarehouseId(value);
                                    applyFilters(search, status, value);
                                }}
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                            >
                                <option value="all">All warehouses</option>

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
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Sale
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Item
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Requested
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Served
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Outstanding
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Reason
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Created
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {unservedItems.data.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <Link
                                                href={`/admin/sales/${item.sale.id}`}
                                                className="font-semibold text-primary hover:underline"
                                            >
                                                {item.sale.sales_number}
                                            </Link>

                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                {formatDate(item.sale.sales_date)}
                                            </div>
                                        </td>

                                        <td className="min-w-56 px-4 py-3">
                                            <div className="font-medium">
                                                {item.item.item_number}
                                            </div>

                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                {item.item.description}
                                            </div>
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            <div className="font-medium">
                                                {item.warehouse.code}
                                            </div>

                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                {item.warehouse.name}
                                            </div>
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatQuantity(item.requested_quantity)}
                                            <span className="ml-1 text-xs text-muted-foreground">
                                                {item.base_uom.code}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                                            {formatQuantity(item.served_quantity)}
                                            <span className="ml-1 text-xs text-muted-foreground">
                                                {item.base_uom.code}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums">
                                            {formatQuantity(item.unserved_quantity)}
                                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                                                {item.base_uom.code}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {item.reason_code
                                                .replaceAll('_', ' ')
                                                .replace(/\b\w/g, (char) =>
                                                    char.toUpperCase(),
                                                )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {renderStatus(item)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {formatDate(item.created_at)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <Link
                                                href={`/admin/unserved-items/${item.id}`}
                                                className="font-medium text-primary hover:underline"
                                            >
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))}

                                {unservedItems.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No unserved items found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {unservedItems.current_page} of{' '}
                            {unservedItems.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {unservedItems.links.map((link, index) => (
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
            title: 'Unserved Items',
            href: '/admin/unserved-items',
        },
    ],
};