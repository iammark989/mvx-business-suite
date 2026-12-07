<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        
    Schema::create('goods_receipt_items', function (Blueprint $table) {
        $table->id();

        $table->foreignId('goods_receipt_id')
            ->constrained('goods_receipts')
            ->cascadeOnDelete();

        $table->foreignId('purchase_order_item_id')
            ->constrained('purchase_order_items')
            ->restrictOnDelete();

        $table->foreignId('item_id')
            ->constrained('items')
            ->restrictOnDelete();

        // Item snapshots
        $table->string('item_number', 7);
        $table->string('description');

        $table->foreignId('uom_id')
            ->constrained('uoms')
            ->restrictOnDelete();

        // Quantity received in the PO line's UOM
        $table->decimal('quantity_received', 15, 4);

        // Conversion to the item's stock base UOM
        $table->decimal('uom_conversion', 15, 4);

        // Quantity converted to stock base UOM
        $table->decimal('stock_quantity', 15, 4);

        // PO line cost snapshot
        $table->decimal('unit_cost', 15, 4);

        $table->timestamps();

        $table->unique(
            ['goods_receipt_id', 'purchase_order_item_id'],
            'goods_receipt_items_receipt_po_item_unique'
        );
    });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('goods_receipt_items');
    }
};