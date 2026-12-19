<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales_items', function (Blueprint $table) {
            // Tax information snapshot
            $table->string('tax_classification', 20)
                ->after('unit_price');

            $table->decimal('tax_rate', 8, 4)
                ->default(0)
                ->after('tax_classification');

            $table->decimal('taxable_amount', 15, 2)
                ->default(0)
                ->after('tax_rate');

            $table->foreignId('tax_configuration_id')
                ->nullable()
                ->after('taxable_amount')
                ->constrained('tax_configurations')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('sales_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('tax_configuration_id');

            $table->dropColumn([
                'tax_classification',
                'tax_rate',
                'taxable_amount',
            ]);
        });
    }
};