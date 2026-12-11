import { Head, Link, usePage } from '@inertiajs/react';

type Customer = {
    id: number;
    customer_code: string;
    name: string;
    contact_person: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    tax_number: string | null;
    store_photo_path: string | null;
    price_type: {
        id: number;
        code: string;
        name: string;
    } | null;
    payment_term: {
        id: number;
        code: string;
        name: string;
        days: number;
    } | null;
    credit_enabled: boolean;
    credit_limit: string | number;
    latitude: string | number | null;
    longitude: string | number | null;
    is_active: boolean;
    created_at: string;
};

type PageProps = {
    customer: Customer;
    auth: {
        permissions: string[];
    };
};

function Detail({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div>
            <p className="text-xs font-medium text-muted-foreground">
                {label}
            </p>
            <p className="mt-1 text-sm font-medium">
                {value || '—'}
            </p>
        </div>
    );
}

export default function Show({ customer }: PageProps) {
    const { auth } = usePage<PageProps>().props;

    const canUpdate = auth.permissions?.includes('customers.update');

    const hasCoordinates =
        customer.latitude !== null &&
        customer.latitude !== '' &&
        customer.longitude !== null &&
        customer.longitude !== '';

    const latitude = Number(customer.latitude);
    const longitude = Number(customer.longitude);

    const validCoordinates =
        hasCoordinates &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180;

    const mapUrl = validCoordinates
        ? `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.005}%2C${latitude - 0.005}%2C${longitude + 0.005}%2C${latitude + 0.005}&layer=mapnik&marker=${latitude}%2C${longitude}`
        : null;

    const googleMapsUrl = validCoordinates
        ? `https://www.google.com/maps?q=${latitude},${longitude}`
        : null;

    const creditLimit = Number(customer.credit_limit || 0);

    return (
        <>
            <Head title={`Customer - ${customer.name}`} />

            <div className="space-y-6 p-4">
                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Customer Details
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            View customer information and business details.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Link
                            href="/admin/customers"
                            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Back
                        </Link>

                        {canUpdate && (
                            <Link
                                href={`/admin/customers/${customer.id}/edit`}
                                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
                            >
                                Edit Customer
                            </Link>
                        )}
                    </div>
                </div>

                {/* Customer Profile */}
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="grid gap-6 p-6 md:grid-cols-[260px_1fr]">
                        <div className="overflow-hidden rounded-lg border bg-muted">
                            {customer.store_photo_path ? (
                                <img
                                    src={`/storage/${customer.store_photo_path}`}
                                    alt={`${customer.name} store`}
                                    className="h-56 w-full object-cover md:h-full md:min-h-56"
                                />
                            ) : (
                                <div className="flex h-56 items-center justify-center text-sm text-muted-foreground md:h-full md:min-h-56">
                                    No store photo available
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col justify-center">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                                    {customer.customer_code}
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        customer.is_active
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                    }`}
                                >
                                    {customer.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <h2 className="mt-4 text-2xl font-semibold">
                                {customer.name}
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                {customer.contact_person
                                    ? `Contact Person: ${customer.contact_person}`
                                    : 'No contact person specified'}
                            </p>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <Detail
                                    label="Phone Number"
                                    value={customer.phone}
                                />
                                <Detail
                                    label="Email Address"
                                    value={customer.email}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contact Information */}
                <div className="rounded-xl border bg-card p-6">
                    <div className="mb-6">
                        <h2 className="font-semibold">
                            Contact Information
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Customer contact and business address.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <Detail
                            label="Customer Code"
                            value={customer.customer_code}
                        />
                        <Detail
                            label="Customer Name"
                            value={customer.name}
                        />
                        <Detail
                            label="Contact Person"
                            value={customer.contact_person}
                        />
                        <Detail
                            label="Phone Number"
                            value={customer.phone}
                        />
                        <Detail
                            label="Email Address"
                            value={customer.email}
                        />
                        <Detail
                            label="Tax Number"
                            value={customer.tax_number}
                        />
                        <div className="sm:col-span-2 lg:col-span-3">
                            <Detail
                                label="Business Address"
                                value={customer.address}
                            />
                        </div>
                    </div>
                </div>

                {/* Commercial Settings */}
                <div className="rounded-xl border bg-card p-6">
                    <div className="mb-6">
                        <h2 className="font-semibold">
                            Commercial Settings
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Customer pricing, payment terms, and credit configuration.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <Detail
                            label="Selling Price Type"
                            value={
                                customer.price_type
                                    ? `${customer.price_type.name} (${customer.price_type.code})`
                                    : null
                            }
                        />

                        <Detail
                            label="Payment Terms"
                            value={
                                customer.payment_term
                                    ? `${customer.payment_term.name} (${customer.payment_term.days} days)`
                                    : null
                            }
                        />

                        <Detail
                            label="Credit Transactions"
                            value={customer.credit_enabled ? 'Enabled' : 'Disabled'}
                        />

                        <Detail
                            label="Credit Limit"
                            value={
                                creditLimit.toLocaleString('en-PH', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })
                            }
                        />
                    </div>
                </div>

                {/* Business Location */}
                <div className="rounded-xl border bg-card p-6">
                    <div className="mb-6">
                        <h2 className="font-semibold">
                            Business Location
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Customer GPS coordinates and map location.
                        </p>
                    </div>

                    {validCoordinates && mapUrl ? (
                        <div className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Detail
                                    label="Latitude"
                                    value={latitude.toFixed(7)}
                                />
                                <Detail
                                    label="Longitude"
                                    value={longitude.toFixed(7)}
                                />
                            </div>

                            <div className="overflow-hidden rounded-lg border">
                                <iframe
                                    title={`Map location of ${customer.name}`}
                                    src={mapUrl}
                                    className="h-72 w-full"
                                    loading="lazy"
                                />
                            </div>

                            <a
                                href={googleMapsUrl ?? '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex text-sm font-medium text-primary hover:underline"
                            >
                                Open location in Google Maps
                            </a>
                        </div>
                    ) : (
                        <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed p-6 text-center">
                            <div>
                                <p className="text-sm font-medium">
                                    No location coordinates available
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Add the customer's latitude and longitude through the Edit Customer page to display the map.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Customers',
            href: '/admin/customers',
        },
        {
            title: 'Customer Details',
            href: `/admin/customers/${window.location.pathname.split('/')[3]}`,
        },
    ],
};