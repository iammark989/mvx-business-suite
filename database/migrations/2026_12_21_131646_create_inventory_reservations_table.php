<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_reservations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('sale_id')
                ->constrained('sales')
                ->restrictOnDelete();

            $table->foreignId('sale_item_id')
                ->constrained('sales_items')
                ->restrictOnDelete();

            $table->foreignId('item_id')
                ->constrained('items')
                ->restrictOnDelete();

            $table->foreignId('warehouse_id')
                ->constrained('warehouses')
                ->restrictOnDelete();

            $table->foreignId('base_uom_id')
                ->constrained('uoms')
                ->restrictOnDelete();

            // Always in the item's base selling UOM.
            $table->decimal('quantity', 15, 4);

            // active, consumed, released, reconciliation_required
            $table->string('status', 30)->default('active');

            $table->timestamp('reserved_at')->nullable();
            $table->timestamp('released_at')->nullable();
            $table->timestamp('consumed_at')->nullable();

            $table->foreignId('reserved_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(
                ['warehouse_id', 'item_id', 'status'],
                'inventory_reservations_stock_index'
            );

            $table->index(
                ['sale_id', 'status'],
                'inventory_reservations_sale_index'
            );

            $table->index(
                ['sale_item_id', 'status'],
                'inventory_reservations_item_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_reservations');
    }
};