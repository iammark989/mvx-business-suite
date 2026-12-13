
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type PurchaseOrder = {
    id: number;
    po_number: string;
};

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type Creator = {
    id: number;
    name: string;
};

type GoodsReceipt = {
    id: number;
    gr_number: string;
    receipt_date: string;
    status: string;
    purchase_order: PurchaseOrder;
    warehouse: Warehouse;
    creator: Creator | null;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedGoodsReceipts = {
    data: GoodsReceipt[];
    current_page: number;
    last_page: number;
    links: PaginationLink[];
    total: number;
};

type PageProps = {
    goodsReceipts: PaginatedGoodsReceipts;
    filters: {
        search: string | null;
        status: string | null;
    };
};

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        draft: 'bg-gray-100 text-gray-700',
        pending_verification: 'bg-amber-100 text-amber-700',
        returned: 'bg-red-100 text-red-700',
        posted: 'bg-green-100 text-green-700',
        cancelled: 'bg-gray-100 text-gray-500',
    };

    const labels: Record<string, string> = {
        draft: 'Draft',
        pending_verification: 'Pending Verification',
        returned: 'Returned',
        posted: 'Posted',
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

export default function Index() {
    const { goodsReceipts, filters } = usePage<PageProps>().props;

    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            '/admin/goods-receipts',
            {
                search: search || undefined,
                status: status || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    }

    return (
        <>
            <Head title="Goods Receipts" />

            <div className="space-y-6 p-4">
                {/* Page heading */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Goods Receipts
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage and monitor goods received from purchase orders.
                        </p>
                    </div>

                    <Link
                        href="/admin/goods-receipts/create"
                        className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        + Create Goods Receipt
                    </Link>
                </div>

                {/* Goods Receipt List */}
                <div className="rounded-xl border bg-card">
                    <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold">
                                Goods Receipt List
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {goodsReceipts.total} goods receipts
                            </p>
                        </div>

                        {/* Search and filters */}
                        <form
                            onSubmit={handleSearch}
                            className="flex flex-col gap-3 sm:flex-row sm:items-end"
                        >
                            <div className="flex-1">
                                <label
                                    htmlFor="search"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Search
                                </label>

                                <input
                                    id="search"
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="GR number or PO number"
                                    className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>

                            <div className="w-full sm:w-48">
                                <label
                                    htmlFor="status"
                                    className="mb-1 block text-sm font-medium"
                                >
                                    Status
                                </label>

                                <select
                                    id="status"
                                    value={status}
                                    onChange={(event) =>
                                        setStatus(event.target.value)
                                    }
                                    className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="">All statuses</option>
                                    <option value="draft">Draft</option>
                                    <option value="pending_verification">
                                        Pending Verification
                                    </option>
                                    <option value="returned">Returned</option>
                                    <option value="posted">Posted</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                                >
                                    Search
                                </button>

                                <Link
                                    href="/admin/goods-receipts"
                                    className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                                >
                                    Reset
                                </Link>
                            </div>
                        </form>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        GR Number
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Purchase Order
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Warehouse
                                    </th>

                                    <th className="whitespace-nowrap px-4 py-3 font-medium">
                                        Receipt Date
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
                                {goodsReceipts.data.map((receipt) => (
                                    <tr
                                        key={receipt.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="whitespace-nowrap px-4 py-3 font-semibold">
                                            {receipt.gr_number}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {receipt.purchase_order?.po_number ??
                                                '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {receipt.warehouse?.name ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {receipt.receipt_date?.slice(0, 10) ??
                                                '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3">
                                            <StatusBadge
                                                status={receipt.status}
                                            />
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                                            {receipt.creator?.name ?? '—'}
                                        </td>

                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <Link
                                                    href={`/admin/goods-receipts/${receipt.id}`}
                                                    className="font-medium text-primary hover:underline"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {goodsReceipts.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-muted-foreground"
                                        >
                                            No goods receipts found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {goodsReceipts.current_page} of{' '}
                            {goodsReceipts.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {goodsReceipts.links.map((link, index) => (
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
            title: 'Goods Receipts',
            href: '/admin/goods-receipts',
        },
    ],
};
