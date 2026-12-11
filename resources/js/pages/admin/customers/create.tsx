import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, useState  } from 'react';

interface PriceType {
    id: number;
    code: string;
    name: string;
}

interface PaymentTerm {
    id: number;
    code: string;
    name: string;
    days: number;
}

interface CreateProps {
    priceTypes: PriceType[];
    paymentTerms: PaymentTerm[];
}

export default function Create({
    priceTypes,
    paymentTerms,
}: CreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        customer_code: '',
        name: '',
        contact_person: '',
        phone: '',
        email: '',
        tax_number: '',
        address: '',
        price_type_id: '',
        payment_term_id: '',
        credit_enabled: false,
        credit_limit: '',
        latitude: '',
        longitude: '',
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

        post('/admin/customers', {
            forceFormData: true,
        });
    }

    function handleCreditToggle(enabled: boolean) {
        setData((previousData) => ({
            ...previousData,
            credit_enabled: enabled,
            credit_limit: enabled ? previousData.credit_limit : '',
        }));
    }

    return (
        <>
            <Head title="Create Customer" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Create Customer
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Add a new customer to your master list.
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
                                Enter the customer details and contact information below.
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
                                            event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 30)
                                        )
                                    }
                                    required
                                    maxLength={10}
                                    autoComplete="off"
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm uppercase outline-none focus:border-primary"
                                    placeholder="e.g. CUST001"
                                />

                                {errors.customer_code && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.customer_code}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="name" className="mb-2 block text-sm font-medium">
                                    Customer / Business Name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData('name', event.target.value)
                                    }
                                    required
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                    placeholder="Enter customer or business name"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="contact_person" className="mb-2 block text-sm font-medium">
                                    Contact Person
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    id="contact_person"
                                    type="text"
                                    value={data.contact_person}
                                    onChange={(event) =>
                                        setData('contact_person', event.target.value)
                                    }
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                    placeholder="Enter contact person"
                                />

                                {errors.contact_person && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.contact_person}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="phone" className="mb-2 block text-sm font-medium">
                                    Contact Number
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    id="phone"
                                    type="text"
                                    value={data.phone}
                                    onChange={(event) =>
                                        setData('phone', event.target.value)
                                    }
                                    maxLength={30}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                    placeholder="Enter contact number"
                                />

                                {errors.phone && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                                    Email Address
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(event) =>
                                        setData('email', event.target.value)
                                    }
                                    maxLength={150}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                    placeholder="Enter email address"
                                />

                                {errors.email && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="latitude"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Latitude
                                        <span className="ml-1 font-normal text-muted-foreground">
                                            (Optional)
                                        </span>
                                    </label>

                                    <input
                                        id="latitude"
                                        type="number"
                                        value={data.latitude}
                                        onChange={(event) =>
                                            setData('latitude', event.target.value)
                                        }
                                        min="-90"
                                        max="90"
                                        step="any"
                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                        placeholder="e.g. 14.5995000"
                                    />

                                    {errors.latitude && (
                                        <p className="mt-1 text-sm text-destructive">
                                            {errors.latitude}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="longitude"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Longitude
                                        <span className="ml-1 font-normal text-muted-foreground">
                                            (Optional)
                                        </span>
                                    </label>

                                    <input
                                        id="longitude"
                                        type="number"
                                        value={data.longitude}
                                        onChange={(event) =>
                                            setData('longitude', event.target.value)
                                        }
                                        min="-180"
                                        max="180"
                                        step="any"
                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                        placeholder="e.g. 120.9842000"
                                    />

                                    {errors.longitude && (
                                        <p className="mt-1 text-sm text-destructive">
                                            {errors.longitude}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="text-xs text-muted-foreground">
                                GPS coordinates can be used for future delivery planning and customer mapping.
                            </p>


                            <div>
                                <label htmlFor="tax_number" className="mb-2 block text-sm font-medium">
                                    TIN Number
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <input
                                    id="tax_number"
                                    type="text"
                                    value={data.tax_number}
                                    onChange={(event) =>
                                        setData('tax_number', event.target.value)
                                    }
                                    maxLength={50}
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                    placeholder="Enter TIN number"
                                />

                                {errors.tax_number && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.tax_number}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="address" className="mb-2 block text-sm font-medium">
                                    Address
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        (Optional)
                                    </span>
                                </label>

                                <textarea
                                    id="address"
                                    value={data.address}
                                    onChange={(event) =>
                                        setData('address', event.target.value)
                                    }
                                    rows={3}
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                                    placeholder="Enter complete customer address..."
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
                                Upload a photo of the customer's store or business establishment.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {photoPreview && (
                                <div className="overflow-hidden rounded-lg border">
                                    <img
                                        src={photoPreview}
                                        alt="Store preview"
                                        className="h-56 w-full object-cover"
                                    />
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="store_photo"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Upload Photo (Optional)
                                </label>

                                <input
                                    id="store_photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(event) =>
                                        handlePhotoChange(event.target.files?.[0] ?? null)
                                    }
                                    className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-medium hover:file:bg-muted/80"
                                />

                                {errors.store_photo && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.store_photo}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Accepted formats: JPG, PNG, WebP. Maximum file size: 5 MB.
                                </p>
                            </div>

                            {photoPreview && (
                                <button
                                    type="button"
                                    onClick={() => handlePhotoChange(null)}
                                    className="text-sm font-medium text-destructive hover:underline"
                                >
                                    Remove selected photo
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
                                Configure the customer's selling price type, payment terms, and credit settings.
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
                                    onChange={(event) =>
                                        setData('price_type_id', event.target.value)
                                    }
                                    required
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                >
                                    <option value="">Select selling price type</option>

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
                                    onChange={(event) =>
                                        setData('payment_term_id', event.target.value)
                                    }
                                    required
                                    className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                >
                                    <option value="">Select payment terms</option>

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

                            <div className="border-t pt-5">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <label htmlFor="credit_enabled" className="text-sm font-medium">
                                            Allow Credit Transactions
                                        </label>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Enable this option if the customer is authorized to purchase on credit.
                                        </p>
                                    </div>

                                    <input
                                        id="credit_enabled"
                                        type="checkbox"
                                        checked={data.credit_enabled}
                                        onChange={(event) =>
                                            handleCreditToggle(event.target.checked)
                                        }
                                        className="mt-1 h-4 w-4 cursor-pointer accent-primary"
                                    />
                                </div>

                                {errors.credit_enabled && (
                                    <p className="mt-1 text-sm text-destructive">
                                        {errors.credit_enabled}
                                    </p>
                                )}
                            </div>

                            {data.credit_enabled && (
                                <div>
                                    <label htmlFor="credit_limit" className="mb-2 block text-sm font-medium">
                                        Credit Limit
                                    </label>

                                    <input
                                        id="credit_limit"
                                        type="number"
                                        value={data.credit_limit}
                                        onChange={(event) =>
                                            setData('credit_limit', event.target.value)
                                        }
                                        required
                                        min="0.01"
                                        step="0.01"
                                        className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-primary"
                                        placeholder="Enter maximum credit amount"
                                    />

                                    {errors.credit_limit && (
                                        <p className="mt-1 text-sm text-destructive">
                                            {errors.credit_limit}
                                        </p>
                                    )}

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Maximum outstanding credit allowed for this customer.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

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
                            {processing ? 'Creating...' : 'Create Customer'}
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
            title: 'Customers',
            href: '/admin/customers',
        },
        {
            title: 'Create Customer',
            href: '/admin/customers/create',
        },
    ],
};