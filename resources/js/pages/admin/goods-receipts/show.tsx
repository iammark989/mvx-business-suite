import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useConfirmation } from '@/contexts/ConfirmationContext';
import { useState } from 'react';

type PageProps = {
    auth: {
        permissions: string[];
    };
};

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

    const { auth } = usePage<PageProps>().props;

    const { confirm } = useConfirmation();

    const [returnModalOpen, setReturnModalOpen] = useState(false);

    const can = (permission: string) =>
        auth.permissions.includes(permission);

    const total = goodsReceipt.items.reduce(
        (sum, item) =>
            sum + Number(item.quantity_received) * Number(item.unit_cost),
        0,
    );

    const statusLabel = goodsReceipt.status.replaceAll('_', ' ');

    const { data, setData, post, processing, transform, reset } = useForm({
        return_reason: '',
    });

    const handleSubmit = async () => {
        const confirmed = await confirm({
            title: 'Submit Goods Receipt',
            message: `Submit Goods Receipt ${goodsReceipt.gr_number} for Accounting verification?`,
            confirmLabel:
                goodsReceipt.status === 'returned'
                    ? 'Resubmit for Verification'
                    : 'Submit for Verification',
            variant: 'default',
        });

        if (!confirmed) return;

        post(`/admin/goods-receipts/${goodsReceipt.id}/submit`);
    };

    const handlePost = async () => {
        const confirmed = await confirm({
            title: 'Verify & Post Goods Receipt',
            message:
                `Verify and post Goods Receipt ${goodsReceipt.gr_number}?\n\n` +
                'This will update inventory and the Purchase Order received quantities. This action cannot be undone.',
            confirmLabel: 'Verify & Post',
            variant: 'warning',
        });

        if (!confirmed) return;

        post(`/admin/goods-receipts/${goodsReceipt.id}/post`);
    };

    const handleReturn = () => {
        setData('return_reason', '');
        setReturnModalOpen(true);
    };

    const submitReturn = () => {
        const trimmedReason = data.return_reason.trim();

        if (!trimmedReason) return;

        transform(() => ({
            return_reason: trimmedReason,
        }));

        post(`/admin/goods-receipts/${goodsReceipt.id}/return`, {
            onSuccess: () => {
                setReturnModalOpen(false);
                reset();
            },
        });
    };

    const handleCancel = async () => {
        const confirmed = await confirm({
            title: 'Cancel Goods Receipt',
            message:
                `Are you sure you want to cancel Goods Receipt ${goodsReceipt.gr_number}?\n\n` +
                'This will release the reserved quantity for this draft receipt. No inventory or Purchase Order received quantities will be changed.',
            confirmLabel: 'Cancel Goods Receipt',
            variant: 'destructive',
        });

        if (!confirmed) return;

        post(`/admin/goods-receipts/${goodsReceipt.id}/cancel`);
    };

    return (
        <>
        <Head title="Goods Receipt Details"/>

        { returnModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="return-modal-title"
                    className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
                >
                    <h2
                        id="return-modal-title"
                        className="text-lg font-semibold text-gray-900"
                    >
                        Return Goods Receipt for Correction
                    </h2>

                    <p className="mt-2 text-sm text-gray-600">
                        Goods Receipt: {goodsReceipt.gr_number}
                    </p>

                    <div className="mt-5">
                        <label
                            htmlFor="return-reason"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Reason for Return <span className="text-red-600">*</span>
                        </label>

                        <textarea
                            id="return-reason"
                            value={data.return_reason}
                            onChange={(event) =>
                                setData('return_reason', event.target.value)
                            }
                            rows={4}
                            placeholder="Explain the discrepancy or correction required..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            disabled={processing}
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Please provide a clear explanation so the Warehouseman knows what needs to be corrected.
                        </p>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setReturnModalOpen(false);
                                reset();
                            }}
                            disabled={processing}
                            className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={submitReturn}
                            disabled={processing || !data.return_reason.trim()}
                            className="cursor-pointer rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Processing...' : 'Return for Correction'}
                        </button>
                    </div>
                </div>
            </div>
        )}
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

                    {['draft', 'returned'].includes(goodsReceipt.status) &&
                    can('goods-receipts.update') && (
                        <Link
                            href={`/admin/goods-receipts/${goodsReceipt.id}/edit`}
                            className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Edit Goods Receipt
                        </Link>
                    )}
                    <Link
                        href="/admin/goods-receipts"
                        className="rounded-md border px-4 py-2 text-sm"
                    >
                        Back
                    </Link>

                    {goodsReceipt.status === 'draft' && (
                        <>
                            {can('goods-receipts.submit') && (
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={processing}
                                    className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? 'Processing...' : 'Submit for Verification'}
                                </button>
                            )}

                            {can('goods-receipts.cancel') && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={processing}
                                    className="cursor-pointer rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? 'Processing...' : 'Cancel Goods Receipt'}
                                </button>
                            )}
                        </>
                    )}

                    {goodsReceipt.status === 'returned' &&
                    can('goods-receipts.submit') && (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={processing}
                            className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Processing...' : 'Resubmit for Verification'}
                        </button>
                    )}

                    {goodsReceipt.status === 'pending_verification' && (
                        <>
                            {can('goods-receipts.return') && (
                                <button
                                    type="button"
                                    onClick={handleReturn}
                                    disabled={processing}
                                    className="cursor-pointer rounded-md border border-orange-300 px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Return for Correction
                                </button>
                            )}

                            {can('goods-receipts.verify') &&
                                can('goods-receipts.post') && (
                                    <button
                                        type="button"
                                        onClick={handlePost}
                                        disabled={processing}
                                        className="cursor-pointer rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {processing ? 'Processing...' : 'Verify & Post'}
                                    </button>
                                )}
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
                        <p className="font-medium">{goodsReceipt.creator?.name ?? '—'}</p>
                    </div>

                    {goodsReceipt.submitted_at && (
                    <>
                        <div>
                            <p className="text-sm text-gray-500">Submitted By</p>
                            <p className="font-medium">
                                {goodsReceipt.submitter?.name ?? '—'}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Submitted At</p>
                            <p className="font-medium">
                                {goodsReceipt.submitted_at}
                            </p>
                        </div>
                    </>
                )}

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

            {goodsReceipt.return_history.length > 0 && (
                <div className="rounded-lg border border-orange-200 p-5">
                    <h2 className="mb-4 font-semibold text-orange-700">
                        Return History
                    </h2>

                    <div className="space-y-4">
                        {goodsReceipt.return_history.map((entry) => (
                            <div
                                key={entry.id}
                                className="rounded-md bg-orange-50 p-4"
                            >
                                <div className="flex flex-wrap justify-between gap-2">
                                    <p className="text-sm font-medium">
                                        Returned by: {entry.returner?.name ?? '—'}
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        {entry.returned_at}
                                    </p>
                                </div>

                                <div className="mt-2">
                                    <p className="text-xs font-medium text-gray-500">
                                        Reason for Return
                                    </p>

                                    <p className="mt-1 text-sm">
                                        {entry.return_reason}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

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