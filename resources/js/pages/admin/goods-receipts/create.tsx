import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useEffect, useState } from 'react';

type PurchaseOrderOption = {
    id: number;
    po_number: string;
    supplier?: {
        name: string;
    };
    warehouse?: {
        code: string;
        name: string;
    };
};

type PurchaseOrderItem = {
    purchase_order_item_id: number;
    item_id: number;
    item_number: string;
    description: string;
    uom_id: number;
    ordered_quantity: string;
    received_quantity: string;
    remaining_quantity: string;
    uom_conversion: string;
    unit_cost: string;
};

type PurchaseOrderItemsResponse = {
    purchase_order: {
        id: number;
        po_number: string;
    };
    items: PurchaseOrderItem[];
};

type Props = {
    purchaseOrders: PurchaseOrderOption[];
};

export default function CreateGoodsReceipt({ purchaseOrders }: Props) {
    const [poItems, setPoItems] = useState<PurchaseOrderItem[]>([]);
    const [quantities, setQuantities] = useState<Record<number, string>>({});
    const [loadingItems, setLoadingItems] = useState(false);
    const [itemsError, setItemsError] = useState('');

    const form = useForm({
        purchase_order_id: '',
        receipt_date: new Date().toISOString().slice(0, 10),
        notes: '',
        items: [] as {
            purchase_order_item_id: number;
            quantity_received: string;
        }[],
    });

    useEffect(() => {
        if (!form.data.purchase_order_id) {
            setPoItems([]);
            setQuantities({});
            setItemsError('');
            return;
        }

        const controller = new AbortController();

        async function loadPurchaseOrderItems() {
            setLoadingItems(true);
            setItemsError('');
            setPoItems([]);
            setQuantities({});

            try {
                const response = await fetch(
                    `/admin/goods-receipts/purchase-orders/${form.data.purchase_order_id}/items`,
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
                        result?.message ?? 'Unable to load purchase order items.',
                    );
                }

                const result: PurchaseOrderItemsResponse =
                    await response.json();

                setPoItems(result.items);
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setItemsError(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingItems(false);
                }
            }
        }

        loadPurchaseOrderItems();

        return () => controller.abort();
    }, [form.data.purchase_order_id]);

    function handleQuantityChange(
        purchaseOrderItemId: number,
        value: string,
        remainingQuantity: number,
    ) {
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
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const receiptItems = poItems
            .map((item) => ({
                purchase_order_item_id: item.purchase_order_item_id,
                quantity_received:
                    quantities[item.purchase_order_item_id] ?? '',
            }))
            .filter((item) => Number(item.quantity_received) > 0);

        if (receiptItems.length === 0) {
            setItemsError('Please enter a received quantity for at least one item.');
            return;
        }

        form.transform((data) => ({
            ...data,
            items: receiptItems,
        }));

        form.post('/admin/goods-receipts', {
            onError: () => {
                setItemsError('');
            },
        });
    }

    return (
        <>
        <Head title="Create Goods Receipt" />
        
        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900">
                        Create Goods Receipt
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Record items received from a purchase order.
                    </p>
                </div>

                <Link
                    href="/admin/goods-receipts"
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                    Back to Goods Receipts
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Receipt Details */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Receipt Information
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Choose the purchase order and enter the receipt date.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <label
                                htmlFor="purchase_order_id"
                                className="text-sm font-medium"
                            >
                                Purchase Order
                            </label>

                            <select
                                id="purchase_order_id"
                                value={form.data.purchase_order_id}
                                onChange={(event) => {
                                    form.setData(
                                        'purchase_order_id',
                                        event.target.value,
                                    );
                                    setItemsError('');
                                }}
                                required
                                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                            >
                                <option value="">Select purchase order</option>

                                {purchaseOrders.map((po) => (
                                    <option key={po.id} value={po.id}>
                                        {po.po_number}
                                        {po.supplier?.name
                                            ? ` — ${po.supplier.name}`
                                            : ''}
                                    </option>
                                ))}
                            </select>

                            {form.errors.purchase_order_id && (
                                <p className="text-sm text-destructive">
                                    {form.errors.purchase_order_id}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="receipt_date"
                                className="text-sm font-medium"
                            >
                                Receipt Date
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
                                <p className="text-sm text-destructive">
                                    {form.errors.receipt_date}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label
                                htmlFor="notes"
                                className="text-sm font-medium"
                            >
                                Notes
                            </label>

                            <textarea
                                id="notes"
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                rows={3}
                                placeholder="Optional receipt notes..."
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                            />

                            {form.errors.notes && (
                                <p className="text-sm text-destructive">
                                    {form.errors.notes}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Purchase Order Items */}
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Items to Receive
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Enter the quantity received for each purchase order item.
                        </p>
                    </div>

                    {!form.data.purchase_order_id && (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            Select a purchase order to display its outstanding
                            items.
                        </div>
                    )}

                    {loadingItems && (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            Loading purchase order items...
                        </div>
                    )}

                    {itemsError && (
                        <div className="m-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                            {itemsError}
                        </div>
                    )}

                    {!loadingItems &&
                        form.data.purchase_order_id &&
                        poItems.length === 0 &&
                        !itemsError && (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                This purchase order has no outstanding items.
                            </div>
                        )}

                    {poItems.length > 0 && (
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">
                                            Item
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Ordered
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Received
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium">
                                            Remaining
                                        </th>
                                        <th className="min-w-36 px-4 py-3 font-medium">
                                            Receive Qty
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {poItems.map((item) => {
                                        const remaining = Number(
                                            item.remaining_quantity,
                                        );

                                        return (
                                            <tr
                                                key={item.purchase_order_item_id}
                                                className="transition hover:bg-gray-50"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="font-medium">
                                                        {item.item_number}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        {item.description}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 text-right tabular-nums">
                                                    {item.ordered_quantity}
                                                </td>

                                                <td className="px-4 py-3 text-right tabular-nums">
                                                    {item.received_quantity}
                                                </td>

                                                <td className="px-4 py-3 text-right font-medium tabular-nums">
                                                    {item.remaining_quantity}
                                                </td>

                                                <td className="px-4 py-3">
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
                                                                event.target
                                                                    .value,
                                                                remaining,
                                                            )
                                                        }
                                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right text-sm tabular-nums focus:border-sky-500 focus:ring-sky-500"
                                                        placeholder="0"
                                                    />

                                                    {form.errors[
                                                        `items.${item.purchase_order_item_id}.quantity_received`
                                                    ] && (
                                                        <p className="mt-1 text-xs text-destructive">
                                                            Invalid quantity
                                                        </p>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {form.errors.items && (
                        <p className="px-4 py-3 text-sm text-destructive">
                            {form.errors.items}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3">
                        <Link
                            href="/admin/goods-receipts"
                            className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={
                                form.processing ||
                                loadingItems ||
                                !form.data.purchase_order_id ||
                                poItems.length === 0
                            }
                            className="inline-flex h-10 items-center justify-center rounded-lg bg-sky-600 px-5 text-sm font-medium text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {form.processing ? 'Saving...' : 'Save as Draft'}
                        </button>
                    </div>
            </form>
        </div>
        </>
    );
}