<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_stocks', function (Blueprint $table) {
            $table->decimal('average_cost', 15, 4)
                ->default(0)
                ->after('reorder_level');

            $table->decimal('inventory_value', 18, 4)
                ->default(0)
                ->after('average_cost');
        });
    }

    public function down(): void
    {
        Schema::table('inventory_stocks', function (Blueprint $table) {
            $table->dropColumn([
                'average_cost',
                'inventory_value',
            ]);
        });
    }
};