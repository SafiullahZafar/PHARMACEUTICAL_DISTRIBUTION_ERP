<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recall_cases', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('recall_number', 64);
            $table->foreignId('lot_id')->constrained('lots')->cascadeOnDelete();
            $table->string('reason');
            $table->string('status', 24)->default('active'); // active, closed
            $table->decimal('company_held_qty', 18, 4)->default(0);
            $table->decimal('buyer_outstanding_qty', 18, 4)->default(0);
            $table->foreignId('initiated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('closed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
            $table->unique(['company_id', 'recall_number']);
        });

        Schema::create('recall_impacts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recall_case_id')->constrained('recall_cases')->cascadeOnDelete();
            $table->foreignId('party_id')->nullable()->constrained('parties')->nullOnDelete();
            $table->string('location_label');
            $table->string('impact_type', 32); // warehouse, in_transit, customer
            $table->decimal('qty_affected', 18, 4);
            $table->decimal('qty_recovered', 18, 4)->default(0);
            $table->timestamp('acknowledged_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recall_impacts');
        Schema::dropIfExists('recall_cases');
    }
};

