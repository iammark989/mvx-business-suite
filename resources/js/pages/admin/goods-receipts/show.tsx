import { Head, Link, useForm } from '@inertiajs/react';

type GoodsReceiptItem = {
    id: number;
    item_number: string;
    description: string;
    uom: {
        name: string;
    };
    quantity_received: string | number;
    uom_conversion: string | number;
    stock_quantity: string | number;
    unit_cost: string | number;
};

type UserReference = {
    id: number;
    name: string;
};

type ReturnHistory = {
    id: number;
    return_reason: string;
    returned_at: string;
    returner: UserReference;
};

type GoodsReceipt = {
    id: number;
    gr_number: string;
    receipt_date: string;
    status: string;
    notes: string | null;

    submitted_by: number | null;
    submitted_at: string | null;
    posted_by: number | null;
    posted_at: string | null;

    purchase_order: {
        id: number;
        po_number: string;
        supplier: {
            name: string;
        };
    };

    warehouse: {
        code: string;
        name: string;
    };

    creator: UserReference | null;
    submitter: UserReference | null;
    poster: UserReference | null;

    return_history: ReturnHistory[];
    items: GoodsReceiptItem[];
};

type Props = {
    goodsReceipt: GoodsReceipt;
};

export default function Show({ goodsReceipt }: Props) {
    const total = goodsReceipt.items.reduce(
        (sum, item) =>
            sum + Number(item.quantity_received) * Number(item.unit_cost),
        0,
    );

    const statusLabel = goodsReceipt.status.replaceAll('_', ' ');

    const { post, processing } = useForm({});

    const handlePost = () => {
        const confirmed = window.confirm(
            `Are you sure you want to post Goods Receipt ${goodsReceipt.gr_number}?\n\n` +
                'This will update inventory and the received quantities of the Purchase Order. This action cannot be undone.',
        );

        if (!confirmed) {
            return;
        }

        post(
            `/admin/goods-receipts/${goodsReceipt.id}/post`,
        );
    };

    const handleCancel = () => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel Goods Receipt ${goodsReceipt.gr_number}?\n\n` +
                'This will release the reserved quantity for this draft receipt. No inventory or Purchase Order received quantities will be changed.',
        );

        if (!confirmed) {
            return;
        }

        post(
            `/admin/goods-receipts/${goodsReceipt.id}/cancel`,
        );
    };

    return (
        <>
        <Head title="Goods Receipt Details"/>
        <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Goods Receipt
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {goodsReceipt.gr_number}
                    </p>
                </div>

                <div className="flex gap-2">
                    <Link
                        href="/admin/goods-receipts"
                        className="rounded-md border px-4 py-2 text-sm"
                    >
                        Back
                    </Link>

                    {goodsReceipt.status === 'draft' && (
                        <>
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={processing}
                                className="cursor-pointer rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Processing...' : 'Cancel Goods Receipt'}
                            </button>

                            <button
                                type="button"
                                onClick={handlePost}
                                disabled={processing}
                                className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Processing...' : 'Post Goods Receipt'}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="rounded-lg border p-5">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Receipt Information</h2>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize">
                        {statusLabel}
                    </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-sm text-gray-500">Goods Receipt No.</p>
                        <p className="font-medium">{goodsReceipt.gr_number}</p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Purchase Order</p>
                        <p className="font-medium">
                            {goodsReceipt.purchase_order.po_number}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Supplier</p>
                        <p className="font-medium">
                            {goodsReceipt.purchase_order.supplier.name}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Warehouse</p>
                        <p className="font-medium">
                            {goodsReceipt.warehouse.code} - {goodsReceipt.warehouse.name}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Receipt Date</p>
                        <p className="font-medium">{goodsReceipt.receipt_date}</p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">Created By</p>
                        <p className="font-medium">{goodsReceipt.creator.name}</p>
                    </div>

                    {goodsReceipt.posted_at && (
                        <>
                            <div>
                                <p className="text-sm text-gray-500">Posted By</p>
                                <p className="font-medium">
                                    {goodsReceipt.poster?.name ?? '-'}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Posted At</p>
                                <p className="font-medium">{goodsReceipt.posted_at}</p>
                            </div>
                        </>
                    )}
                </div>

                {goodsReceipt.notes && (
                    <div className="mt-5 border-t pt-4">
                        <p className="text-sm text-gray-500">Notes</p>
                        <p className="mt-1">{goodsReceipt.notes}</p>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-lg border">
                <div className="border-b p-5">
                    <h2 className="font-semibold">Received Items</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-left">
                            <tr>
                                <th className="px-4 py-3">Item</th>
                                <th className="px-4 py-3">UOM</th>
                                <th className="px-4 py-3 text-right">Received Qty</th>
                                <th className="px-4 py-3 text-right">Conversion</th>
                                <th className="px-4 py-3 text-right">Stock Qty</th>
                                <th className="px-4 py-3 text-right">Unit Cost</th>
                                <th className="px-4 py-3 text-right">Line Total</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {goodsReceipt.items.map((item) => {
                                const lineTotal =
                                    Number(item.quantity_received) *
                                    Number(item.unit_cost);

                                return (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3">
                                            <div className="font-medium">
                                                {item.item_number}
                                            </div>
                                            <div className="text-gray-500">
                                                {item.description}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.uom.name}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {Number(item.quantity_received).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {Number(item.uom_conversion).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {Number(item.stock_quantity).toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {Number(item.unit_cost).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-medium">
                                            {lineTotal.toLocaleString(undefined, {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="flex justify-end border-t p-5">
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Receipt Total</p>
                        <p className="text-xl font-semibold">
                            {total.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </p>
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
            title: 'Goods Receipts',
            href: '/admin/goods-receipts',
        },
        {
            title: 'Goods Receipt Details',
            href: '/admin/goods-receipts/show',
        },
    ],
};