<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unserved_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('sale_id')
                ->constrained('sales')
                ->restrictOnDelete();

            $table->foreignId('sale_item_id')
                ->unique()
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

            // All quantities use the base selling UOM.
            $table->decimal('requested_quantity', 15, 4);

            $table->decimal('served_quantity', 15, 4)
                ->default(0);

            $table->decimal('unserved_quantity', 15, 4);

            // stock_shortage, customer_cancelled, other
            $table->string('reason_code', 50);

            // open, resolved, cancelled
            $table->string('status', 20)->default('open');

            $table->text('notes')->nullable();

            $table->foreignId('created_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('resolved_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('resolved_at')->nullable();

            $table->timestamps();

            $table->index(
                ['warehouse_id', 'item_id', 'status'],
                'unserved_items_stock_index'
            );

            $table->index(
                ['sale_id', 'status'],
                'unserved_items_sale_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('unserved_items');
    }
};