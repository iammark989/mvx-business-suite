<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->string('customer_code', 30)->unique()->after('id');
            $table->string('name', 150);
            $table->string('contact_person', 150)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email', 150)->nullable();
            $table->text('address')->nullable();
            $table->string('tax_number', 50)->nullable();

            $table->foreignId('price_type_id')
                ->constrained('price_types')
                ->restrictOnDelete();

            $table->foreignId('payment_term_id')
                ->constrained('payment_terms')
                ->restrictOnDelete();

            $table->boolean('credit_enabled')->default(false);
            $table->decimal('credit_limit', 15, 2)->default(0);

            $table->boolean('is_active')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropForeign(['price_type_id']);
            $table->dropForeign(['payment_term_id']);

            $table->dropUnique(['customer_code']);

            $table->dropColumn([
                'customer_code',
                'name',
                'contact_person',
                'phone',
                'email',
                'address',
                'tax_number',
                'price_type_id',
                'payment_term_id',
                'credit_enabled',
                'credit_limit',
                'is_active',
            ]);
        });
    }
};