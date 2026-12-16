<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
{
    Schema::table('sales', function (Blueprint $table) {
        $table->foreignId('price_type_id')
            ->nullable()
            ->after('customer_id')
            ->constrained('price_types')
            ->restrictOnDelete();
    });
}

public function down(): void
{
    Schema::table('sales', function (Blueprint $table) {
        $table->dropForeign(['price_type_id']);
        $table->dropColumn('price_type_id');
    });
}
};
