<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unserved_item_fulfillments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('unserved_item_id')
                ->constrained('unserved_items')
                ->restrictOnDelete();

            $table->foreignId('inventory_transaction_id')
                ->unique()
                ->constrained('inventory_transactions')
                ->restrictOnDelete();

            // Quantity in the base selling UOM.
            $table->decimal('quantity', 15, 4);

            // Equivalent quantity in the original sale item's selected UOM.
            $table->decimal('selected_uom_quantity', 15, 4);

            // Snapshot of the original sale item's UOM conversion.
            $table->decimal('uom_conversion', 15, 4);

            $table->foreignId('fulfilled_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->timestamp('fulfilled_at');

            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(
                ['unserved_item_id', 'fulfilled_at'],
                'unserved_item_fulfillments_history_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('unserved_item_fulfillments');
    }
};