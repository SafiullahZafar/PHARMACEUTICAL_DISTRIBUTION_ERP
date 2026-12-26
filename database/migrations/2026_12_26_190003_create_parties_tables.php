<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parties', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('code', 32);
            $table->string('name');
            $table->string('party_type', 32)->default('wholesale'); // supplier, wholesale, pharmacy, hospital, clinic, sub_distributor, both
            $table->boolean('is_supplier')->default(false);
            $table->boolean('is_customer')->default(false);
            $table->string('phone', 32)->nullable();
            $table->string('email')->nullable();
            $table->string('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('territory', 100)->nullable();
            $table->foreignId('assigned_rep_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('credit_limit', 18, 2)->default(0);
            $table->unsignedInteger('payment_terms_days')->default(0);
            $table->unsignedInteger('min_shelf_life_days')->default(30);
            $table->string('drug_license_no', 64)->nullable();
            $table->string('tax_no', 64)->nullable();
            $table->boolean('is_verified')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'code']);
            $table->index(['company_id', 'is_customer', 'is_supplier']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parties');
    }
};

