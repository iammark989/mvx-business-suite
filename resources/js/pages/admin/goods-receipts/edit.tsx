import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';

interface GoodsReceiptProps {
    id: number;
    gr_number: string;
    status: 'draft' | 'returned';
    receipt_date: string;
    notes: string | null;
    purchase_order: {
        id: number;
        po_number: string;
        supplier: {
            name: string;
        } | null;
    };
    warehouse: {
        code: string;
        name: string;
    };
}

interface PurchaseOrderItem {
    purchase_order_item_id: number;
    item_id: number;
    item_number: string;
    description: string;
    uom_id: number;
    ordered_quantity: string;
    received_quantity: string;
    remaining_quantity: string;
    current_quantity: string;
    uom_conversion: string;
    unit_cost: string;
}

interface EditItemsResponse {
    purchase_order: {
        id: number;
        po_number: string;
    };
    items: PurchaseOrderItem[];
}

interface ReceiptLine {
    purchase_order_item_id: number;
    quantity_received: string;
}

interface GoodsReceiptForm {
    receipt_date: string;
    notes: string;
    items: ReceiptLine[];
}

interface EditGoodsReceiptProps {
    goodsReceipt: GoodsReceiptProps;
}

export default function EditGoodsReceipt({
    goodsReceipt,
}: EditGoodsReceiptProps) {
    const [poItems, setPoItems] = useState<PurchaseOrderItem[]>([]);
    const [quantities, setQuantities] = useState<Record<number, string>>({});
    const [loadingItems, setLoadingItems] = useState(true);
    const [itemsError, setItemsError] = useState('');

    const form = useForm<GoodsReceiptForm>({
        receipt_date: goodsReceipt.receipt_date,
        notes: goodsReceipt.notes ?? '',
        items: [],
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadItems() {
            setLoadingItems(true);
            setItemsError('');

            try {
                const response = await fetch(
                    `/admin/goods-receipts/${goodsReceipt.id}/purchase-order-items`,
                    {
                        method: 'GET',
                        headers: {
                            Accept: 'application/json',
                        },
                        credentials: 'same-origin',
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    const result = await response.json().catch(() => null);

                    throw new Error(
                        result?.message ??
                            'Unable to load Purchase Order items.',
                    );
                }

                const result: EditItemsResponse = await response.json();

                setPoItems(result.items);

                const initialQuantities: Record<number, string> = {};

                result.items.forEach((item) => {
                    initialQuantities[item.purchase_order_item_id] =
                        Number(item.current_quantity) > 0
                            ? String(item.current_quantity)
                            : '';
                });

                setQuantities(initialQuantities);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== 'AbortError'
                ) {
                    setItemsError(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingItems(false);
                }
            }
        }

        loadItems();

        return () => controller.abort();
    }, [goodsReceipt.id]);

    const handleQuantityChange = (
        purchaseOrderItemId: number,
        value: string,
        remainingQuantity: number,
    ) => {
        if (value !== '' && Number(value) < 0) {
            return;
        }

        if (value !== '' && Number(value) > remainingQuantity) {
            return;
        }

        setQuantities((previous) => ({
            ...previous,
            [purchaseOrderItemId]: value,
        }));
    };

    const receiptItems = poItems
        .map((item) => ({
            purchase_order_item_id: item.purchase_order_item_id,
            quantity_received:
                quantities[item.purchase_order_item_id] ?? '',
        }))
        .filter((item) => Number(item.quantity_received) > 0);

    const hasQuantityConflict = poItems.some((item) => {
        const quantity = Number(
            quantities[item.purchase_order_item_id] ?? 0,
        );

        return quantity > Number(item.remaining_quantity);
    });

    const totalQuantity = receiptItems.reduce(
        (total, item) => total + Number(item.quantity_received),
        0,
    );

    const estimatedTotal = receiptItems.reduce((total, item) => {
        const poItem = poItems.find(
            (row) =>
                row.purchase_order_item_id === item.purchase_order_item_id,
        );

        return total + Number(item.quantity_received) * Number(poItem?.unit_cost ?? 0);
    }, 0);

    const formatAmount = (amount: number) =>
        amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
        });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (receiptItems.length === 0) {
            setItemsError(
                'Please enter a received quantity for at least one item.',
            );
            return;
        }

        if (hasQuantityConflict) {
            setItemsError(
                'One or more quantities exceed the currently available Purchase Order quantity.',
            );
            return;
        }

        setItemsError('');

        form.transform((data) => ({
            ...data,
            items: receiptItems,
        }));

        form.put(`/admin/goods-receipts/${goodsReceipt.id}`, {
            onError: () => {
                setItemsError('');
            },
        });
    };

    return (
        <>
            <Head title={`Edit ${goodsReceipt.gr_number}`} />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Edit Goods Receipt
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Update Goods Receipt {goodsReceipt.gr_number}.
                            {goodsReceipt.status === 'returned' &&
                                ' Correct the returned receipt before resubmitting.'}
                        </p>
                    </div>

                    <Link
                        href={`/admin/goods-receipts/${goodsReceipt.id}`}
                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Back to Goods Receipt
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    {/* Receipt Information */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Goods Receipt Information
                            </h2>

                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
                                {goodsReceipt.status.replace('_', ' ')}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Goods Receipt No.
                                </label>

                                <input
                                    type="text"
                                    value={goodsReceipt.gr_number}
                                    readOnly
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Purchase Order
                                </label>

                                <input
                                    type="text"
                                    value={goodsReceipt.purchase_order.po_number}
                                    readOnly
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Supplier
                                </label>

                                <input
                                    type="text"
                                    value={
                                        goodsReceipt.purchase_order.supplier?.name ??
                                        '—'
                                    }
                                    readOnly
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                                    Warehouse
                                </label>

                                <input
                                    type="text"
                                    value={`${goodsReceipt.warehouse.code} — ${goodsReceipt.warehouse.name}`}
                                    readOnly
                                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="receipt_date"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Receipt Date{' '}
                                    <span className="text-red-500">*</span>
                                </label>

                                <input
                                    id="receipt_date"
                                    type="date"
                                    value={form.data.receipt_date}
                                    onChange={(event) =>
                                        form.setData(
                                            'receipt_date',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                                />

                                {form.errors.receipt_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {form.errors.receipt_date}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Items */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Goods Receipt Items
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Review the Purchase Order quantities and correct
                                the actual received quantities.
                            </p>
                        </div>

                        {loadingItems && (
                            <div className="p-8 text-center text-sm text-gray-500">
                                Loading Purchase Order items...
                            </div>
                        )}

                        {itemsError && (
                            <div
                                role="alert"
                                className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {itemsError}
                            </div>
                        )}

                        {!loadingItems && !itemsError && poItems.length === 0 && (
                            <div className="p-8 text-center text-sm text-gray-500">
                                No outstanding Purchase Order items found.
                            </div>
                        )}

                        {!loadingItems && poItems.length > 0 && (
                            <div className="overflow-x-auto rounded-lg border border-gray-200">
                                <table className="w-full min-w-[900px] border-collapse text-left">
                                    <thead className="bg-gray-50">
                                        <tr className="border-b border-gray-200">
                                            <th className="w-10 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                #
                                            </th>
                                            <th className="min-w-[260px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Item
                                            </th>
                                            <th className="w-28 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Ordered
                                            </th>
                                            <th className="w-32 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Posted
                                            </th>
                                            <th className="w-32 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Available
                                            </th>
                                            <th className="w-36 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                Receive Qty
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {poItems.map((item, index) => {
                                            const remaining = Number(
                                                item.remaining_quantity,
                                            );

                                            const currentQuantity = Number(
                                                quantities[
                                                    item.purchase_order_item_id
                                                ] ?? 0,
                                            );

                                            const conflict =
                                                currentQuantity > remaining;

                                            return (
                                                <tr
                                                    key={item.purchase_order_item_id}
                                                    className="align-top hover:bg-gray-50/70"
                                                >
                                                    <td className="px-3 py-3 text-sm text-gray-400">
                                                        {index + 1}
                                                    </td>

                                                    <td className="px-3 py-3">
                                                        <p className="text-sm font-semibold text-gray-900">
                                                            {item.item_number}
                                                        </p>

                                                        <p className="mt-0.5 text-sm text-gray-600">
                                                            {item.description}
                                                        </p>

                                                        {conflict && (
                                                            <p className="mt-1 text-xs text-red-600">
                                                                Current quantity
                                                                exceeds available
                                                                quantity. Please
                                                                reduce it.
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="px-3 py-3 text-right text-sm tabular-nums text-gray-600">
                                                        {formatAmount(
                                                            Number(item.ordered_quantity),
                                                        )}
                                                    </td>

                                                    <td className="px-3 py-3 text-right text-sm tabular-nums text-gray-600">
                                                        {formatAmount(
                                                            Number(item.received_quantity),
                                                        )}
                                                    </td>

                                                    <td className="px-3 py-3 text-right text-sm font-medium tabular-nums text-gray-900">
                                                        {formatAmount(remaining)}
                                                    </td>

                                                    <td className="px-3 py-2.5">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max={remaining}
                                                            step="0.0001"
                                                            value={
                                                                quantities[
                                                                    item.purchase_order_item_id
                                                                ] ?? ''
                                                            }
                                                            onChange={(event) =>
                                                                handleQuantityChange(
                                                                    item.purchase_order_item_id,
                                                                    event.target.value,
                                                                    remaining,
                                                                )
                                                            }
                                                            className={`w-full rounded-md border px-2.5 py-2 text-right text-sm tabular-nums focus:ring-1 ${
                                                                conflict
                                                                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                                                                    : 'border-gray-300 focus:border-sky-500 focus:ring-sky-500'
                                                            }`}
                                                            placeholder="0"
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {form.errors.items && (
                            <p className="mt-3 text-sm text-red-600">
                                {form.errors.items}
                            </p>
                        )}

                        <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                {receiptItems.length} item(s) included
                                {' · '}
                                Total quantity: {formatAmount(totalQuantity)}
                            </p>

                            <div className="text-right">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Estimated Receipt Total
                                </p>

                                <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">
                                    {formatAmount(estimatedTotal)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Notes */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <label
                            htmlFor="notes"
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                        >
                            Notes
                        </label>

                        <textarea
                            id="notes"
                            rows={4}
                            value={form.data.notes}
                            onChange={(event) =>
                                form.setData('notes', event.target.value)
                            }
                            placeholder="Enter additional Goods Receipt notes..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                        />

                        {form.errors.notes && (
                            <p className="mt-1 text-sm text-red-600">
                                {form.errors.notes}
                            </p>
                        )}
                    </section>

                    {/* Actions */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href={`/admin/goods-receipts/${goodsReceipt.id}`}
                            className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={
                                form.processing ||
                                loadingItems ||
                                poItems.length === 0 ||
                                hasQuantityConflict
                            }
                            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing
                                ? 'Updating Goods Receipt...'
                                : 'Update Goods Receipt'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

EditGoodsReceipt.layout = {
    breadcrumbs: [
        {
            title: 'Goods Receipts',
            href: '/admin/goods-receipts',
        },
        {
            title: 'Edit Goods Receipt',
            href: '/admin/goods-receipts',
        },
    ],
};