<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Inter-branch stock transfers
        Schema::create('stock_transfers', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('from_branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('from_warehouse_id')->constrained('warehouses')->cascadeOnDelete();
            $table->foreignId('to_branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('to_warehouse_id')->constrained('warehouses')->cascadeOnDelete();
            $table->string('transfer_number', 64);
            $table->string('status', 32)->default('requested'); // requested, approved, in_transit, received, discrepancy
            $table->date('transfer_date');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['company_id', 'transfer_number']);
        });

        Schema::create('stock_transfer_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stock_transfer_id')->constrained('stock_transfers')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('lot_id')->constrained('lots')->cascadeOnDelete();
            $table->foreignId('cost_layer_id')->nullable()->constrained('cost_layers')->nullOnDelete();
            $table->decimal('qty_requested', 18, 4);
            $table->decimal('qty_dispatched', 18, 4)->default(0);
            $table->decimal('qty_received', 18, 4)->default(0);
            $table->decimal('unit_cost', 18, 4)->default(0);
            $table->timestamps();
        });

        // Wholesale Pricing & Discount Schemes
        Schema::create('price_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('name');
            $table->string('rule_type', 32); // contract, wholesale_tier, branch, volume_slab, bonus
            $table->foreignId('party_id')->nullable()->constrained('parties')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->decimal('min_qty', 18, 4)->default(1);
            $table->decimal('unit_price', 18, 4)->nullable();
            $table->decimal('discount_percent', 6, 2)->default(0);
            $table->decimal('bonus_qty', 18, 4)->default(0);
            $table->date('effective_from')->nullable();
            $table->date('effective_to')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Fleet & Live GPS Rider Tracking
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('registration_no', 64);
            $table->string('vehicle_type', 32)->default('van'); // bike, van, truck, cold_van
            $table->string('make_model')->nullable();
            $table->unsignedBigInteger('odometer_km')->default(0);
            $table->date('insurance_expires_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'registration_no']);
        });

        Schema::create('rider_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('rider_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('shipment_id')->nullable()->constrained('shipments')->nullOnDelete();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->decimal('accuracy_m', 8, 2)->nullable();
            $table->timestamp('recorded_at');
            $table->timestamps();
            $table->index(['company_id', 'rider_id', 'recorded_at']);
        });

        // Banking & Reconciliation
        Schema::create('bank_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('bank_name');
            $table->string('account_title');
            $table->string('account_number', 64);
            $table->decimal('current_balance', 18, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('bank_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('bank_account_id')->constrained('bank_accounts')->cascadeOnDelete();
            $table->date('tx_date');
            $table->string('tx_type', 24); // deposit, withdrawal, transfer
            $table->string('reference')->nullable();
            $table->string('description');
            $table->decimal('amount', 18, 2);
            $table->boolean('is_reconciled')->default(false);
            $table->timestamp('reconciled_at')->nullable();
            $table->timestamps();
        });

        // Field Sales & Doctor/Institution Visits
        Schema::create('field_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('rep_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('party_id')->nullable()->constrained('parties')->nullOnDelete();
            $table->string('institution_name');
            $table->date('visit_date');
            $table->string('outcome', 64)->default('scheduled'); // scheduled, completed, order_booked, follow_up
            $table->text('notes')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();
        });

        // HR, Attendance & Payroll
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('employee_code', 32);
            $table->string('full_name');
            $table->string('designation');
            $table->string('department')->nullable();
            $table->decimal('basic_salary', 18, 2)->default(0);
            $table->decimal('allowances', 18, 2)->default(0);
            $table->date('joined_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'employee_code']);
        });

        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->date('work_date');
            $table->string('status', 24)->default('present'); // present, absent, leave, half_day
            $table->time('check_in')->nullable();
            $table->time('check_out')->nullable();
            $table->timestamps();
            $table->unique(['employee_id', 'work_date']);
        });

        Schema::create('payroll_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('period_label', 32);
            $table->date('pay_date');
            $table->decimal('total_gross', 18, 2)->default(0);
            $table->decimal('total_net', 18, 2)->default(0);
            $table->string('status', 24)->default('draft'); // draft, approved, posted
            $table->foreignId('posted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // Fixed Assets & Depreciation
        Schema::create('fixed_assets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('asset_tag', 64);
            $table->string('name');
            $table->string('category', 64);
            $table->date('acquired_at');
            $table->decimal('acquisition_cost', 18, 2);
            $table->decimal('residual_value', 18, 2)->default(0);
            $table->unsignedInteger('useful_life_months')->default(60);
            $table->decimal('accumulated_depreciation', 18, 2)->default(0);
            $table->string('status', 24)->default('active');
            $table->timestamps();
            $table->unique(['company_id', 'asset_tag']);
        });

        // Optional Manufacturing / Work Orders
        Schema::create('work_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('wo_number', 64);
            $table->decimal('planned_qty', 18, 4);
            $table->decimal('produced_qty', 18, 4)->default(0);
            $table->string('output_batch', 64)->nullable();
            $table->string('status', 24)->default('planned'); // planned, in_progress, completed
            $table->timestamps();
            $table->unique(['company_id', 'wo_number']);
        });

        // Automation Rules
        Schema::create('automation_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('name');
            $table->string('rule_type', 48); // reorder_alert, expiry_risk, duplicate_bill, credit_warning
            $table->json('conditions')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_run_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('automation_rules');
        Schema::dropIfExists('work_orders');
        Schema::dropIfExists('fixed_assets');
        Schema::dropIfExists('payroll_runs');
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('employees');
        Schema::dropIfExists('field_visits');
        Schema::dropIfExists('bank_transactions');
        Schema::dropIfExists('bank_accounts');
        Schema::dropIfExists('rider_locations');
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('price_rules');
        Schema::dropIfExists('stock_transfer_lines');
        Schema::dropIfExists('stock_transfers');
    }
};

