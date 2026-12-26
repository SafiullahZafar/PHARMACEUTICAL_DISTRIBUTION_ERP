<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tills', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->string('code', 32);
            $table->string('name');
            $table->foreignId('cashier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('current_balance', 18, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'code']);
        });

        Schema::create('collections', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('customer_id')->constrained('parties')->cascadeOnDelete();
            $table->foreignId('collector_id')->constrained('users')->cascadeOnDelete();
            $table->string('receipt_number', 64);
            $table->date('collection_date');
            $table->string('payment_method', 32)->default('cash'); // cash, bank_transfer, cheque
            $table->decimal('amount', 18, 2);
            $table->decimal('amount_handed_over', 18, 2)->default(0);
            $table->string('status', 32)->default('collected'); // collected, partially_handed_over, verified
            $table->string('client_operation_id', 128)->nullable();
            $table->string('notes')->nullable();
            $table->timestamps();
            $table->unique(['company_id', 'receipt_number']);
            $table->unique(['company_id', 'client_operation_id']);
        });

        Schema::create('collection_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('collection_id')->constrained('collections')->cascadeOnDelete();
            $table->foreignId('sales_invoice_id')->constrained('sales_invoices')->cascadeOnDelete();
            $table->decimal('amount_applied', 18, 2);
            $table->timestamps();
        });

        Schema::create('rider_handovers', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('rider_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('cashier_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('till_id')->constrained('tills')->cascadeOnDelete();
            $table->string('handover_number', 64);
            $table->date('handover_date');
            $table->decimal('expected_amount', 18, 2);
            $table->decimal('actual_amount', 18, 2);
            $table->decimal('discrepancy_amount', 18, 2)->default(0);
            $table->string('status', 32)->default('verified'); // pending, verified, discrepancy_open, resolved
            $table->string('notes')->nullable();
            $table->timestamps();
            $table->unique(['company_id', 'handover_number']);
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('till_id')->nullable()->constrained('tills')->nullOnDelete();
            $table->string('expense_number', 64);
            $table->date('expense_date');
            $table->string('category', 64);
            $table->string('description');
            $table->decimal('amount', 18, 2);
            $table->string('payment_source', 32)->default('till'); // till, bank, payable
            $table->string('status', 32)->default('posted'); // draft, posted
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['company_id', 'expense_number']);
        });

        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('code', 32);
            $table->string('name');
            $table->string('type', 24); // asset, liability, equity, revenue, expense
            $table->boolean('is_control_account')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->unique(['company_id', 'code']);
        });

        Schema::create('journal_entries', function (Blueprint $table) {
            $table->id();
            $table->uuid('public_id')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('fiscal_period_id')->nullable()->constrained('fiscal_periods')->nullOnDelete();
            $table->string('entry_number', 64);
            $table->date('entry_date');
            $table->string('source_type', 64);
            $table->unsignedBigInteger('source_id');
            $table->string('source_key', 128);
            $table->string('description');
            $table->string('status', 24)->default('posted'); // posted, reversed
            $table->foreignId('reversed_entry_id')->nullable()->constrained('journal_entries')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['company_id', 'entry_number']);
            $table->unique(['company_id', 'source_key']);
        });

        Schema::create('journal_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('journal_entry_id')->constrained('journal_entries')->cascadeOnDelete();
            $table->foreignId('account_id')->constrained('accounts')->cascadeOnDelete();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('party_id')->nullable()->constrained('parties')->nullOnDelete();
            $table->decimal('debit', 18, 2)->default(0);
            $table->decimal('credit', 18, 2)->default(0);
            $table->string('memo')->nullable();
            $table->timestamps();
            $table->index(['account_id', 'branch_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journal_lines');
        Schema::dropIfExists('journal_entries');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('rider_handovers');
        Schema::dropIfExists('collection_allocations');
        Schema::dropIfExists('collections');
        Schema::dropIfExists('tills');
    }
};

