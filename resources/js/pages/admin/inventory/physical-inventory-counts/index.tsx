import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type PhysicalInventoryCount = {
    id: number;
    count_number: string;
    status: 'DRAFT' | 'IN_PROGRESS' | 'POSTED' | 'CANCELLED';
    count_date: string;
    remarks: string | null;
    items_count: number;
    warehouse: Warehouse;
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
    physicalInventoryCounts: {
        data: PhysicalInventoryCount[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    warehouses: Warehouse[];
    filters: {
        search: string | null;
        status: string | null;
        warehouse_id: number | string | null;
    };
};

export default function Index({
    physicalInventoryCounts,
    warehouses,
    filters,
}: PageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? 'all');
    const [warehouseId, setWarehouseId] = useState(
        filters.warehouse_id?.toString() ?? 'all',
    );

    function applyFilters(
        nextSearch: string = search,
        nextStatus: string = status,
        nextWarehouseId: string = warehouseId,
    ) {
        router.get(
            '/admin/inventory/physical-inventory-counts',
            {
                search: nextSearch,
                status: nextStatus === 'all' ? '' : nextStatus,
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

    function formatDate(date: string) {
        return new Date(date).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
        });
    }

    function statusClass(documentStatus: string) {
        switch (documentStatus) {
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
            case 'POSTED':
                return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
            case 'CANCELLED':
                return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
            default:
                return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
        }
    }

    return (
        <>
            <Head title="Physical Inventory Counts" />

            <div className="space-y-6 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Physical Inventory Counts
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage warehouse stock counts and inventory
                            discrepancies.
                        </p>
                    </div>

                    <Link
                        href="/admin/inventory/physical-inventory-counts/create"
                        className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                        Create Physical Inventory Count
                    </Link>
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4">
                        <div>
                            <h2 className="font-semibold">
                                Physical Inventory Count List
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {physicalInventoryCounts.total} documents
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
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
                                placeholder="Search count number or remarks..."
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-72"
                            />

                            <select
                                value={status}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setStatus(value);
                                    applyFilters(
                                        search,
                                        value,
                                        warehouseId,
                                    );
                                }}
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                            >
                                <option value="all">All statuses</option>
                                <option value="DRAFT">Draft</option>
                                <option value="IN_PROGRESS">
                                    In Progress
                                </option>
                                <option value="POSTED">Posted</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>

                            <select
                                value={warehouseId}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setWarehouseId(value);
                                    applyFilters(
                                        search,
                                        status,
                                        value,
                                    );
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
                                        Count Number
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Count Date
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="px-4 py-3 text-center font-medium">
                                        Items
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Created By
                                    </th>

                                    <th className="px-4 py-3 text-center font-medium">
                                        Status
                                    </th>

                                    <th className="px-4 py-3 text-center font-medium">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {physicalInventoryCounts.data.map(
                                    (document) => (
                                        <tr
                                            key={document.id}
                                            className="hover:bg-muted/30"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                                {document.count_number}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3">
                                                {formatDate(
                                                    document.count_date,
                                                )}
                                            </td>

                                            <td className="min-w-48 px-4 py-3">
                                                <div className="font-medium">
                                                    {document.warehouse.name}
                                                </div>

                                                <div className="text-xs text-muted-foreground">
                                                    {document.warehouse.code}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3 text-center">
                                                {document.items_count}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3">
                                                {document.creator?.name ?? '-'}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(document.status)}`}
                                                >
                                                    {document.status.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <Link
                                                    href={`/admin/inventory/physical-inventory-counts/${document.id}`}
                                                    className="text-sm font-medium text-primary hover:underline"
                                                >
                                                    View Details
                                                </Link>
                                            </td>
                                        </tr>
                                    ),
                                )}

                                {physicalInventoryCounts.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No physical inventory count
                                            documents found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {physicalInventoryCounts.current_page} of{' '}
                            {physicalInventoryCounts.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {physicalInventoryCounts.links.map(
                                (link, index) => (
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
                                ),
                            )}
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
            title: 'Physical Inventory Counts',
            href: '/admin/inventory/physical-inventory-counts',
        },
    ],
};