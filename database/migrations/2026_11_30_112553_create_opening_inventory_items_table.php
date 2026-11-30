<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('opening_inventory_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('opening_inventory_id')
                ->constrained('opening_inventories')
                ->cascadeOnDelete();

            $table->foreignId('item_id')
                ->constrained('items')
                ->restrictOnDelete();

            $table->decimal('quantity', 15, 4);

            $table->timestamps();

            $table->unique(
                ['opening_inventory_id', 'item_id'],
                'opening_inventory_items_document_item_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('opening_inventory_items');
    }
};