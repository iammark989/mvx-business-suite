import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

type Sale = {
    id: number;
    sales_number: string;
    sales_date: string;
    status: 'draft' | 'confirmed' | 'cancelled';
    subtotal: string;
    discount_amount: string;
    tax_amount: string;
    grand_total: string;
    items_count: number;
    customer: {
        id: number;
        customer_code: string;
        name: string;
    } | null;
    warehouse: {
        id: number;
        name: string;
    } | null;
    creator: {
        id: number;
        name: string;
    } | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PageProps = {
    sales: {
        data: Sale[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string;
        status: string;
    };
    auth: {
        permissions: string[];
    };
};

export default function Index({ sales, filters }: PageProps) {
    const { auth } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status || 'all');

    const canCreate = auth.permissions.includes('sales-orders.create');

    function applyFilters(
        nextSearch: string = search,
        nextStatus: string = status,
    ) {
        router.get(
            '/admin/sales',
            {
                search: nextSearch,
                status: nextStatus === 'all' ? '' : nextStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function formatCurrency(amount: string | number) {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        }).format(Number(amount));
    }

    function formatDate(date: string) {
        const dateOnly = date.substring(0, 10);

        const [year, month, day] = dateOnly.split('-').map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
            'en-PH',
            {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
            },
        );
    }

    function statusClass(value: Sale['status']) {
        switch (value) {
            case 'confirmed':
                return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';

            case 'cancelled':
                return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

            default:
                return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
        }
    }

    return (
        <>
            <Head title="Sales Orders" />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Sales Orders
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage customer sales orders and transactions.
                        </p>
                    </div>

                    {canCreate && (
                        <Link
                            href="/admin/sales/create"
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            + Create Sales Order
                        </Link>
                    )}
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">Sales Order List</h2>

                            <p className="text-sm text-muted-foreground">
                                {sales.total} sales orders
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setSearch(value);
                                    applyFilters(value, status);
                                }}
                                placeholder="Search sales number or customer..."
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-72"
                            />

                            <select
                                value={status}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setStatus(value);
                                    applyFilters(search, value);
                                }}
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                            >
                                <option value="all">All statuses</option>
                                <option value="draft">Draft</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Sales Number
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Sales Date
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Customer
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="px-4 py-3 text-center font-medium">
                                        Items
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Grand Total
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {sales.data.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                            {sale.sales_number}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {formatDate(sale.sales_date)}
                                        </td>

                                        <td className="min-w-48 px-4 py-3">
                                            <div className="font-medium">
                                                {sale.customer?.name ?? '—'}
                                            </div>

                                            {sale.customer && (
                                                <div className="text-xs text-muted-foreground">
                                                    {sale.customer.customer_code}
                                                </div>
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {sale.warehouse?.name ?? '—'}
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            {sale.items_count}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">
                                            {formatCurrency(sale.grand_total)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass(sale.status)}`}
                                            >
                                                {sale.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                                {sales.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No sales orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {sales.current_page} of {sales.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {sales.links.map((link, index) => (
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
            title: 'Sales Orders',
            href: '/admin/sales',
        },
    ],
};