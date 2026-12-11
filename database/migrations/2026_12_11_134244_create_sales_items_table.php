<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('sale_id')
                ->constrained('sales')
                ->cascadeOnDelete();

            $table->foreignId('item_id')
                ->constrained('items')
                ->restrictOnDelete();

            // Historical item information
            $table->string('item_number', 7);
            $table->string('description', 255);

            // Selected selling UOM
            $table->foreignId('uom_id')
                ->constrained('uoms')
                ->restrictOnDelete();

            $table->decimal('quantity', 15, 4);

            // Number of base selling units per selected UOM
            $table->decimal('uom_conversion', 15, 4)->default(1);

            // Price per selected UOM
            $table->decimal('unit_price', 15, 4);

            $table->decimal('discount_amount', 15, 2)->default(0);

            $table->decimal('tax_amount', 15, 2)->default(0);

            $table->decimal('line_total', 15, 2);

            $table->timestamps();

            $table->index(['sale_id', 'item_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_items');
    }
};