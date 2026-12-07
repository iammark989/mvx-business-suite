import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface SupplierOption {
    id: number;
    name: string;
}

interface WarehouseOption {
    id: number;
    name: string;
}

interface UomOption {
    id: number;
    code: string;
    name: string;
}

interface SearchItem {
    id: number;
    item_number: string;
    description: string;
    purchase_uom: UomOption | null;
    selling_uom: UomOption | null;
    conversion_ratio: number;
    purchase_price: string | null;
}

interface PurchaseOrderLine {
    item_id: string;
    uom_id: string;
    uom_conversion: string;
    quantity: string;
    unit_cost: string;
}

interface PurchaseOrderForm {
    supplier_id: string;
    warehouse_id: string;
    order_date: string;
    expected_date: string;
    notes: string;
    items: PurchaseOrderLine[];
}

interface EditPurchaseOrderProps {
    suppliers: SupplierOption[];
    warehouses: WarehouseOption[];
    purchaseOrder: {
        id: number;
        po_number: string;
        supplier_id: string;
        warehouse_id: string;
        order_date: string;
        expected_date: string;
        notes: string;
        items: PurchaseOrderLine[];
    };
    selectedItems: Record<number, SearchItem>;
}

export default function EditPurchaseOrder({
    suppliers,
    warehouses,
    purchaseOrder,
    selectedItems: initialSelectedItems,
}: EditPurchaseOrderProps) {
    const form = useForm<PurchaseOrderForm>({
        supplier_id: purchaseOrder.supplier_id,
        warehouse_id: purchaseOrder.warehouse_id,
        order_date: purchaseOrder.order_date,
        expected_date: purchaseOrder.expected_date,
        notes: purchaseOrder.notes,
        items: purchaseOrder.items,
    });

const [searchTerms, setSearchTerms] = useState<Record<number, string>>({});
const [searchResults, setSearchResults] = useState<
    Record<number, SearchItem[]>
>({});
const [searchLoading, setSearchLoading] = useState<
    Record<number, boolean>
>({});
const [selectedItems, setSelectedItems] = useState<
    Record<number, SearchItem>
>(initialSelectedItems);

useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const controllers: AbortController[] = [];

    Object.entries(searchTerms).forEach(([indexString, searchTerm]) => {
        const index = Number(indexString);
        const query = searchTerm.trim();

        if (query.length < 2) {
            setSearchResults((previous) => ({
                ...previous,
                [index]: [],
            }));

            setSearchLoading((previous) => ({
                ...previous,
                [index]: false,
            }));

            return;
        }

        const controller = new AbortController();
        controllers.push(controller);

        setSearchLoading((previous) => ({
            ...previous,
            [index]: true,
        }));

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    `/admin/purchase-orders/items/search?q=${encodeURIComponent(query)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    throw new Error('Unable to search items.');
                }

                const results: SearchItem[] = await response.json();

                setSearchResults((previous) => ({
                    ...previous,
                    [index]: results,
                }));
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== 'AbortError'
                ) {
                    setSearchResults((previous) => ({
                        ...previous,
                        [index]: [],
                    }));
                }
            } finally {
                setSearchLoading((previous) => ({
                    ...previous,
                    [index]: false,
                }));
            }
        }, 300);

        timers.push(timer);
    });

    return () => {
        timers.forEach(clearTimeout);
        controllers.forEach((controller) => controller.abort());
    };
}, [searchTerms]);

    const selectedItemIds = form.data.items
    .map((line) => line.item_id)
    .filter(Boolean);

const updateLine = (
    index: number,
    field: keyof PurchaseOrderLine,
    value: string,
) => {
    const updatedItems = [...form.data.items];

    updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
    };

    form.setData('items', updatedItems);
};

const selectItem = (index: number, item: SearchItem) => {
    if (selectedItemIds.includes(String(item.id))) {
        return;
    }

    setSelectedItems((previous) => ({
        ...previous,
        [index]: item,
    }));

    const defaultUom =
        item.selling_uom ?? item.purchase_uom;

    const defaultConversion =
        defaultUom?.id === item.purchase_uom?.id
            ? Number(item.conversion_ratio) || 1
            : 1;

    const purchasePrice = Number(item.purchase_price ?? 0);

    const updatedItems = [...form.data.items];

    updatedItems[index] = {
        item_id: String(item.id),
        uom_id: defaultUom ? String(defaultUom.id) : '',
        uom_conversion: String(defaultConversion),
        quantity: '1',
        unit_cost: purchasePrice.toFixed(4),
    };

    form.setData('items', updatedItems);

    setSearchTerms((previous) => ({
        ...previous,
        [index]: '',
    }));

    setSearchResults((previous) => ({
        ...previous,
        [index]: [],
    }));
};

const changeLineUom = (index: number, uomId: string) => {
    const item = selectedItems[index];

    if (!item) {
        return;
    }

    const isPurchaseUom =
        uomId === String(item.purchase_uom?.id);

    const conversion = isPurchaseUom
        ? Number(item.conversion_ratio) || 1
        : 1;

    const purchasePrice = Number(item.purchase_price ?? 0);

    const updatedItems = [...form.data.items];

    updatedItems[index] = {
        ...updatedItems[index],
        uom_id: uomId,
        uom_conversion: String(conversion),
        unit_cost: (purchasePrice * conversion).toFixed(4),
    };

    form.setData('items', updatedItems);
};

const addLine = () => {
    if (form.data.items.length >= 30) {
        return;
    }

    form.setData('items', [
        ...form.data.items,
        {
            item_id: '',
            uom_id: '',
            uom_conversion: '1',
            quantity: '1',
            unit_cost: '0',
        },
    ]);
};

const removeLine = (index: number) => {
    form.setData(
        'items',
        form.data.items.filter((_, lineIndex) => lineIndex !== index),
    );

    // Search state is reset because line indexes have shifted.
    setSearchTerms({});
    setSearchResults({});
    setSearchLoading({});

    setSelectedItems((previous) => {
        const updated: Record<number, SearchItem> = {};

        Object.entries(previous).forEach(([key, item]) => {
            const oldIndex = Number(key);

            if (oldIndex < index) {
                updated[oldIndex] = item;
            } else if (oldIndex > index) {
                updated[oldIndex - 1] = item;
            }
        });

        return updated;
    });
};

    const lineTotal = (line: PurchaseOrderLine) => {
        const quantity = Number(line.quantity) || 0;
        const unitCost = Number(line.unit_cost) || 0;

        return quantity * unitCost;
    };

    const orderTotal = form.data.items.reduce(
        (total, line) => total + lineTotal(line),
        0,
    );

    const formatAmount = (amount: number) =>
        amount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
        });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        form.put(`/admin/purchase-orders/${purchaseOrder.id}`);
    };

    return (
        <>
            <Head title={`Edit ${purchaseOrder.po_number}`} />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Edit Purchase Order
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Update draft purchase order {purchaseOrder.po_number}.
                        </p>
                    </div>

                    <a
                        href="/admin/purchase-orders"
                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Back to Purchase Orders
                    </a>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    {/* Purchase Order Information */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900">
                            Purchase Order Information
                        </h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="supplier_id"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Supplier <span className="text-red-500">*</span>
                                </label>

                                <select
                                    id="supplier_id"
                                    value={form.data.supplier_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'supplier_id',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                                    required
                                >
                                    <option value="">Select supplier</option>

                                    {suppliers.map((supplier) => (
                                        <option
                                            key={supplier.id}
                                            value={supplier.id}
                                        >
                                            {supplier.name}
                                        </option>
                                    ))}
                                </select>

                                {form.errors.supplier_id && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {form.errors.supplier_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="warehouse_id"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Warehouse <span className="text-red-500">*</span>
                                </label>

                                <select
                                    id="warehouse_id"
                                    value={form.data.warehouse_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'warehouse_id',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                                    required
                                >
                                    <option value="">Select warehouse</option>

                                    {warehouses.map((warehouse) => (
                                        <option
                                            key={warehouse.id}
                                            value={warehouse.id}
                                        >
                                            {warehouse.name}
                                        </option>
                                    ))}
                                </select>

                                {form.errors.warehouse_id && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {form.errors.warehouse_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="order_date"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Order Date <span className="text-red-500">*</span>
                                </label>

                                <input
                                    id="order_date"
                                    type="date"
                                    value={form.data.order_date}
                                    onChange={(event) =>
                                        form.setData(
                                            'order_date',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                                    required
                                />

                                {form.errors.order_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {form.errors.order_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="expected_date"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Expected Delivery Date
                                </label>

                                <input
                                    id="expected_date"
                                    type="date"
                                    min={form.data.order_date || undefined}
                                    value={form.data.expected_date}
                                    onChange={(event) =>
                                        form.setData(
                                            'expected_date',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-sky-500 focus:ring-sky-500"
                                />

                                {form.errors.expected_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {form.errors.expected_date}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Purchase Order Items */}
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Purchase Order Items
                                    </h2>
                                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                                        {form.data.items.filter((line) => line.item_id).length} / 30
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                    Search and add items, then adjust UOM and quantity.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addLine}
                                disabled={form.data.items.length >= 30}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="text-base leading-none">+</span>
                                Add Item
                            </button>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                            <table className="w-full min-w-[900px] border-collapse text-left">
                                <thead className="bg-gray-50">
                                    <tr className="border-b border-gray-200">
                                        <th className="w-10 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            #
                                        </th>
                                        <th className="min-w-[330px] px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Item
                                        </th>
                                        <th className="w-28 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            UOM
                                        </th>
                                        <th className="w-32 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Quantity
                                        </th>
                                        <th className="w-32 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Unit Cost
                                        </th>
                                        <th className="w-36 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                                            Line Total
                                        </th>
                                        <th className="w-12 px-2 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {form.data.items.map((line, index) => {
                                        const selectedItem = selectedItems[index];
                                        const isPurchaseUom =
                                            selectedItem &&
                                            line.uom_id === String(selectedItem.purchase_uom?.id);
                                        const conversion = Number(line.uom_conversion) || 1;

                                        return (
                                            <tr key={index} className="align-top hover:bg-gray-50/70">
                                                <td className="px-3 py-3 text-sm text-gray-400">
                                                    {index + 1}
                                                </td>

                                                <td className="px-3 py-2.5">
                                                    {selectedItem ? (
                                                        <div className="flex min-w-0 items-start justify-between gap-3">
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-semibold text-gray-900">
                                                                    {selectedItem.item_number}
                                                                </p>
                                                                <p className="mt-0.5 line-clamp-2 text-sm text-gray-600">
                                                                    {selectedItem.description}
                                                                </p>
                                                                {isPurchaseUom &&
                                                                    selectedItem.purchase_uom?.id !== selectedItem.selling_uom?.id && (
                                                                        <p className="mt-1 text-xs text-gray-500">
                                                                            1 {selectedItem.purchase_uom?.code} = {conversion} {selectedItem.selling_uom?.code}
                                                                        </p>
                                                                    )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const updatedItems = [...form.data.items];
                                                                    updatedItems[index] = {
                                                                        item_id: '',
                                                                        uom_id: '',
                                                                        uom_conversion: '1',
                                                                        quantity: '1',
                                                                        unit_cost: '0',
                                                                    };
                                                                    form.setData('items', updatedItems);
                                                                    setSelectedItems((previous) => {
                                                                        const updated = { ...previous };
                                                                        delete updated[index];
                                                                        return updated;
                                                                    });
                                                                }}
                                                                className="shrink-0 text-xs font-medium text-sky-700 hover:text-sky-900"
                                                            >
                                                                Change
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="relative min-w-0">
                                                            <input
                                                                type="search"
                                                                value={searchTerms[index] ?? ''}
                                                                onChange={(event) =>
                                                                    setSearchTerms((previous) => ({
                                                                        ...previous,
                                                                        [index]: event.target.value,
                                                                    }))
                                                                }
                                                                placeholder="Search item number or description..."
                                                                className="w-full rounded-md border border-gray-300 px-2.5 py-2 text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                                                                required={!line.item_id}
                                                            />

                                                            {searchLoading[index] && (
                                                                <p className="mt-1 text-xs text-gray-400">Searching...</p>
                                                            )}

                                                            {(searchResults[index] ?? []).length > 0 && (
                                                                <div className="mt-1 max-h-52 overflow-y-auto rounded-md border border-gray-200 bg-white shadow-md">
                                                                    {(searchResults[index] ?? []).map((item) => {
                                                                        const alreadySelected = selectedItemIds.includes(String(item.id));
                                                                        return (
                                                                            <button
                                                                                key={item.id}
                                                                                type="button"
                                                                                disabled={alreadySelected || item.purchase_price === null}
                                                                                onClick={() => selectItem(index, item)}
                                                                                className="block w-full border-b border-gray-100 px-3 py-2.5 text-left last:border-0 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                                            >
                                                                                <div className="flex items-start justify-between gap-2">
                                                                                    <span className="text-sm font-semibold text-gray-900">
                                                                                        {item.item_number}
                                                                                    </span>
                                                                                    <span className="text-xs text-gray-500">
                                                                                        {item.purchase_price !== null
                                                                                            ? `₱${formatAmount(Number(item.purchase_price))} / ${item.selling_uom?.code ?? 'selling UOM'}`
                                                                                            : 'PUR price missing'}
                                                                                    </span>
                                                                                </div>
                                                                                <p className="mt-0.5 text-sm text-gray-600">
                                                                                    {item.description}
                                                                                </p>
                                                                                <p className="mt-1 text-xs text-gray-400">
                                                                                    {item.purchase_uom?.code ?? 'N/A'} / {item.selling_uom?.code ?? 'N/A'}
                                                                                    {alreadySelected ? ' · Already added' : ''}
                                                                                </p>
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}

                                                            {searchTerms[index]?.trim().length >= 2 &&
                                                                !searchLoading[index] &&
                                                                (searchResults[index] ?? []).length === 0 && (
                                                                    <p className="mt-1 text-xs text-gray-500">No matching items found.</p>
                                                                )}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-3 py-2.5">
                                                    <select
                                                        value={line.uom_id}
                                                        onChange={(event) => changeLineUom(index, event.target.value)}
                                                        disabled={!selectedItem}
                                                        className="w-full rounded-md border border-gray-300 bg-white px-2 py-2 text-sm focus:border-sky-500 focus:ring-1 focus:ring-sky-500 disabled:bg-gray-100"
                                                        required
                                                    >
                                                        <option value="">—</option>
                                                        {selectedItem?.selling_uom && (
                                                            <option value={selectedItem.selling_uom.id}>
                                                                {selectedItem.selling_uom.code}
                                                            </option>
                                                        )}
                                                        {selectedItem?.purchase_uom &&
                                                            selectedItem.purchase_uom.id !== selectedItem.selling_uom?.id && (
                                                                <option value={selectedItem.purchase_uom.id}>
                                                                    {selectedItem.purchase_uom.code}
                                                                </option>
                                                            )}
                                                    </select>
                                                </td>

                                                <td className="px-3 py-2.5">
                                                    <input
                                                        type="number"
                                                        min="0.0001"
                                                        step="0.0001"
                                                        value={line.quantity}
                                                        onChange={(event) => updateLine(index, 'quantity', event.target.value)}
                                                        className="w-full rounded-md border border-gray-300 px-2.5 py-2 text-sm tabular-nums focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                                                        required
                                                    />
                                                </td>

                                                <td className="px-3 py-3 text-right text-sm tabular-nums text-gray-600">
                                                    {formatAmount(Number(line.unit_cost) || 0)}
                                                </td>

                                                <td className="px-3 py-3 text-right text-sm font-semibold tabular-nums text-gray-900">
                                                    {formatAmount(lineTotal(line))}
                                                </td>

                                                <td className="px-2 py-2.5 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLine(index)}
                                                        disabled={form.data.items.length === 1}
                                                        aria-label={`Remove item ${index + 1}`}
                                                        title="Remove item"
                                                        className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.8"
                                                            className="h-4 w-4"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 10v6m4-6v6" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {form.errors.items && (
                            <p className="mt-3 text-sm text-red-600">{form.errors.items}</p>
                        )}

                        <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-500">
                                {form.data.items.filter((line) => line.item_id).length} item(s) added
                            </p>
                            <div className="text-right">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Purchase Order Total
                                </p>
                                <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">
                                    {formatAmount(orderTotal)}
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
                            placeholder="Enter additional purchase order notes..."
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
                        <a
                            href="/admin/purchase-orders"
                            className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </a>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="cursor-pointer inline-flex items-center justify-center rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing
                                ? 'Updating Purchase Order...'
                                : 'Update Purchase Order'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}