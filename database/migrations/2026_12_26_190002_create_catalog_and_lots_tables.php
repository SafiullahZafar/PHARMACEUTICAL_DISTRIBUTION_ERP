<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('sku', 64);
            $table->string('name');
            $table->string('generic_name')->nullable();
            $table->string('brand_name')->nullable();
            $table->string('manufacturer_name')->nullable();
            $table->string('strength', 64)->nullable();
            $table->string('dosage_form', 64)->nullable();
            $table->string('base_unit', 32)->default('box');
            $table->string('pack_description')->nullable();
            $table->unsignedInteger('min_remaining_shelf_life_days')->default(30);
            $table->decimal('reorder_level', 18, 4)->default(0);
            $table->decimal('tax_rate', 6, 4)->default(0);
            $table->decimal('default_sale_price', 18, 4)->default(0);
            $table->string('storage_class', 32)->default('ambient'); // ambient, cold_chain, controlled
            $table->boolean('requires_prescription')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'sku']);
            $table->index(['company_id', 'name']);
        });

        Schema::create('pack_conversions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('unit_name', 32);
            $table->decimal('base_units_per_pack', 18, 4);
            $table->string('barcode', 128)->nullable();
            $table->boolean('is_saleable')->default(true);
            $table->timestamps();
            $table->unique(['product_id', 'unit_name']);
            $table->index(['company_id', 'barcode']);
        });

        Schema::create('lots', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('manufacturer_name');
            $table->string('batch_number', 64);
            $table->date('manufacture_date')->nullable();
            $table->date('expiry_date');
            $table->string('quality_status', 32)->default('quarantine'); // quarantine, released, rejected, recalled
            $table->boolean('is_recalled')->default(false);
            $table->timestamp('recalled_at')->nullable();
            $table->string('recall_reason')->nullable();
            $table->string('supplier_reference')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['company_id', 'product_id', 'manufacturer_name', 'batch_number'], 'lots_identity_unique');
            $table->index(['company_id', 'product_id', 'expiry_date', 'quality_status'], 'lots_fefo_idx');
        });

        Schema::create('cost_layers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('lot_id')->constrained('lots')->cascadeOnDelete();
            $table->foreignId('warehouse_id')->constrained('warehouses')->cascadeOnDelete();
            $table->foreignId('bin_id')->nullable()->constrained('bins')->nullOnDelete();
            $table->string('source_type', 64);
            $table->unsignedBigInteger('source_id');
            $table->dateTime('received_at');
            $table->decimal('unit_cost', 18, 4);
            $table->decimal('qty_received', 18, 4);
            $table->decimal('qty_remaining', 18, 4);
            $table->timestamps();
            $table->index(['company_id', 'product_id', 'lot_id', 'received_at'], 'cost_layers_fifo_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cost_layers');
        Schema::dropIfExists('lots');
        Schema::dropIfExists('pack_conversions');
        Schema::dropIfExists('products');
    }
};

