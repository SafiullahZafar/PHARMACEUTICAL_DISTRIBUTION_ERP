<?php

namespace Tests\Feature;

use App\Domains\Accounting\Actions\SeedDefaultChartOfAccountsAction;
use App\Domains\Accounting\Models\JournalEntry;
use App\Domains\Accounting\Queries\OwnerReconciliationQuery;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\MatchVendorBillAction;
use App\Domains\Purchasing\Actions\ReceiveGoodsAction;
use App\Domains\Purchasing\Actions\ReleaseGoodsReceiptAction;
use App\Domains\Recall\Actions\InitiateLotRecallAction;
use App\Domains\Sales\Actions\CancelSalesOrderAction;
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
use App\Domains\Treasury\Actions\PostExpenseAction;
use App\Domains\Treasury\Actions\RecordCollectionAction;
use App\Domains\Treasury\Actions\VerifyRiderHandoverAction;
use App\Domains\Treasury\Models\RiderHandover;
use App\Domains\Treasury\Models\Till;
use App\Models\User;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MandatoryAcceptanceScenarioTest extends TestCase
{
    use RefreshDatabase;

    public function test_section_11_mandatory_acceptance_scenario_end_to_end(): void
    {
        // Fixture setup: Pixora Pharma, PKR, Asia/Karachi, zero tax, zero opening stock
        $owner = User::factory()->create(['name' => 'Owner']);
        $rider = User::factory()->create(['name' => 'Rider Ali']);
        $cashier = User::factory()->create(['name' => 'Cashier Sana']);

        $tenant = Tenant::create([
            'name' => 'Pixora Group',
            'slug' => 'pixora-group',
            'plan' => 'active',
        ]);

        $company = Company::create([
            'tenant_id' => $tenant->id,
            'code' => 'PIX',
            'name' => 'Pixora Pharma',
            'base_currency' => 'PKR',
            'timezone' => 'Asia/Karachi',
            'locale' => 'en',
        ]);

        $branch = Branch::create([
            'company_id' => $company->id,
            'code' => 'LHR',
            'name' => 'Lahore Main Branch',
            'is_head_office' => true,
        ]);

        $warehouse = Warehouse::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'code' => 'WH-01',
            'name' => 'Lahore Central Warehouse',
        ]);

        FiscalPeriod::create([
            'company_id' => $company->id,
            'name' => 'FY 2026-27',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'status' => 'open',
        ]);

        Membership::create([
            'user_id' => $owner->id,
            'tenant_id' => $tenant->id,
            'company_id' => $company->id,
            'default_branch_id' => $branch->id,
            'role_name' => 'group_owner',
        ]);

        app(SeedDefaultChartOfAccountsAction::class)->execute($company->id);

        $till = Till::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'code' => 'TILL-01',
            'name' => 'Main Counter Till',
            'cashier_id' => $cashier->id,
            'current_balance' => 0,
        ]);

        $productA = Product::create([
            'company_id' => $company->id,
            'sku' => 'PROD-A',
            'name' => 'Product A',
            'manufacturer_name' => 'Pixora Labs',
            'base_unit' => 'box',
            'min_remaining_shelf_life_days' => 30,
            'default_sale_price' => 120,
            'tax_rate' => 0,
        ]);

        $supplier = Party::create([
            'company_id' => $company->id,
            'code' => 'SUP-01',
            'name' => 'MedSource Supplier',
            'party_type' => 'supplier',
            'is_supplier' => true,
            'is_customer' => false,
        ]);

        $wholesaler = Party::create([
            'company_id' => $company->id,
            'code' => 'CUS-01',
            'name' => 'Al-Shifa Wholesalers',
            'party_type' => 'wholesale',
            'is_supplier' => false,
            'is_customer' => true,
            'credit_limit' => 500000,
            'min_shelf_life_days' => 90,
        ]);

        $today = '2026-12-26';
        $earlyExpiry = '2027-04-25'; // 120 days
        $lateExpiry = '2027-10-22';  // 300 days

        // -----------------------------------------------------------------
        // STEP 1: Receive & release 100 EARLY @ 80 and 50 LATE @ 90.
        // Match supplier bill for 12,500 and leave it unpaid.
        // -----------------------------------------------------------------
        $grn = app(ReceiveGoodsAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            warehouseId: $warehouse->id,
            supplierId: $supplier->id,
            receivedDate: $today,
            lines: [
                [
                    'product_id' => $productA->id,
                    'batch_number' => 'EARLY',
                    'expiry_date' => $earlyExpiry,
                    'qty_received' => 100,
                    'unit_cost' => 80,
                ],
                [
                    'product_id' => $productA->id,
                    'batch_number' => 'LATE',
                    'expiry_date' => $lateExpiry,
                    'qty_received' => 50,
                    'unit_cost' => 90,
                ],
            ],
            actorId: $owner->id,
        );

        app(ReleaseGoodsReceiptAction::class)->execute($grn, $owner->id);
        app(MatchVendorBillAction::class)->execute($grn, 'SUP-INV-1001', $today, 12500.00, $owner->id);

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(150.0, $recon['stock_qty']['saleable']);
        $this->assertEquals(12500.00, $recon['inventory_value']);
        $this->assertEquals(12500.00, $recon['accounts_payable']);
        $this->assertTrue($recon['gl_balanced']);

        // -----------------------------------------------------------------
        // STEP 2: Wholesaler orders 110 @ 120. Reserve 100 EARLY + 10 LATE.
        // Available is 40. Competing order for 41 must fail. Cancel competing.
        // -----------------------------------------------------------------
        $order = app(ConfirmSalesOrderAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            warehouseId: $warehouse->id,
            customerId: $wholesaler->id,
            orderDate: $today,
            lines: [
                ['product_id' => $productA->id, 'qty_ordered' => 110, 'unit_price' => 120],
            ],
            allowBackorder: false,
            actorId: $owner->id,
        );

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(40.0, $recon['stock_qty']['available']);

        $competingFailed = false;
        try {
            app(ConfirmSalesOrderAction::class)->execute(
                companyId: $company->id,
                branchId: $branch->id,
                warehouseId: $warehouse->id,
                customerId: $wholesaler->id,
                orderDate: $today,
                lines: [
                    ['product_id' => $productA->id, 'qty_ordered' => 41, 'unit_price' => 120],
                ],
                allowBackorder: false,
                actorId: $owner->id,
            );
        } catch (DomainException $e) {
            $competingFailed = true;
        }
        $this->assertTrue($competingFailed, 'Competing order for 41 boxes must fail when only 40 are available.');

        // Also test creating & cancelling a draft/smaller competing order without affecting first reservation
        $competingOrder = app(ConfirmSalesOrderAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            warehouseId: $warehouse->id,
            customerId: $wholesaler->id,
            orderDate: $today,
            lines: [
                ['product_id' => $productA->id, 'qty_ordered' => 10, 'unit_price' => 120],
            ],
            allowBackorder: false,
            actorId: $owner->id,
        );
        app(CancelSalesOrderAction::class)->execute($competingOrder);

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(40.0, $recon['stock_qty']['available']);

        // -----------------------------------------------------------------
        // STEP 3: Dispatch all 110. Rider delivers 100 EARLY + 5 LATE,
        // buyer declines 5 LATE. Invoice = 12,600, COGS = 8,450, GP = 4,150.
        // 5 declined LATE go to quarantine. Stock = 45 LATE (4,050): 40 avail, 5 held.
        // -----------------------------------------------------------------
        $shipment = app(DispatchOrderAction::class)->execute($order, $rider->id, $today, 'LEB-101', $owner->id);
        $stop = $shipment->stops->first();

        $earlyLot = Lot::where('company_id', $company->id)->where('batch_number', 'EARLY')->firstOrFail();
        $lateLot = Lot::where('company_id', $company->id)->where('batch_number', 'LATE')->firstOrFail();

        $lineResults = [];
        foreach ($stop->lines as $stopLine) {
            if ($stopLine->lot_id === $earlyLot->id) {
                $lineResults[] = ['stop_line_id' => $stopLine->id, 'qty_accepted' => 100, 'qty_declined' => 0];
            } else {
                $lineResults[] = ['stop_line_id' => $stopLine->id, 'qty_accepted' => 5, 'qty_declined' => 5, 'decline_reason' => 'Buyer declined 5 boxes'];
            }
        }

        $invoice = app(RecordDeliveryProofAction::class)->execute(
            stop: $stop,
            deliveryDate: $today,
            lineResults: $lineResults,
            recipientName: 'Haji Akram',
            closeRemainder: true,
            actorId: $rider->id,
        );

        $this->assertEquals(12600.00, (float) $invoice->grand_total);
        $this->assertEquals(8450.00, (float) $invoice->cogs_total);

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(12600.00, $recon['net_sales']);
        $this->assertEquals(8450.00, $recon['net_cogs']);
        $this->assertEquals(4150.00, $recon['gross_profit']);
        $this->assertEquals(40.0, $recon['stock_qty']['available']);
        $this->assertEquals(5.0, $recon['stock_qty']['held']);
        $this->assertEquals(4050.00, $recon['inventory_value']);

        // -----------------------------------------------------------------
        // STEP 4: Rider collects 10,000 -> AR = 2,600.
        // Handover 9,800 -> Till = 9,800, Custody = 200 (discrepancy_open).
        // Handover remaining 200 -> Till = 10,000, Custody = 0.
        // Duplicate sync must change nothing.
        // -----------------------------------------------------------------
        $opId = 'rider-op-uuid-10000';
        app(RecordCollectionAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            customerId: $wholesaler->id,
            collectorId: $rider->id,
            collectionDate: $today,
            amount: 10000.00,
            invoice: $invoice,
            paymentMethod: 'cash',
            clientOperationId: $opId,
        );

        // Duplicate sync with same clientOperationId
        app(RecordCollectionAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            customerId: $wholesaler->id,
            collectorId: $rider->id,
            collectionDate: $today,
            amount: 10000.00,
            invoice: $invoice,
            paymentMethod: 'cash',
            clientOperationId: $opId,
        );

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(2600.00, $recon['accounts_receivable']);
        $this->assertEquals(10000.00, $recon['rider_custody']);

        $handover1 = app(VerifyRiderHandoverAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            riderId: $rider->id,
            tillId: $till->id,
            handoverDate: $today,
            actualAmount: 9800.00,
            cashierId: $cashier->id,
        );
        $this->assertEquals('discrepancy_open', $handover1->status);
        $this->assertEquals(200.00, (float) $handover1->discrepancy_amount);

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(9800.00, $recon['cash_in_till']);
        $this->assertEquals(200.00, $recon['rider_custody']);

        $handover2 = app(VerifyRiderHandoverAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            riderId: $rider->id,
            tillId: $till->id,
            handoverDate: $today,
            actualAmount: 200.00,
            cashierId: $cashier->id,
        );
        $this->assertEquals('verified', $handover2->status);

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(10000.00, $recon['cash_in_till']);
        $this->assertEquals(0.00, $recon['rider_custody']);

        // -----------------------------------------------------------------
        // STEP 5: Customer returns 2 accepted LATE boxes.
        // Credit = 240, recoverable @ 90 each in quarantine.
        // Net sales = 12,360; Net cost = 8,270; GP = 4,090; AR = 2,360;
        // Stock = 47 LATE (4,230): 40 available, 7 held.
        // -----------------------------------------------------------------
        $lateInvoiceLine = $invoice->lines->firstWhere('lot_id', $lateLot->id);
        app(ProcessSalesReturnAction::class)->execute(
            invoice: $invoice,
            returnDate: $today,
            reason: 'Customer returned 2 LATE boxes',
            lines: [
                ['invoice_line_id' => $lateInvoiceLine->id, 'qty_returned' => 2, 'is_recoverable' => true],
            ],
            actorId: $owner->id,
        );

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(12360.00, $recon['net_sales']);
        $this->assertEquals(8270.00, $recon['net_cogs']);
        $this->assertEquals(4090.00, $recon['gross_profit']);
        $this->assertEquals(2360.00, $recon['accounts_receivable']);
        $this->assertEquals(40.0, $recon['stock_qty']['available']);
        $this->assertEquals(7.0, $recon['stock_qty']['held']);
        $this->assertEquals(4230.00, $recon['inventory_value']);

        // -----------------------------------------------------------------
        // STEP 6: Pay delivery expense of 300 from till.
        // Net profit = 3,790; Cash = 9,700; Assets = 16,290; AP = 12,500; Equity = 3,790.
        // -----------------------------------------------------------------
        app(PostExpenseAction::class)->execute(
            companyId: $company->id,
            branchId: $branch->id,
            expenseDate: $today,
            category: 'Delivery',
            description: 'Rider fuel & delivery expense',
            amount: 300.00,
            tillId: $till->id,
            actorId: $cashier->id,
        );

        $recon = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(3790.00, $recon['net_profit']);
        $this->assertEquals(9700.00, $recon['cash_in_till']);
        $this->assertEquals(16290.00, $recon['total_assets']);
        $this->assertEquals(12500.00, $recon['accounts_payable']);
        $this->assertEquals(3790.00, $recon['total_equity']);
        $this->assertTrue($recon['gl_balanced']);

        // Verify every individual journal entry balances
        foreach (JournalEntry::with('lines')->where('company_id', $company->id)->get() as $je) {
            $d = round((float) $je->lines->sum('debit'), 2);
            $c = round((float) $je->lines->sum('credit'), 2);
            $this->assertEquals($d, $c, "Journal {$je->entry_number} is unbalanced.");
        }

        // -----------------------------------------------------------------
        // STEP 7: Recall LATE. Block all 47 company-held units without double counting 7 held.
        // Identify 3 net boxes with buyer. Reconcile 47 + 3 = 50. Available LATE = 0.
        // New order cannot allocate LATE. Recall alone creates no credit/write-off.
        // -----------------------------------------------------------------
        $recallCase = app(InitiateLotRecallAction::class)->execute($lateLot, 'Manufacturer safety notice', $owner->id);

        $this->assertEquals(47.0, (float) $recallCase->company_held_qty);
        $this->assertEquals(3.0, (float) $recallCase->buyer_outstanding_qty);
        $this->assertEquals(50.0, (float) $recallCase->company_held_qty + (float) $recallCase->buyer_outstanding_qty);

        $reconAfterRecall = app(OwnerReconciliationQuery::class)->execute($company->id);
        $this->assertEquals(0.0, $reconAfterRecall['stock_qty']['available']);
        $this->assertEquals(47.0, $reconAfterRecall['stock_qty']['held']);
        // No extra financial credit or write-off
        $this->assertEquals(3790.00, $reconAfterRecall['net_profit']);
        $this->assertEquals(2360.00, $reconAfterRecall['accounts_receivable']);

        // New order cannot allocate recalled LATE lot
        $blockedOrder = false;
        try {
            app(ConfirmSalesOrderAction::class)->execute(
                companyId: $company->id,
                branchId: $branch->id,
                warehouseId: $warehouse->id,
                customerId: $wholesaler->id,
                orderDate: $today,
                lines: [
                    ['product_id' => $productA->id, 'qty_ordered' => 1, 'unit_price' => 120],
                ],
                allowBackorder: false,
                actorId: $owner->id,
            );
        } catch (DomainException $e) {
            $blockedOrder = true;
        }
        $this->assertTrue($blockedOrder, 'New order must not allocate recalled LATE lot.');
    }
}

