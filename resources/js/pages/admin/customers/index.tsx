import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

type Customer = {
    id: number;
    customer_code: string;
    name: string;
    contact_person: string | null;
    phone: string | null;
    email: string | null;
    tax_number: string | null;
    price_type: {
        id: number;
        code: string;
        name: string;
    };
    payment_term: {
        id: number;
        code: string;
        name: string;
        days: number;
    };
    credit_enabled: boolean;
    credit_limit: string;
    latitude: string | null;
    longitude: string | null;
    is_active: boolean;
    created_at: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PageProps = {
    customers: {
        data: Customer[];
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

export default function Index({ customers, filters }: PageProps) {
    const { auth } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);

    const canCreate = auth.permissions.includes('customers.create');
    const canUpdate = auth.permissions.includes('customers.update');
    const canManageStatus = auth.permissions.includes('customers.manage-status');

    function applyFilters(
        nextSearch: string = search,
        nextStatus: string = status,
    ) {
        router.get(
            '/admin/customers',
            {
                search: nextSearch,
                status: nextStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    function toggleStatus(customer: Customer) {
        const action = customer.is_active ? 'deactivate' : 'activate';

        if (
            !window.confirm(
                `Are you sure you want to ${action} customer ${customer.customer_code} - ${customer.name}?`,
            )
        ) {
            return;
        }

        router.patch(
            `/admin/customers/${customer.id}/status`,
            {
                is_active: !customer.is_active,
            },
            {
                preserveScroll: true,
            },
        );
    }

    function renderStatus(customer: Customer) {
        return (
            <span
                className={
                    customer.is_active
                        ? 'rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700'
                        : 'rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700'
                }
            >
                {customer.is_active ? 'Active' : 'Inactive'}
            </span>
        );
    }

    function renderCreditStatus(customer: Customer) {
        return (
            <span
                className={
                    customer.credit_enabled
                        ? 'rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700'
                        : 'rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600'
                }
            >
                {customer.credit_enabled ? 'Enabled' : 'Disabled'}
            </span>
        );
    }

    function renderActions(customer: Customer) {
        return (
            <div className="flex items-center justify-end gap-3">

                <Link
                    href={`/admin/customers/${customer.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                >
                    View
                </Link>
                {canUpdate && (
                    <Link
                        href={`/admin/customers/${customer.id}/edit`}
                        className="font-medium text-primary hover:underline"
                    >
                        Edit
                    </Link>
                )}

                {canManageStatus && (
                    <button
                        type="button"
                        onClick={() => toggleStatus(customer)}
                        className={
                            customer.is_active
                                  ? 'cursor-pointer font-medium text-red-600 hover:underline'
                                  : 'cursor-pointer font-medium text-green-600 hover:underline'
                                   }
                    >
                        {customer.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                )}

                {!canUpdate && !canManageStatus && (
                    <span className="text-xs text-muted-foreground">
                        View only
                    </span>
                )}
            </div>
        );
    }

    return (
        <>
            <Head title="Customers" />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Customers
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage customer information, pricing, and credit settings.
                        </p>
                    </div>

                    {canCreate && (
                        <Link
                            href="/admin/customers/create"
                            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            + Create Customer
                        </Link>
                    )}
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">Customer List</h2>
                            <p className="text-sm text-muted-foreground">
                                {customers.total} customers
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
                                placeholder="Search code, name, contact..."
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-64"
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
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Customer Code</th>
                                    <th className="px-4 py-3 font-medium">Customer Name</th>
                                    <th className="px-4 py-3 font-medium">Contact Person</th>
                                    <th className="px-4 py-3 font-medium">Phone</th>
                                    <th className="px-4 py-3 font-medium">Price Type</th>
                                    <th className="px-4 py-3 font-medium">Payment Terms</th>
                                    <th className="px-4 py-3 font-medium">Credit Limit</th>
                                    <th className="px-4 py-3 font-medium">Credit Status</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {customers.data.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                            {customer.customer_code}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 font-medium">
                                            {customer.name}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {customer.contact_person || '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {customer.phone || '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {customer.price_type?.name || '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {customer.payment_term?.name || '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                                            {customer.credit_enabled
                                                ? Number(customer.credit_limit).toLocaleString(undefined, {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })
                                                : '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {renderCreditStatus(customer)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            {renderStatus(customer)}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            {renderActions(customer)}
                                        </td>
                                    </tr>
                                ))}

                                {customers.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No customers found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {customers.current_page} of {customers.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {customers.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url ?? '#'}
                                    preserveScroll
                                    aria-current={link.active ? 'page' : undefined}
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
                                        {link.label.replace(/&laquo;|&raquo;/g, (value) =>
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

Index.layout = {
    breadcrumbs: [
        {
            title: 'Customers',
            href: '/admin/customers',
        },
    ],
};