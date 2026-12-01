<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('physical_inventory_count_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('physical_inventory_count_id')
                ->constrained(
                    'physical_inventory_counts',
                    'id',
                    'pic_items_count_fk'
                )
                ->cascadeOnDelete();

            $table->foreignId('item_id')
                ->constrained()
                ->restrictOnDelete();

            // Stock quantity captured when physical count starts
            $table->decimal('system_quantity', 15, 4);

            // Actual quantity entered by the counting user
            $table->decimal('actual_quantity', 15, 4)->nullable();

            // Calculated by the system: actual - system
            $table->decimal('variance_quantity', 15, 4)->nullable();

            // Required when there is a stock discrepancy
            $table->text('remarks')->nullable();

            $table->timestamps();

            $table->unique(
                ['physical_inventory_count_id', 'item_id'],
                'physical_inventory_count_items_document_item_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('physical_inventory_count_items');
    }
};