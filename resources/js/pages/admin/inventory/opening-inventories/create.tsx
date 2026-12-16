import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type Item = {
    id: number;
    item_number: string;
    description: string;
    short_description: string | null;
    selling_uom: {
        id: number;
        code: string;
        name: string;
    } | null;
};

type PageProps = {
    warehouses: Warehouse[];
    items: Item[];
};

type OpeningItemEntry = {
    item_id: string;
    quantity: string;
    unit_cost: string;
};

export default function Create({
    warehouses,
    items,
}: PageProps) {
    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const { data, setData, post, processing, errors } = useForm({
        warehouse_id: '',
        transaction_date: localDate,
        remarks: '',
        items: [
            {
                item_id: '',
                quantity: '',
                unit_cost: '',
            },
        ] as OpeningItemEntry[],
    });

    const inputClass =
        'h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-50';

    const selectClass =
        'h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-50';

    const labelClass = 'mb-2 block text-sm font-medium';

    function renderError(field: string) {
        const message = errors[field as keyof typeof errors];

        return message ? (
            <p className="mt-1 text-sm text-destructive">
                {message}
            </p>
        ) : null;
    }

    function addItem() {
        setData('items', [
            ...data.items,
            {
                item_id: '',
                quantity: '',
                unit_cost: '',
            },
        ]);
    }

    function removeItem(index: number) {
        if (data.items.length === 1) {
            return;
        }

        setData(
            'items',
            data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function updateItem(
        index: number,
        field: keyof OpeningItemEntry,
        value: string,
    ) {
        setData(
            'items',
            data.items.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item,
            ),
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/admin/inventory/opening-inventories');
    }

    return (
        <>
            <Head title="Create Opening Inventory" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Create Opening Inventory
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Record the initial inventory quantities for a warehouse.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="max-w-5xl space-y-6"
                >
                    {/* Document Information */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold">
                                Document Information
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Select the warehouse and transaction date
                                for this opening inventory document.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-3">
                            <div>
                                <label
                                    htmlFor="warehouse_id"
                                    className={labelClass}
                                >
                                    Warehouse
                                </label>

                                <select
                                    id="warehouse_id"
                                    value={data.warehouse_id}
                                    onChange={(event) =>
                                        setData(
                                            'warehouse_id',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    className={selectClass}
                                >
                                    <option value="">
                                        Select warehouse
                                    </option>

                                    {warehouses.map((warehouse) => (
                                        <option
                                            key={warehouse.id}
                                            value={warehouse.id}
                                        >
                                            {warehouse.code} - {warehouse.name}
                                        </option>
                                    ))}
                                </select>

                                {renderError('warehouse_id')}
                            </div>

                            <div>
                                <label
                                    htmlFor="transaction_date"
                                    className={labelClass}
                                >
                                    Transaction Date
                                </label>

                                <input
                                    id="transaction_date"
                                    type="date"
                                    value={data.transaction_date}
                                    onChange={(event) =>
                                        setData(
                                            'transaction_date',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    className={inputClass}
                                />

                                {renderError('transaction_date')}
                            </div>

                            <div className="md:col-span-2">
                                <label
                                    htmlFor="remarks"
                                    className={labelClass}
                                >
                                    Remarks
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <textarea
                                    id="remarks"
                                    value={data.remarks}
                                    onChange={(event) =>
                                        setData('remarks', event.target.value)
                                    }
                                    rows={3}
                                    maxLength={5000}
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                                    placeholder="Enter additional notes or remarks"
                                />

                                {renderError('remarks')}
                            </div>
                        </div>
                    </div>

                    {/* Opening Inventory Items */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-semibold">
                                    Opening Inventory Items
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Add the items and their initial quantities
                                    for the selected warehouse.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addItem}
                                disabled={items.length === 0}
                                className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                + Add Item
                            </button>
                        </div>

                        {items.length === 0 ? (
                            <div className="rounded-lg border border-dashed p-6 text-center">
                                <p className="text-sm text-muted-foreground">
                                    No active items are available.
                                    Create an item first before recording
                                    opening inventory.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {data.items.map((entry, index) => {
                                    const selectedItem = items.find(
                                        (item) =>
                                            String(item.id) === entry.item_id,
                                    );

                                    const selectedIds = data.items
                                        .filter((_, itemIndex) => itemIndex !== index)
                                        .map((item) => item.item_id)
                                        .filter(Boolean);

                                    return (
                                        <div
                                            key={index}
                                            className="rounded-lg border p-4"
                                        >
                                            <div className="mb-4 flex items-center justify-between">
                                                <h3 className="text-sm font-semibold">
                                                    Item #{index + 1}
                                                </h3>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(index)
                                                    }
                                                    disabled={data.items.length === 1}
                                                    className="text-sm font-medium text-destructive hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="grid gap-5 md:grid-cols-3">
                                                <div>
                                                    <label
                                                        htmlFor={`item-${index}`}
                                                        className={labelClass}
                                                    >
                                                        Item
                                                    </label>

                                                    <select
                                                        id={`item-${index}`}
                                                        value={entry.item_id}
                                                        onChange={(event) =>
                                                            updateItem(
                                                                index,
                                                                'item_id',
                                                                event.target.value,
                                                            )
                                                        }
                                                        required
                                                        className={selectClass}
                                                    >
                                                        <option value="">
                                                            Select item
                                                        </option>

                                                        {items.map((item) => (
                                                            <option
                                                                key={item.id}
                                                                value={item.id}
                                                                disabled={
                                                                    selectedIds.includes(
                                                                        String(item.id),
                                                                    )
                                                                }
                                                            >
                                                                {item.item_number} -{' '}
                                                                {item.short_description ||
                                                                    item.description}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    {renderError(
                                                        `items.${index}.item_id`,
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor={`quantity-${index}`}
                                                        className={labelClass}
                                                    >
                                                        Opening Quantity
                                                        {selectedItem?.selling_uom && (
                                                            <span className="ml-1 font-normal text-muted-foreground">
                                                                ({selectedItem.selling_uom.code})
                                                            </span>
                                                        )}
                                                    </label>

                                                    <input
                                                        id={`quantity-${index}`}
                                                        type="number"
                                                        min="0.0001"
                                                        step="0.0001"
                                                        value={entry.quantity}
                                                        onChange={(event) =>
                                                            updateItem(
                                                                index,
                                                                'quantity',
                                                                event.target.value,
                                                            )
                                                        }
                                                        required
                                                        className={inputClass}
                                                        placeholder="Enter opening quantity"
                                                    />

                                                    {renderError(
                                                        `items.${index}.quantity`,
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor={`unit-cost-${index}`}
                                                        className={labelClass}
                                                    >
                                                        Unit Cost
                                                    </label>

                                                    <input
                                                        id={`unit-cost-${index}`}
                                                        type="number"
                                                        min="0.0001"
                                                        step="0.0001"
                                                        value={entry.unit_cost}
                                                        onChange={(event) =>
                                                            updateItem(
                                                                index,
                                                                'unit_cost',
                                                                event.target.value,
                                                            )
                                                        }
                                                        required
                                                        className={inputClass}
                                                        placeholder="Enter unit cost"
                                                    />

                                                    {renderError(`items.${index}.unit_cost`)}
                                                </div>
                                            </div>

                                            {selectedItem && (
                                                <p className="mt-3 text-xs text-muted-foreground">
                                                    {selectedItem.description}
                                                    {selectedItem.selling_uom
                                                        ? ` · Stock unit: ${selectedItem.selling_uom.name}`
                                                        : ''}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {renderError('items')}
                    </div>

                    {/* Posting Information */}
                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                        <p className="text-sm font-medium">
                            Draft and Posting
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Creating this document will save it as a draft.
                            Inventory quantities will not change until the
                            document is posted.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href="/admin/inventory/opening-inventories"
                            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={
                                processing ||
                                warehouses.length === 0 ||
                                items.length === 0
                            }
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Creating...' : 'Create Draft'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Opening Inventory',
            href: '/admin/inventory/opening-inventories',
        },
        {
            title: 'Create Opening Inventory',
            href: '/admin/inventory/opening-inventories/create',
        },
    ],
};