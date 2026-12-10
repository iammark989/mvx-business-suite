<?php

namespace Database\Seeders;

use App\Models\PaymentTerm;
use Illuminate\Database\Seeder;

class PaymentTermSeeder extends Seeder
{
    public function run(): void
    {
        $terms = [
            ['code' => 'COD', 'name' => 'Cash on Delivery', 'days' => 0],
            ['code' => 'NET7', 'name' => 'Net 7 Days', 'days' => 7],
            ['code' => 'NET15', 'name' => 'Net 15 Days', 'days' => 15],
            ['code' => 'NET30', 'name' => 'Net 30 Days', 'days' => 30],
            ['code' => 'NET45', 'name' => 'Net 45 Days', 'days' => 45],
            ['code' => 'NET60', 'name' => 'Net 60 Days', 'days' => 60],
        ];

        foreach ($terms as $term) {
            PaymentTerm::updateOrCreate(
                ['code' => $term['code']],
                [...$term, 'is_active' => true]
            );
        }
    }
}