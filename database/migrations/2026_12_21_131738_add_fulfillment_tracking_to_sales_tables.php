<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales_items', function (Blueprint $table) {
            $table->decimal('fulfilled_quantity', 15, 4)
                ->default(0)
                ->after('line_total');
        });

        Schema::table('sales', function (Blueprint $table) {
            $table->string('fulfillment_status', 30)
                ->default('pending')
                ->after('status');

            $table->foreignId('closed_by')
                ->nullable()
                ->after('confirmed_at')
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('closed_at')
                ->nullable()
                ->after('closed_by');

            $table->index('fulfillment_status');    
        });
    }

    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropForeign(['closed_by']);

            $table->dropColumn([
                'fulfillment_status',
                'closed_by',
                'closed_at',
            ]);
        });

        Schema::table('sales_items', function (Blueprint $table) {
            $table->dropColumn('fulfilled_quantity');
        });
    }
};