<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;
use App\Models\Customer;
use App\Models\PaymentTerm;
use App\Models\PriceType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CustomerController extends Controller
{
    /**
     * Display the customer listing.
     */
    public function index(Request $request)
    {
        Gate::authorize('customers.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['active', 'inactive', 'all'])],
        ]);

        $search = $validated['search'] ?? '';
        $status = $validated['status'] ?? 'all';

        $customers = Customer::query()
            ->with([
                'priceType:id,code,name',
                'paymentTerm:id,code,name,days',
            ])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('customer_code', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($status !== 'all', function ($query) use ($status) {
                $query->where(
                    'is_active',
                    $status === 'active'
                );
            })
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/customers/index', [
            'customers' => $customers,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    /**
     * Display customer details.
     */
    public function show(Customer $customer)
    {
        Gate::authorize('customers.view');

        $customer->load([
            'priceType:id,code,name',
            'paymentTerm:id,code,name,days',
        ]);

        return Inertia::render('admin/customers/show', [
            'customer' => $customer,
        ]);
    }

    /**
     * Show the customer creation form.
     */
    public function create()
    {
        Gate::authorize('customers.create');

        $priceTypes = PriceType::query()
            ->where('is_active', true)
            ->where('code', '!=', 'PUR')
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        $paymentTerms = PaymentTerm::query()
            ->where('is_active', true)
            ->orderBy('days')
            ->get(['id', 'code', 'name', 'days']);

        return Inertia::render('admin/customers/create', [
            'priceTypes' => $priceTypes,
            'paymentTerms' => $paymentTerms,
        ]);
    }

    /**
     * Store a newly created customer.
     */
    public function store(Request $request)
    {
        Gate::authorize('customers.create');

        $request->merge([
            'customer_code' => strtoupper(
                trim($request->input('customer_code', ''))
            ),
        ]);

        $creditEnabled = $request->boolean('credit_enabled');

        $validated = $request->validate([
            'customer_code' => [
                'required',
                'string',
                'max:30',
                'unique:customers,customer_code',
            ],
            'name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('customers', 'name'),
            ],
            'contact_person' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:5000'],
            'tax_number' => ['nullable', 'string', 'max:50'],

            'price_type_id' => [
                'required',
                'integer',
                Rule::exists('price_types', 'id')
                    ->where(fn ($query) => $query
                        ->where('is_active', true)
                        ->where('code', '!=', 'PUR')),
            ],

            'payment_term_id' => [
                'required',
                'integer',
                Rule::exists('payment_terms', 'id')
                    ->where(fn ($query) => $query
                        ->where('is_active', true)),
            ],

            'store_photo' => [
                'nullable',
                'image',
                'mimes:jpeg,png,webp',
                'max:5120',
            ],

            'credit_enabled' => ['required', 'boolean'],

            'latitude' => [
                'nullable',
                'numeric',
                'between:-90,90',
            ],

            'longitude' => [
                'nullable',
                'numeric',
                'between:-180,180',
            ],

            'credit_limit' => $creditEnabled
                ? ['required', 'numeric', 'gt:0']
                : ['nullable', 'numeric', 'min:0'],
        ], [
            'price_type_id.exists' => 'Please select an active selling price type.',
            'payment_term_id.exists' => 'Please select an active payment term.',
            'credit_limit.gt' => 'Credit limit must be greater than zero when credit is enabled.',
        ]);

        $validated['credit_enabled'] = $creditEnabled;
        $validated['credit_limit'] = $creditEnabled
            ? $validated['credit_limit']
            : 0;

        $validated['is_active'] = true;

        if ($request->hasFile('store_photo')) {
            $validated['store_photo_path'] = $request
                ->file('store_photo')
                ->store('customers', 'public');
        }

        Customer::create($validated);

        return redirect()
            ->route('customers.index')
            ->with('success', 'Customer created successfully.');
    }

    /**
     * Show the customer edit form.
     */
    public function edit(Customer $customer)
    {
        Gate::authorize('customers.update');

        $priceTypes = PriceType::query()
            ->where(function ($query) use ($customer) {
                $query->where('is_active', true)
                    ->where('code', '!=', 'PUR')
                    ->orWhere('id', $customer->price_type_id);
            })
            ->orderBy('name')
            ->get(['id', 'code', 'name']);

        $paymentTerms = PaymentTerm::query()
            ->where('is_active', true)
            ->orWhere('id', $customer->payment_term_id)
            ->orderBy('days')
            ->get(['id', 'code', 'name', 'days']);

        return Inertia::render('admin/customers/edit', [
            'customer' => $customer,
            'priceTypes' => $priceTypes,
            'paymentTerms' => $paymentTerms,
        ]);
    }

    /**
     * Update an existing customer.
     */
    public function update(Request $request, Customer $customer)
    {
        Gate::authorize('customers.update');

        $request->merge([
            'customer_code' => strtoupper(
                trim($request->input('customer_code', ''))
            ),
        ]);

        $creditEnabled = $request->boolean('credit_enabled');

        $validated = $request->validate([
            'customer_code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('customers', 'customer_code')
                    ->ignore($customer->id),
            ],
            'name' => ['required', 'string', 'max:150', Rule::unique('customers', 'name')->ignore($customer->id),],
            'contact_person' => ['nullable', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:5000'],
            'tax_number' => ['nullable', 'string', 'max:50'],

            'price_type_id' => [
                'required',
                'integer',
                Rule::exists('price_types', 'id')
                    ->where(fn ($query) => $query
                        ->where('is_active', true)
                        ->where('code', '!=', 'PUR')),
            ],

            'payment_term_id' => [
                'required',
                'integer',
                Rule::exists('payment_terms', 'id')
                    ->where(fn ($query) => $query
                        ->where('is_active', true)),
            ],

            'store_photo' => [
                'nullable',
                'image',
                'mimes:jpeg,png,webp',
                'max:5120',
            ],

            'credit_enabled' => ['required', 'boolean'],

            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],

            'credit_limit' => $creditEnabled
                ? ['required', 'numeric', 'gt:0']
                : ['nullable', 'numeric', 'min:0'],
        ], [
            'price_type_id.exists' => 'Please select an active selling price type.',
            'payment_term_id.exists' => 'Please select an active payment term.',
            'credit_limit.gt' => 'Credit limit must be greater than zero when credit is enabled.',
        ]);

        $validated['credit_enabled'] = $creditEnabled;
        $validated['credit_limit'] = $creditEnabled
            ? $validated['credit_limit']
            : 0;

        if ($request->hasFile('store_photo')) {
            $newPhotoPath = $request
                ->file('store_photo')
                ->store('customers', 'public');

            if ($customer->store_photo_path) {
                Storage::disk('public')->delete($customer->store_photo_path);
            }

            $validated['store_photo_path'] = $newPhotoPath;
        }

        $customer->update($validated);

        return redirect()
            ->route('customers.index')
            ->with('success', 'Customer updated successfully.');
    }

    /**
     * Update customer activation status.
     */
    public function updateStatus(Request $request, Customer $customer)
    {
        Gate::authorize('customers.manage-status');

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $customer->update([
            'is_active' => $validated['is_active'],
        ]);

        return redirect()
            ->route('customers.index')
            ->with(
                'success',
                $validated['is_active']
                    ? 'Customer activated successfully.'
                    : 'Customer deactivated successfully.'
            );
    }
}