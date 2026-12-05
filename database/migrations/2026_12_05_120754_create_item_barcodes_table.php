<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('item_barcodes', function (Blueprint $table) {
            $table->id();

            $table->foreignId('item_id')
                ->constrained('items')
                ->restrictOnDelete();

            $table->foreignId('uom_id')
                ->constrained('uoms')
                ->restrictOnDelete();

            $table->string('barcode', 100)->unique();

            $table->timestamps();

            $table->index(['item_id', 'uom_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('item_barcodes');
    }
};