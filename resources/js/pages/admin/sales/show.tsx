import { Head, Link } from '@inertiajs/react';

interface Customer {
    id: number;
    customer_code: string;
    name: string;
}

interface Warehouse {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
}

interface Uom {
    id: number;
    code: string;
    name: string;
}

interface SaleItem {
    id: number;
    item_number: string;
    description: string;
    quantity: string;
    uom_conversion: string;
    unit_price: string;
    discount_amount: string;
    tax_classification: string | null;
    tax_rate: string;
    taxable_amount: string;
    tax_amount: string;
    line_total: string;
    uom: Uom | null;
    voided_at: string | null;
    void_reason: string | null;
    voider: User | null;
}

interface Sale {
    id: number;
    sales_number: string;
    sales_date: string;
    status: string;
    subtotal: string;
    discount_amount: string;
    tax_amount: string;
    grand_total: string;
    notes: string | null;
    confirmed_at: string | null;
    customer: Customer | null;
    warehouse: Warehouse | null;
    creator: User | null;
    confirmer: User | null;
    items: SaleItem[];
}

interface Props {
    sale: Sale;
}

const formatCurrency = (value: string | number) => {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(Number(value || 0));
};

const formatDate = (value: string) => {
    if (!value) return '-';

    const dateOnly = value.substring(0, 10);
    const [year, month, day] = dateOnly.split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

const formatDateTime = (value: string | null) => {
    if (!value) return '-';

    return new Date(value).toLocaleString('en-PH', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
};

const statusClasses = (status: string) => {
    switch (status) {
        case 'confirmed':
            return 'bg-green-100 text-green-700';
        case 'cancelled':
            return 'bg-red-100 text-red-700';
        case 'draft':
            return 'bg-yellow-100 text-yellow-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
};

export default function Show({ sale }: Props) {
    const activeItems = sale.items.filter((item) => !item.voided_at);
    const voidedItems = sale.items.filter((item) => item.voided_at);

    return (
        <>
            <Head title={`Sales Order - ${sale.sales_number}`} />

            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900">
                            Sales Order Details
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            View sales order information and item details.
                        </p>
                    </div>

                    <Link
                        href="/admin/sales"
                        className="inline-flex items-center justify-center rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Back to Sales
                    </Link>
                </div>

                {/* Sales Information */}
                <div className="rounded-lg border border-gray-200 bg-white p-6">
                    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                            <p className="text-sm text-gray-500">
                                Sales Number
                            </p>
                            <h2 className="mt-1 text-xl font-semibold text-gray-900">
                                {sale.sales_number}
                            </h2>
                        </div>

                        <span
                            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClasses(sale.status)}`}
                        >
                            {sale.status}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Sales Date
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {formatDate(sale.sales_date)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Customer
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {sale.customer?.name ?? '-'}
                            </p>
                            <p className="text-xs text-gray-500">
                                {sale.customer?.customer_code ?? ''}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Warehouse
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {sale.warehouse?.name ?? '-'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Created By
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {sale.creator?.name ?? '-'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Confirmed By
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {sale.confirmer?.name ?? '-'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-medium uppercase text-gray-500">
                                Confirmed At
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-900">
                                {formatDateTime(sale.confirmed_at)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h2 className="font-semibold text-gray-900">
                            Sales Items
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {activeItems.length} active item(s)
                            {voidedItems.length > 0 &&
                                ` · ${voidedItems.length} voided item(s)`}
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                                        Item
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
                                        Taxable Amount
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        VAT
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                                        Line Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 bg-white">
                                {sale.items.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-8 text-center text-sm text-gray-500"
                                        >
                                            No sales items found.
                                        </td>
                                    </tr>
                                ) : (
                                    sale.items.map((item) => (
                                        <tr
                                            key={item.id}
                                            className={
                                                item.voided_at
                                                    ? 'bg-gray-50 text-gray-400'
                                                    : ''
                                            }
                                        >
                                            <td className="px-4 py-4">
                                                <p
                                                    className={`text-sm font-medium ${item.voided_at ? 'line-through' : 'text-gray-900'}`}
                                                >
                                                    {item.description}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {item.item_number}
                                                </p>

                                                {item.voided_at && (
                                                    <div className="mt-2 text-xs text-red-600">
                                                        <span className="font-semibold">
                                                            Voided
                                                        </span>
                                                        {item.voider?.name &&
                                                            ` by ${item.voider.name}`}
                                                        {item.void_reason &&
                                                            ` — ${item.void_reason}`}
                                                    </div>
                                                )}

                                                {!item.voided_at && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {item.tax_classification ??
                                                            'No classification'}{' '}
                                                        · {item.tax_rate}% 
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                {Number(item.quantity).toLocaleString(
                                                    'en-PH',
                                                )}{' '}
                                                {item.uom?.code ?? ''}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                {formatCurrency(item.unit_price)}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                {formatCurrency(
                                                    item.discount_amount,
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                {formatCurrency(
                                                    item.taxable_amount,
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm text-gray-700">
                                                {formatCurrency(item.tax_amount)}
                                            </td>

                                            <td className="px-4 py-4 text-right text-sm font-medium text-gray-900">
                                                {formatCurrency(item.line_total)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                    <div className="w-full space-y-3 rounded-lg border border-gray-200 bg-white p-6 sm:max-w-md">
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Subtotal</span>
                            <span>{formatCurrency(sale.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Discount</span>
                            <span>
                                -{formatCurrency(sale.discount_amount)}
                            </span>
                        </div>

                        <div className="flex justify-between text-sm text-gray-600">
                            <span>VAT Included</span>
                            <span>{formatCurrency(sale.tax_amount)}</span>
                        </div>

                        <div className="border-t border-gray-200 pt-3">
                            <div className="flex justify-between text-lg font-semibold text-gray-900">
                                <span>Grand Total</span>
                                <span>{formatCurrency(sale.grand_total)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                {sale.notes && (
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <h2 className="font-semibold text-gray-900">Notes</h2>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                            {sale.notes}
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}