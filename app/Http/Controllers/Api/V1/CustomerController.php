<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class CustomerController extends Controller
{
    /**
     * Display a searchable list of customers.
     */
    public function index(Request $request)
    {
        Gate::authorize('customers.view');

        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $search = trim($validated['search'] ?? '');

        $customers = Customer::query()
            ->with([
                'priceType:id,code,name',
                'paymentTerm:id,code,name,days',
            ])
            ->where('is_active', true)
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('customer_code', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('contact_person', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate($validated['per_page'] ?? 15);

        return response()->json([
            'data' => $customers->getCollection()->map(function ($customer) {
                return [
                    'id' => $customer->id,
                    'customer_code' => $customer->customer_code,
                    'name' => $customer->name,
                    'contact_person' => $customer->contact_person,
                    'phone' => $customer->phone,
                    'email' => $customer->email,
                    'price_type' => $customer->priceType,
                    'payment_term' => $customer->paymentTerm,
                    'credit_enabled' => $customer->credit_enabled,
                    'is_active' => $customer->is_active,
                ];
            }),
            'meta' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ],
        ]);
    }


    /**
     * Display customer details.
     */
    public function show(Customer $customer)
    {
        Gate::authorize('customers.view');

        // Do not expose inactive customers through the API.
        abort_unless($customer->is_active, 404);

        $customer->load([
            'priceType:id,code,name',
            'paymentTerm:id,code,name,days',
        ]);

        return response()->json([
            'data' => [
                'id' => $customer->id,
                'customer_code' => $customer->customer_code,
                'name' => $customer->name,
                'contact_person' => $customer->contact_person,
                'phone' => $customer->phone,
                'email' => $customer->email,
                'address' => $customer->address,
                'tax_number' => $customer->tax_number,
                'price_type' => $customer->priceType,
                'payment_term' => $customer->paymentTerm,
                'credit_enabled' => $customer->credit_enabled,
                'latitude' => $customer->latitude,
                'longitude' => $customer->longitude,
                'store_photo_url' => $customer->store_photo_path
                    ? Storage::disk('public')->url($customer->store_photo_path)
                    : null,
            ],
        ]);
    }


    /**
     * Display customer credit configuration.
     */
    public function credit(Customer $customer)
    {
        Gate::authorize('customers.view-credit');

        abort_unless($customer->is_active, 404);

        $customer->load('paymentTerm:id,code,name,days');

        return response()->json([
            'data' => [
                'customer_id' => $customer->id,
                'customer_code' => $customer->customer_code,
                'customer_name' => $customer->name,
                'credit_enabled' => $customer->credit_enabled,
                'credit_limit' => $customer->credit_enabled
                    ? $customer->credit_limit
                    : '0.00',
                'payment_term' => $customer->paymentTerm,
            ],
        ]);
    }


}