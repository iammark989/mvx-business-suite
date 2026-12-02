import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type Warehouse = {
    id: number;
    code: string;
    name: string;
};

type PageProps = {
    warehouses: Warehouse[];
};

export default function Create({ warehouses }: PageProps) {
    const today = new Date();

    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const { data, setData, post, processing, errors } = useForm({
        warehouse_id: '',
        count_date: localDate,
        remarks: '',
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

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/admin/inventory/physical-inventory-counts');
    }

    return (
        <>
            <Head title="Create Physical Inventory Count" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Create Physical Inventory Count
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Create a physical inventory count document for a warehouse.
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
                                Select the warehouse and count date for this
                                physical inventory count.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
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
                                    htmlFor="count_date"
                                    className={labelClass}
                                >
                                    Count Date
                                </label>

                                <input
                                    id="count_date"
                                    type="date"
                                    value={data.count_date}
                                    onChange={(event) =>
                                        setData(
                                            'count_date',
                                            event.target.value,
                                        )
                                    }
                                    required
                                    className={inputClass}
                                />

                                {renderError('count_date')}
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

                    {/* Count Process Information */}
                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30">
                        <p className="text-sm font-medium">
                            Physical Inventory Count Process
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Creating this document will save it as a draft.
                            When the count is started, the system will capture
                            the current stock quantities for all active items
                            in the selected warehouse, including items with
                            zero stock.
                        </p>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Inventory movements will be temporarily blocked
                            for this warehouse while the count is in progress.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href="/admin/inventory/physical-inventory-counts"
                            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing || warehouses.length === 0}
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
            title: 'Physical Inventory Counts',
            href: '/admin/inventory/physical-inventory-counts',
        },
        {
            title: 'Create Physical Inventory Count',
            href: '/admin/inventory/physical-inventory-counts/create',
        },
    ],
};