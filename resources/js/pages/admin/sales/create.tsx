import { Head } from '@inertiajs/react';

interface CustomerOption {
    id: number;
    customer_code: string;
    name: string;
    credit_enabled: boolean;
    credit_limit: string;
    priceType: {
        id: number;
        code: string;
        name: string;
    } | null;
}

interface WarehouseOption {
    id: number;
    name: string;
}

interface CreateSalesProps {
    customers: CustomerOption[];
    warehouses: WarehouseOption[];
}

export default function Create({
    customers,
    warehouses,
}: CreateSalesProps) {
    return (
        <>
            <Head title="Create Sales Order" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Create Sales Order
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Prepare a sales order for your customer.
                    </p>
                </div>

                <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900">
                        Available Customers
                    </h2>

                    <p className="text-sm text-gray-600">
                        Customers loaded: {customers.length}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                        Warehouses loaded: {warehouses.length}
                    </p>
                </section>
            </div>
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