import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface CustomerOption {
    id: number;
    customer_code: string;
    name: string;
    credit_enabled: boolean;
    credit_limit: string;
    price_type: {
        id: number;
        code: string;
        name: string;
    } | null;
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

interface ItemSearchResult {
    id: number;
    item_number: string;
    description: string;
    purchase_uom: UomOption;
    selling_uom: UomOption;
    conversion_ratio: string;
    selling_price: string;
    purchase_price: string;
    price_type: {
        id: number;
        code: string;
        name: string;
    };
}

interface SalesLine {
    item_id: number;
    item_number: string;
    description: string;
    uom_id: string;
    uom_code: string;
    quantity: string;
    unit_price: string;
    discount_amount: string;
    purchase_uom: UomOption;
    selling_uom: UomOption;
    selling_price: string;
    purchase_price: string;
}

interface SalesFormData {
    customer_id: string;
    warehouse_id: string;
    sales_date: string;
    notes: string;
    items: {
        item_id: number;
        uom_id: number;
        quantity: string;
        discount_amount: string;
    }[];
}

interface Props {
    walkInCustomer: CustomerOption | null;
    warehouses: WarehouseOption[];
}

const formatCurrency = (value: number | string) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(Number(value || 0));

const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

export default function Create({ walkInCustomer, warehouses }: Props) {

    const form = useForm<SalesFormData>({
        customer_id: walkInCustomer ? String(walkInCustomer.id) : '',
        warehouse_id: warehouses.length === 1 ? String(warehouses[0].id) : '',
        sales_date: getLocalDate(),
        notes: '',
        items: [],
    });

    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState<ItemSearchResult[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');

    const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerOption | null>(walkInCustomer);

    const [isCustomerSearching, setIsCustomerSearching] = useState(
        !walkInCustomer,
    );

    const [customerSearch, setCustomerSearch] = useState('');
    const [customerResults, setCustomerResults] = useState<CustomerOption[]>([]);
    const [customerSearchLoading, setCustomerSearchLoading] = useState(false);
    const [customerSearchError, setCustomerSearchError] = useState('');

    useEffect(() => {
        const keyword = customerSearch.trim();

        if (keyword.length < 2) {
            setCustomerResults([]);
            setCustomerSearchError('');
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            setCustomerSearchLoading(true);
            setCustomerSearchError('');

            try {
                const params = new URLSearchParams({ q: keyword });

                const response = await fetch(
                    `/admin/sales/customers/search?${params.toString()}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (!response.ok) {
                    const responseText = await response.text();

                    console.error('Customer search failed:', {
                        status: response.status,
                        response: responseText,
                    });

                    throw new Error(
                        `Customer search failed (${response.status}). Check permissions and route configuration.`,
                    );
                }

                const results: CustomerOption[] = await response.json();

                setCustomerResults(results);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== 'AbortError'
                ) {
                    setCustomerSearchError(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCustomerSearchLoading(false);
                }
            }
        }, 300);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [customerSearch]);

    useEffect(() => {
        const keyword = search.trim();

        if (keyword.length < 2) {
            setSearchResults([]);
            setSearchError('');
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            setSearchLoading(true);
            setSearchError('');

            try {
                const params = new URLSearchParams({ q: keyword });

                if (form.data.customer_id) {
                    params.set('customer_id', form.data.customer_id);
                }

                const response = await fetch(
                    `/admin/sales/items/search?${params.toString()}`,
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

                const results: ItemSearchResult[] = await response.json();
                setSearchResults(results);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== 'AbortError'
                ) {
                    setSearchError(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSearchLoading(false);
                }
            }
        }, 300);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [search, form.data.customer_id]);

    const selectCustomer = (customer: CustomerOption) => {
        setSelectedCustomer(customer);
        setIsCustomerSearching(false);

        form.setData('customer_id', String(customer.id));

        // Existing item prices may differ based on customer price type.
        form.setData('items', []);
        setLineDetails({});

        setSearch('');
        setSearchResults([]);

        setCustomerSearch('');
        setCustomerResults([]);
        setCustomerSearchError('');
    };

    const addItem = (item: ItemSearchResult) => {
        const existingIndex = form.data.items.findIndex(
            (line) => line.item_id === item.id,
        );

        if (existingIndex !== -1) {
            const updatedItems = [...form.data.items];
            const existingLine = updatedItems[existingIndex];

            updatedItems[existingIndex] = {
                ...existingLine,
                quantity: (
                    Number(existingLine.quantity) + 1
                ).toFixed(4),
            };

            form.setData('items', updatedItems);
            setSearch('');
            setSearchResults([]);
            return;
        }
        

        const defaultUom = item.selling_uom;
        const defaultPrice = item.selling_price;

        form.setData('items', [
            ...form.data.items,
            {
                item_id: item.id,
                uom_id: defaultUom.id,
                quantity: '1.0000',
                discount_amount: '0.00',
            },
        ]);

        setLineDetails((current) => ({
            ...current,
            [item.id]: {
                item_number: item.item_number,
                description: item.description,
                purchase_uom: item.purchase_uom,
                selling_uom: item.selling_uom,
                selling_price: item.selling_price,
                purchase_price: item.purchase_price,
                unit_price: defaultPrice,
            },
        }));

        setSearch('');
        setSearchResults([]);
    };

    const [lineDetails, setLineDetails] = useState<
        Record<
            number,
            {
                item_number: string;
                description: string;
                purchase_uom: UomOption;
                selling_uom: UomOption;
                selling_price: string;
                purchase_price: string;
                unit_price: string;
            }
        >
    >({});

    const updateLine = (
        index: number,
        changes: Partial<SalesFormData['items'][number]>,
    ) => {
        const updatedItems = [...form.data.items];

        updatedItems[index] = {
            ...updatedItems[index],
            ...changes,
        };

        form.setData('items', updatedItems);
    };

    const updateUom = (index: number, uomId: string) => {
        const line = form.data.items[index];
        const details = lineDetails[line.item_id];

        if (!details) return;

        const isPurchaseUom =
            Number(uomId) === details.purchase_uom.id;

        const unitPrice = isPurchaseUom
            ? details.purchase_price
            : details.selling_price;

        updateLine(index, {
            uom_id: Number(uomId),
        });

        setLineDetails((current) => ({
            ...current,
            [line.item_id]: {
                ...current[line.item_id],
                unit_price: unitPrice,
            },
        }));
    };

    const removeLine = (index: number) => {
        const updatedItems = form.data.items.filter(
            (_, lineIndex) => lineIndex !== index,
        );

        form.setData('items', updatedItems);
    };

    const subtotal = form.data.items.reduce((total, line) => {
        const details = lineDetails[line.item_id];
        const unitPrice = Number(details?.unit_price ?? 0);

        return total + Number(line.quantity || 0) * unitPrice;
    }, 0);

    const totalDiscount = form.data.items.reduce(
        (total, line) => total + Number(line.discount_amount || 0),
        0,
    );

    const estimatedTotal = Math.max(0, subtotal - totalDiscount);

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post('/admin/sales', {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Create Sales Order" />

            <form onSubmit={submit} className="space-y-6 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                            Create Sales Order
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Prepare a sales order for your customer.
                        </p>
                    </div>

                    <Link
                        href="/admin/sales"
                        className="rounded-md border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Back to Sales
                    </Link>
                </div>

                {/* Sales Information */}
                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-5 text-lg font-semibold text-gray-900">
                        Sales Information
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <div className="relative">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Customer
                            </label>

                            {selectedCustomer && !isCustomerSearching ? (
                                <div className="rounded-md border border-gray-300 bg-gray-50 p-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {selectedCustomer.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {selectedCustomer.customer_code}
                                            </p>

                                            <p className="mt-2 text-xs text-gray-600">
                                                Price type:{' '}
                                                <span className="font-medium">
                                                    {selectedCustomer.price_type?.code ?? 'Not assigned'}
                                                </span>
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsCustomerSearching(true);
                                                setCustomerSearch('');
                                                setCustomerResults([]);
                                                setCustomerSearchError('');
                                            }}
                                            className="text-xs font-medium text-blue-600 hover:text-blue-800"
                                        >
                                            Change
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        value={customerSearch}
                                        onChange={(event) => setCustomerSearch(event.target.value)}
                                        placeholder="Search customer code or name..."
                                        autoComplete="off"
                                        autoFocus
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                                    />

                                    {selectedCustomer && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsCustomerSearching(false);
                                                setCustomerSearch('');
                                                setCustomerResults([]);
                                                setCustomerSearchError('');
                                            }}
                                            className="text-xs text-gray-500 hover:text-gray-700"
                                        >
                                            Cancel customer change
                                        </button>
                                    )}
                                </div>
                            )}

                            {customerSearchLoading && (
                                <p className="mt-2 text-xs text-gray-500">
                                    Searching customers...
                                </p>
                            )}

                            {customerSearchError && (
                                <p className="mt-2 text-sm text-red-600">
                                    {customerSearchError}
                                </p>
                            )}

                            {isCustomerSearching && customerResults.length > 0 && (
                                <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
                                    {customerResults.map((customer) => (
                                        <button
                                            type="button"
                                            key={customer.id}
                                            onClick={() => selectCustomer(customer)}
                                            className="flex w-full flex-col border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50"
                                        >
                                            <span className="text-sm font-medium text-gray-900">
                                                {customer.name}
                                            </span>

                                            <span className="mt-1 text-xs text-gray-500">
                                                {customer.customer_code}
                                                {' · '}
                                                Price type: {customer.price_type?.code ?? 'Not assigned'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {isCustomerSearching &&
                                customerSearch.trim().length >= 2 &&
                                !customerSearchLoading &&
                                !customerSearchError &&
                                customerResults.length === 0 && (
                                    <p className="mt-2 text-sm text-gray-500">
                                        No matching active customers found.
                                    </p>
                                )}

                            {form.errors.customer_id && (
                                <p className="mt-1 text-xs text-red-600">
                                    {form.errors.customer_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Warehouse
                            </label>

                            <select
                                value={form.data.warehouse_id}
                                onChange={(event) =>
                                    form.setData('warehouse_id', event.target.value)
                                }
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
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
                                <p className="mt-1 text-xs text-red-600">
                                    {form.errors.warehouse_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Sales Date
                            </label>

                            <input
                                type="date"
                                value={form.data.sales_date}
                                onChange={(event) =>
                                    form.setData('sales_date', event.target.value)
                                }
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                            />

                            {form.errors.sales_date && (
                                <p className="mt-1 text-xs text-red-600">
                                    {form.errors.sales_date}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Item Search */}
                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900">
                        Add Items
                    </h2>

                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Search item number or description
                    </label>

                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Enter at least 2 characters..."
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />

                    {searchLoading && (
                        <p className="mt-2 text-xs text-gray-500">
                            Searching items...
                        </p>
                    )}

                    {searchError && (
                        <p className="mt-2 text-sm text-red-600">
                            {searchError}
                        </p>
                    )}

                    {searchResults.length > 0 && (
                        <div className="mt-2 overflow-hidden rounded-md border border-gray-200">
                            {searchResults.map((item) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    onClick={() => addItem(item)}
                                    className="flex w-full flex-col gap-1 border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {item.item_number} - {item.description}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Selling: {formatCurrency(item.selling_price)} / {item.selling_uom.code}
                                            {' · '}
                                            Purchase: {formatCurrency(item.purchase_price)} / {item.purchase_uom.code}
                                        </p>
                                    </div>

                                    <span className="text-xs font-medium text-blue-600">
                                        Add item
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {search.trim().length >= 2 &&
                        !searchLoading &&
                        !searchError &&
                        searchResults.length === 0 && (
                            <p className="mt-2 text-sm text-gray-500">
                                No matching items with an applicable price were found.
                            </p>
                        )}

                    {form.errors.items && (
                        <p className="mt-2 text-sm text-red-600">
                            {form.errors.items}
                        </p>
                    )}
                </section>

                {/* Sales Items */}
                <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-200 px-5 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Sales Items
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {form.data.items.length} item(s) added
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                                        Item
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                                        UOM
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        Quantity
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        Unit Price
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        Discount
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-500">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {form.data.items.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-sm text-gray-500"
                                        >
                                            Search and add items to this sales order.
                                        </td>
                                    </tr>
                                ) : (
                                    form.data.items.map((line, index) => {
                                        const details = lineDetails[line.item_id];
                                        const unitPrice = Number(details?.unit_price ?? 0);
                                        const grossAmount =
                                            Number(line.quantity || 0) * unitPrice;
                                        const discount = Number(line.discount_amount || 0);
                                        const lineTotal = grossAmount - discount;

                                        return (
                                            <tr key={line.item_id}>
                                                <td className="px-4 py-4">
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {details?.description}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {details?.item_number}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <select
                                                        value={String(line.uom_id)}
                                                        onChange={(event) =>
                                                            updateUom(index, event.target.value)
                                                        }
                                                        className="rounded-md border border-gray-300 px-2 py-2 text-sm"
                                                    >
                                                        {details && (
                                                            <>
                                                                <option value={details.selling_uom.id}>
                                                                    {details.selling_uom.code}
                                                                </option>

                                                                {details.purchase_uom.id !== details.selling_uom.id && (
                                                                    <option value={details.purchase_uom.id}>
                                                                        {details.purchase_uom.code}
                                                                    </option>
                                                                )}
                                                            </>
                                                        )}
                                                    </select>
                                                </td>

                                                <td className="px-4 py-4 text-right">
                                                    <input
                                                        type="number"
                                                        min="0.0001"
                                                        step="0.0001"
                                                        value={line.quantity}
                                                        onChange={(event) =>
                                                            updateLine(index, {
                                                                quantity: event.target.value,
                                                            })
                                                        }
                                                        className="w-28 rounded-md border border-gray-300 px-2 py-2 text-right text-sm"
                                                    />

                                                    {form.errors[`items.${index}.quantity`] && (
                                                        <p className="mt-1 text-xs text-red-600">
                                                            {form.errors[`items.${index}.quantity`]}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                    {formatCurrency(unitPrice)}
                                                </td>

                                                <td className="px-4 py-4 text-right">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={line.discount_amount}
                                                        onChange={(event) =>
                                                            updateLine(index, {
                                                                discount_amount: event.target.value,
                                                            })
                                                        }
                                                        className="w-28 rounded-md border border-gray-300 px-2 py-2 text-right text-sm"
                                                    />
                                                </td>

                                                <td className="px-4 py-4 text-right text-sm font-medium text-gray-900">
                                                    {formatCurrency(lineTotal)}
                                                </td>

                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLine(index)}
                                                        className="text-sm font-medium text-red-600 hover:text-red-800"
                                                    >
                                                        Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Notes and Totals */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Notes
                        </h2>

                        <textarea
                            value={form.data.notes}
                            onChange={(event) =>
                                form.setData('notes', event.target.value)
                            }
                            rows={4}
                            placeholder="Optional sales order notes..."
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />

                        {form.errors.notes && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.notes}
                            </p>
                        )}
                    </section>

                    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Order Summary
                        </h2>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>

                            <div className="flex justify-between text-gray-600">
                                <span>Discount</span>
                                <span>-{formatCurrency(totalDiscount)}</span>
                            </div>

                            <div className="flex justify-between text-gray-600">
                                <span>VAT</span>
                                <span>Calculated by server on save</span>
                            </div>

                            <div className="border-t border-gray-200 pt-3">
                                <div className="flex justify-between text-lg font-semibold text-gray-900">
                                    <span>Estimated Total</span>
                                    <span>{formatCurrency(estimatedTotal)}</span>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500">
                                Final tax amounts and totals are calculated
                                using the applicable tax configuration when
                                the sales order is saved.
                            </p>
                        </div>
                    </section>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <Link
                        href="/admin/sales"
                        className="rounded-md border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={
                            form.processing ||
                            form.data.items.length === 0 ||
                            !form.data.warehouse_id
                        }
                        className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {form.processing ? 'Saving...' : 'Create Draft Sale'}
                    </button>
                </div>
            </form>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Sales Orders',
            href: '/admin/sales',
        },
        {
            title: 'Create Sales Order',
            href: '/admin/sales/create',
        },
    ],
};