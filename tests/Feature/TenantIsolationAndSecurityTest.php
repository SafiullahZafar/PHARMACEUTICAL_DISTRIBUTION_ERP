<?php

namespace Tests\Feature;

use App\Domains\Accounting\Actions\SeedDefaultChartOfAccountsAction;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\MatchVendorBillAction;
use App\Domains\Purchasing\Actions\ReceiveGoodsAction;
use App\Domains\Purchasing\Actions\ReleaseGoodsReceiptAction;
use App\Domains\Sales\Actions\ConfirmSalesOrderAction;
use App\Domains\Sales\Actions\DispatchOrderAction;
use App\Domains\Sales\Actions\ProcessSalesReturnAction;
use App\Domains\Sales\Actions\RecordDeliveryProofAction;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Company;
use App\Domains\Tenancy\Models\FiscalPeriod;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Models\Tenant;
use App\Domains\Tenancy\Models\Warehouse;
use App\Models\User;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationAndSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_cross_tenant_isolation_and_http_routes(): void
    {
        $tenant1 = Tenant::create(['name' => 'Tenant 1', 'slug' => 't1']);
        $company1 = Company::create(['tenant_id' => $tenant1->id, 'code' => 'C1', 'name' => 'Company 1']);
        $branch1 = Branch::create(['company_id' => $company1->id, 'code' => 'B1', 'name' => 'Branch 1']);
        $wh1 = Warehouse::create(['company_id' => $company1->id, 'branch_id' => $branch1->id, 'code' => 'W1', 'name' => 'WH 1']);
        app(SeedDefaultChartOfAccountsAction::class)->execute($company1->id);

        $tenant2 = Tenant::create(['name' => 'Tenant 2', 'slug' => 't2']);
        $company2 = Company::create(['tenant_id' => $tenant2->id, 'code' => 'C2', 'name' => 'Company 2']);

        $user1 = User::factory()->create();
        Membership::create([
            'user_id' => $user1->id,
            'tenant_id' => $tenant1->id,
            'company_id' => $company1->id,
            'default_branch_id' => $branch1->id,
            'role_name' => 'group_owner',
        ]);

        $product2 = Product::create(['company_id' => $company2->id, 'sku' => 'P2', 'name' => 'Foreign Med']);
        $lot2 = Lot::create([
            'company_id' => $company2->id,
            'product_id' => $product2->id,
            'manufacturer_name' => 'M2',
            'batch_number' => 'B-FOREIGN',
            'expiry_date' => '2028-01-01',
        ]);

        // User 1 cannot access Tenant 2's lot passport
        $this->actingAs($user1)->get("/lots/{$lot2->id}")->assertForbidden();

        // User 1 cannot switch to Tenant 2's company
        $this->actingAs($user1)->post('/context/company', ['company_id' => $company2->id])->assertForbidden();

        // User 1 can access all Phase 1 & 2 routes cleanly
        foreach ([
            '/dashboard',
            '/receiving',
            '/quality/release',
            '/payables/bills',
            '/inventory',
            '/inventory/movements',
            '/lots',
            '/sales/orders',
            '/sales/orders/create',
            '/dispatch',
            '/sales/invoices',
            '/rider/stops',
            '/treasury/rider-custody',
            '/expenses',
            '/accounting/ledger',
            '/returns',
            '/recalls',
            '/catalog/products',
            '/customers',
            '/suppliers',
            '/settings/company',
            '/ops/audit-trail',
        ] as $route) {
            $this->actingAs($user1)->get($route)->assertOk();
        }
    }

    public function test_edge_cases_duplicate_bill_expired_lot_over_return_and_closed_period(): void
    {
        $user = User::factory()->create();
        $tenant = Tenant::create(['name' => 'T', 'slug' => 't-edge']);
        $company = Company::create(['tenant_id' => $tenant->id, 'code' => 'E1', 'name' => 'Edge Co']);
        $branch = Branch::create(['company_id' => $company->id, 'code' => 'B1', 'name' => 'B1']);
        $wh = Warehouse::create(['company_id' => $company->id, 'branch_id' => $branch->id, 'code' => 'W1', 'name' => 'W1']);
        app(SeedDefaultChartOfAccountsAction::class)->execute($company->id);

        $period = FiscalPeriod::create([
            'company_id' => $company->id,
            'name' => 'FY26',
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'status' => 'open',
        ]);

        $product = Product::create(['company_id' => $company->id, 'sku' => 'P1', 'name' => 'Med 1', 'default_sale_price' => 100]);
        $supplier = Party::create(['company_id' => $company->id, 'code' => 'S1', 'name' => 'Sup 1', 'party_type' => 'supplier', 'is_supplier' => true]);
        $customer = Party::create(['company_id' => $company->id, 'code' => 'C1', 'name' => 'Cus 1', 'party_type' => 'wholesale', 'is_customer' => true, 'credit_limit' => 100000]);

        // 1. Expired lot rejected on receipt
        $this->expectExceptionOnce(DomainException::class, function () use ($company, $branch, $wh, $supplier, $product, $user) {
            app(ReceiveGoodsAction::class)->execute($company->id, $branch->id, $wh->id, $supplier->id, '2026-12-26', [
                ['product_id' => $product->id, 'batch_number' => 'EXP', 'expiry_date' => '2026-12-01', 'qty_received' => 10, 'unit_cost' => 50],
            ], $user->id);
        });

        // Valid receipt & release
        $grn = app(ReceiveGoodsAction::class)->execute($company->id, $branch->id, $wh->id, $supplier->id, '2026-12-26', [
            ['product_id' => $product->id, 'batch_number' => 'B1', 'expiry_date' => '2027-12-26', 'qty_received' => 10, 'unit_cost' => 50],
        ], $user->id);
        app(ReleaseGoodsReceiptAction::class)->execute($grn, $user->id);

        // 2. Duplicate supplier bill rejected
        app(MatchVendorBillAction::class)->execute($grn, 'INV-DUP-1', '2026-12-26', 500, $user->id);
        $this->expectExceptionOnce(DomainException::class, function () use ($grn, $user) {
            app(MatchVendorBillAction::class)->execute($grn, 'INV-DUP-1', '2026-12-26', 500, $user->id);
        });

        // Deliver 5 units
        $order = app(ConfirmSalesOrderAction::class)->execute($company->id, $branch->id, $wh->id, $customer->id, '2026-12-26', [
            ['product_id' => $product->id, 'qty_ordered' => 5, 'unit_price' => 100],
        ], false, $user->id);
        $shipment = app(DispatchOrderAction::class)->execute($order, $user->id, '2026-12-26', null, $user->id);
        $stop = $shipment->stops->first();
        $invoice = app(RecordDeliveryProofAction::class)->execute($stop, '2026-12-26', [
            ['stop_line_id' => $stop->lines->first()->id, 'qty_accepted' => 5, 'qty_declined' => 0],
        ], 'Receiver', true, $user->id);

        // 3. Over-return rejected (returning 6 when only 5 were delivered)
        $this->expectExceptionOnce(DomainException::class, function () use ($invoice, $user) {
            app(ProcessSalesReturnAction::class)->execute($invoice, '2026-12-26', 'Too many', [
                ['invoice_line_id' => $invoice->lines->first()->id, 'qty_returned' => 6, 'is_recoverable' => true],
            ], $user->id);
        });

        // 4. Closed fiscal period blocks new postings
        $period->update(['status' => 'closed']);
        $this->expectExceptionOnce(DomainException::class, function () use ($invoice, $user) {
            app(ProcessSalesReturnAction::class)->execute($invoice, '2026-12-26', 'Closed period', [
                ['invoice_line_id' => $invoice->lines->first()->id, 'qty_returned' => 1, 'is_recoverable' => true],
            ], $user->id);
        });
    }

    private function expectExceptionOnce(string $exceptionClass, callable $fn): void
    {
        $caught = false;
        try {
            $fn();
        } catch (\Throwable $e) {
            if ($e instanceof $exceptionClass) {
                $caught = true;
            } else {
                throw $e;
            }
        }
        $this->assertTrue($caught, "Expected {$exceptionClass} was not thrown.");
    }
}

