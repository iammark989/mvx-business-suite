<?php

namespace Database\Seeders;

use App\Models\PaymentMethod;
use Illuminate\Database\Seeder;

class PaymentMethodSeeder extends Seeder
{
    public function run(): void
    {
        $methods = [
            ['code' => 'CASH', 'name' => 'Cash'],
            ['code' => 'BANK', 'name' => 'Bank Transfer'],
            ['code' => 'CHEQUE', 'name' => 'Cheque'],
            ['code' => 'CARD', 'name' => 'Credit Card'],
            ['code' => 'OTHER', 'name' => 'Other'],
        ];

        foreach ($methods as $method) {
            PaymentMethod::updateOrCreate(
                ['code' => $method['code']],
                [...$method, 'is_active' => true]
            );
        }
    }
}