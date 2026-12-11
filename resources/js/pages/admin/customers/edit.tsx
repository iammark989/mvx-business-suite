import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent,useState  } from 'react';

type Customer = {
    id: number;
    customer_code: string;
    name: string;
    contact_person: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    tax_number: string | null;
    price_type_id: number;
    payment_term_id: number;
    credit_enabled: boolean;
    credit_limit: string | number;
    latitude: string | number | null;
    longitude: string | number | null;
    store_photo_path: string | null;
};

type PriceType = {
    id: number;
    code: string;
    name: string;
};

type PaymentTerm = {
    id: number;
    code: string;
    name: string;
    days: number;
};

type PageProps = {
    customer: Customer;
    priceTypes: PriceType[];
    paymentTerms: PaymentTerm[];
};

export default function Edit({
    customer,
    priceTypes,
    paymentTerms,
}: PageProps) {
    const { data, setData, put, processing, errors } = useForm({
        customer_code: customer.customer_code,
        name: customer.name,
        contact_person: customer.contact_person ?? '',
        phone: customer.phone ?? '',
        email: customer.email ?? '',
        address: customer.address ?? '',
        tax_number: customer.tax_number ?? '',
        price_type_id: String(customer.price_type_id),
        payment_term_id: String(customer.payment_term_id),
        credit_enabled: customer.credit_enabled,
        credit_limit: String(customer.credit_limit ?? ''),
        latitude: customer.latitude == null ? '' : String(customer.latitude),
        longitude: customer.longitude == null ? '' : String(customer.longitude),
        store_photo: null as File | null,
    });

    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    function handlePhotoChange(file: File | null) {
        setData('store_photo', file);

        if (photoPreview) {
            URL.revokeObjectURL(photoPreview);
        }

        setPhotoPreview(file ? URL.createObjectURL(file) : null);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        put(`/admin/customers/${customer.id}`, {
            forceFormData: true,
        });
    }

    return (
        <>
            <Head title="Edit Customer" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Edit Customer
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Update customer information, pricing, and credit settings.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">

                    {/* Customer Information */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold">
                                Customer Information
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Update the customer's details and contact information.
                            </p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label htmlFor="customer_code" className="mb-2 block text-sm font-medium">
                                    Customer Code
                                </label>
                                <input
                                    id="customer_code"
                                    type="text"
                                    value={data.customer_code}
                                    onChange={(event) =>
                                        setData(
                                            'customer_code',
                                            event.target.value
                                                .toUpperCase()
                                                .replace(/[^A-Z0-9]/g, '')
                                                .slice(0, 30),
                                        )
                                    }
                                    required
                                    maxLength={10}
                                    autoComplete="off"
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm uppercase outline-none focus:border-primary"
                                />
                                {errors.customer_code && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.customer_code}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-medium">
                                    Customer Name
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    required
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="contact_person" className="mb-2 block text-sm font-medium">
                                    Contact Person <span className="font-normal text-muted-foreground">(Optional)</span>
                                </label>
                                <input
                                    id="contact_person"
                                    type="text"
                                    value={data.contact_person}
                                    onChange={(event) => setData('contact_person', event.target.value)}
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.contact_person && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.contact_person}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="phone" className="mb-2 block text-sm font-medium">
                                    Phone Number <span className="font-normal text-muted-foreground">(Optional)</span>
                                </label>
                                <input
                                    id="phone"
                                    type="text"
                                    value={data.phone}
                                    onChange={(event) => setData('phone', event.target.value)}
                                    maxLength={30}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                                    Email Address <span className="font-normal text-muted-foreground">(Optional)</span>
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="tax_number" className="mb-2 block text-sm font-medium">
                                    Tax Number <span className="font-normal text-muted-foreground">(Optional)</span>
                                </label>
                                <input
                                    id="tax_number"
                                    type="text"
                                    value={data.tax_number}
                                    onChange={(event) => setData('tax_number', event.target.value)}
                                    maxLength={50}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.tax_number && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.tax_number}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="address" className="mb-2 block text-sm font-medium">
                                    Address <span className="font-normal text-muted-foreground">(Optional)</span>
                                </label>
                                <textarea
                                    id="address"
                                    value={data.address}
                                    onChange={(event) => setData('address', event.target.value)}
                                    rows={3}
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                                />
                                {errors.address && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.address}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>


                    {/* Store / Company Photo */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold">Store / Company Photo</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                View or replace the customer's store or business photo.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {(photoPreview || customer.store_photo_path) && (
                                <div className="overflow-hidden rounded-lg border">
                                    <img
                                        src={
                                            photoPreview ??
                                            `/storage/${customer.store_photo_path}`
                                        }
                                        alt="Customer store"
                                        className="h-56 w-full object-cover"
                                    />
                                </div>
                            )}

                            {!photoPreview && !customer.store_photo_path && (
                                <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                                    No store photo uploaded.
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="store_photo"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Replace Store Photo
                                </label>

                                <input
                                    id="store_photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(event) =>
                                        handlePhotoChange(event.target.files?.[0] ?? null)
                                    }
                                    className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium"
                                />

                                {errors.store_photo && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.store_photo}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-muted-foreground">
                                    JPG, PNG, or WebP. Maximum size: 5 MB.
                                    Leave empty to retain the existing photo.
                                </p>
                            </div>

                            {photoPreview && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handlePhotoChange(null);
                                        const input = document.getElementById(
                                            'store_photo',
                                        ) as HTMLInputElement | null;

                                        if (input) input.value = '';
                                    }}
                                    className="text-sm font-medium text-destructive hover:underline"
                                >
                                    Cancel selected replacement
                                </button>
                            )}
                        </div>
                    </div>


                    {/* Customer Settings */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold">
                                Customer Settings
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Configure the customer's selling price type and payment terms.
                            </p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label htmlFor="price_type_id" className="mb-2 block text-sm font-medium">
                                    Selling Price Type
                                </label>
                                <select
                                    id="price_type_id"
                                    value={data.price_type_id}
                                    onChange={(event) => setData('price_type_id', event.target.value)}
                                    required
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                >
                                    <option value="">Select price type</option>
                                    {priceTypes.map((priceType) => (
                                        <option key={priceType.id} value={priceType.id}>
                                            {priceType.name} ({priceType.code})
                                        </option>
                                    ))}
                                </select>
                                {errors.price_type_id && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.price_type_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="payment_term_id" className="mb-2 block text-sm font-medium">
                                    Payment Terms
                                </label>
                                <select
                                    id="payment_term_id"
                                    value={data.payment_term_id}
                                    onChange={(event) => setData('payment_term_id', event.target.value)}
                                    required
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                >
                                    <option value="">Select payment term</option>
                                    {paymentTerms.map((term) => (
                                        <option key={term.id} value={term.id}>
                                            {term.name} ({term.days} days)
                                        </option>
                                    ))}
                                </select>
                                {errors.payment_term_id && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.payment_term_id}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border p-4">
                                <label className="flex cursor-pointer items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={data.credit_enabled}
                                        onChange={(event) => {
                                            const enabled = event.target.checked;
                                            setData('credit_enabled', enabled);

                                            if (!enabled) {
                                                setData('credit_limit', '');
                                            }
                                        }}
                                        className="mt-1 h-4 w-4 rounded border"
                                    />
                                    <span>
                                        <span className="block text-sm font-medium">
                                            Enable Credit Transactions
                                        </span>
                                        <span className="mt-1 block text-xs text-muted-foreground">
                                            Allow this customer to purchase on credit.
                                        </span>
                                    </span>
                                </label>

                                {errors.credit_enabled && (
                                    <p className="mt-2 text-sm text-destructive">
                                        {errors.credit_enabled}
                                    </p>
                                )}

                                {data.credit_enabled && (
                                    <div className="mt-4">
                                        <label htmlFor="credit_limit" className="mb-2 block text-sm font-medium">
                                            Credit Limit
                                        </label>
                                        <input
                                            id="credit_limit"
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            value={data.credit_limit}
                                            onChange={(event) => setData('credit_limit', event.target.value)}
                                            required
                                            className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                        />
                                        {errors.credit_limit && (
                                            <p className="mt-1 text-sm text-destructive">
                                                {errors.credit_limit}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* GPS Coordinates */}
                    <div className="rounded-xl border bg-card p-6">
                        <div className="mb-6">
                            <h2 className="font-semibold">
                                Location Coordinates
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Optional GPS coordinates for future delivery planning and mapping.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="latitude" className="mb-2 block text-sm font-medium">
                                    Latitude
                                </label>
                                <input
                                    id="latitude"
                                    type="number"
                                    step="any"
                                    min="-90"
                                    max="90"
                                    value={data.latitude}
                                    onChange={(event) => setData('latitude', event.target.value)}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.latitude && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.latitude}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="longitude" className="mb-2 block text-sm font-medium">
                                    Longitude
                                </label>
                                <input
                                    id="longitude"
                                    type="number"
                                    step="any"
                                    min="-180"
                                    max="180"
                                    value={data.longitude}
                                    onChange={(event) => setData('longitude', event.target.value)}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                                {errors.longitude && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.longitude}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href="/admin/customers"
                            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Updating...' : 'Update Customer'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        {
            title: 'Customers',
            href: '/admin/customers',
        },
        {
            title: 'Edit Customer',
            href: `/admin/customers/${window.location.pathname.split('/')[3]}/edit`,
        },
    ],
};