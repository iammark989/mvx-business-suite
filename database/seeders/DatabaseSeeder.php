<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            PermissionSeeder::class,
            UomSeeder::class,
            PriceTypeSeeder::class,
            TaxConfigurationSeeder::class,
            PaymentMethodSeeder::class,
            PaymentTermSeeder::class,
        ]);
    }
}
