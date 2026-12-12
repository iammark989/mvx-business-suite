import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

type Stock = {
    item_id: number;
    item_number: string;
    description: string;
    short_description: string | null;
    category_name: string;
    warehouse_id: number;
    warehouse_code: string;
    warehouse_name: string;
    selling_uom_code: string;
    selling_uom_name: string;
    stock_quantity: string;
    reorder_level: string;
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
    stocks: {
        data: Stock[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    warehouses: Warehouse[];
    filters: {
        search: string | null;
        warehouse_id: number | string | null;
    };
};

export default function Index({
    stocks,
    warehouses,
    filters,
}: PageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [warehouseId, setWarehouseId] = useState(
        filters.warehouse_id?.toString() ?? 'all',
    );

    function applyFilters(
        nextSearch: string = search,
        nextWarehouseId: string = warehouseId,
    ) {
        router.get(
            '/admin/inventory/stocks',
            {
                search: nextSearch,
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

    function formatQuantity(quantity: string) {
        return Number(quantity).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
        });
    }

    return (
        <>
            <Head title="Inventory Stocks" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Inventory Stocks
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        View physical on-hand inventory and reorder levels across your
                        warehouses.
                    </p>
                </div>

                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">Stock List</h2>

                            <p className="text-sm text-muted-foreground">
                                {stocks.total} stock records
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setSearch(value);
                                    applyFilters(value, warehouseId);
                                }}
                                placeholder="Search item number or description..."
                                className="h-9 rounded-md border bg-background px-3 text-sm outline-none focus:border-primary sm:w-72"
                            />

                            <select
                                value={warehouseId}
                                onChange={(event) => {
                                    const value = event.target.value;

                                    setWarehouseId(value);
                                    applyFilters(search, value);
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
                                        Item Number
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Item Description
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Category
                                    </th>

                                    <th className="px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        On-hand Stock
                                    </th>

                                    <th className="px-4 py-3 text-right font-medium">
                                        Reorder Level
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
                                {stocks.data.map((stock) => {
                                    const quantity = Number(
                                        stock.stock_quantity,
                                    );

                                    const reorderLevel = Number(stock.reorder_level);

                                    const stockStatus =
                                        quantity <= 0
                                            ? 'Out of Stock'
                                            : reorderLevel > 0 && quantity <= reorderLevel
                                            ? 'Low Stock'
                                            : reorderLevel <= 0
                                                ? 'Not Configured'
                                                : 'Normal'; 
   

                                    return (
                                        <tr
                                            key={`${stock.item_id}-${stock.warehouse_id}`}
                                            className="hover:bg-muted/30"
                                        >
                                            <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                                {stock.item_number}
                                            </td>

                                            <td className="min-w-56 px-4 py-3">
                                                <div className="font-medium">
                                                    {stock.description}
                                                </div>

                                                {stock.short_description && (
                                                    <div className="mt-0.5 text-xs text-muted-foreground">
                                                        {stock.short_description}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3">
                                                {stock.category_name}
                                            </td>

                                            <td className="min-w-48 px-4 py-3">
                                                <div className="font-medium">
                                                    {stock.warehouse_name}
                                                </div>

                                                <div className="text-xs text-muted-foreground">
                                                    {stock.warehouse_code}
                                                </div>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <span
                                                    className={
                                                        quantity > 0
                                                            ? 'font-semibold text-foreground'
                                                            : 'font-medium text-muted-foreground'
                                                    }
                                                >
                                                    {formatQuantity(
                                                        stock.stock_quantity,
                                                    )}
                                                </span>

                                                <span className="ml-1 text-xs text-muted-foreground">
                                                    {stock.selling_uom_code}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right">
                                                <span className="font-medium">
                                                    {formatQuantity(stock.reorder_level)}
                                                </span>

                                                <span className="ml-1 text-xs text-muted-foreground">
                                                    {stock.selling_uom_code}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        stockStatus === 'Out of Stock'
                                                            ? 'bg-red-100 text-red-700'
                                                            : stockStatus === 'Low Stock'
                                                            ? 'bg-amber-100 text-amber-700'
                                                            : stockStatus === 'Not Configured'
                                                                ? 'bg-muted text-muted-foreground'
                                                                : 'bg-green-100 text-green-700'
                                                    }`}
                                                >
                                                    {stockStatus}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-center">
                                                <Link
                                                    href={`/admin/inventory/stocks/${stock.item_id}/${stock.warehouse_id}`}
                                                    className="text-sm font-medium text-primary hover:underline"
                                                >
                                                    View Details
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {stocks.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No inventory stock records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {stocks.current_page} of {stocks.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {stocks.links.map((link, index) => (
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
            title: 'Inventory Stocks',
            href: '/admin/inventory/stocks',
        },
    ],
};