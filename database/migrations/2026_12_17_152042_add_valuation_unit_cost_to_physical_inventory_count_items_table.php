<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('physical_inventory_count_items', function (Blueprint $table) {
            $table->decimal('valuation_unit_cost', 15, 4)
                ->nullable()
                ->after('variance_quantity');

            $table->boolean('is_included')
                ->default(false)
                ->after('valuation_unit_cost');
        });
    }

    public function down(): void
    {
        Schema::table('physical_inventory_count_items', function (Blueprint $table) {
            $table->dropColumn([
                'valuation_unit_cost',
                'is_included',
            ]);
        });
    }
};