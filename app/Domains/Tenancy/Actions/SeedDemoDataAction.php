<?php

namespace App\Domains\Tenancy\Actions;

use App\Domains\Catalog\Models\Product;
use App\Domains\Extended\Models\BankAccount;
use App\Domains\Extended\Models\Employee;
use App\Domains\Extended\Models\FixedAsset;
use App\Domains\Extended\Models\StockTransfer;
use App\Domains\Extended\Models\Vehicle;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\CreatePurchaseOrderAction;
use App\Domains\Purchasing\Actions\MatchVendorBillAction;
use App\Domains\Purchasing\Actions\ReceiveGoodsAction;
use App\Domains\Purchasing\Actions\ReleaseGoodsReceiptAction;
use App\Domains\Sales\Actions\ConfirmSalesOrderAction;
use App\Domains\Sales\Actions\DispatchOrderAction;
use App\Domains\Sales\Actions\RecordDeliveryProofAction;
use App\Domains\Tenancy\Models\Bin;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Company;
use App\Domains\Tenancy\Models\Warehouse;
use App\Domains\Treasury\Actions\PostExpenseAction;
use App\Domains\Treasury\Actions\RecordCollectionAction;
use App\Domains\Treasury\Actions\VerifyRiderHandoverAction;
use App\Domains\Treasury\Models\Till;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class SeedDemoDataAction
{
    public function execute(Company $company, User $owner): void
    {
        $branch = Branch::where('company_id', $company->id)->orderByDesc('is_head_office')->orderBy('id')->firstOrFail();
        $secondBranch = Branch::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'KHI'],
            ['name' => "{$company->code} Karachi Hub", 'city' => 'Karachi', 'is_head_office' => false]
        );

        $wh1 = Warehouse::where('company_id', $company->id)->where('branch_id', $branch->id)->first()
            ?? Warehouse::create(['company_id' => $company->id, 'branch_id' => $branch->id, 'code' => 'WH-MAIN-01', 'name' => "{$branch->name} Warehouse"]);
        $wh2 = Warehouse::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'WH-KHI-01'],
            ['branch_id' => $secondBranch->id, 'name' => 'Karachi Distribution Warehouse']
        );

        foreach ([['QUAR-01', 'Quarantine', 'quarantine'], ['SALE-01', 'Saleable', 'saleable'], ['DISP-01', 'Dispatch', 'dispatch']] as [$c, $z, $t]) {
            Bin::firstOrCreate(['warehouse_id' => $wh2->id, 'code' => $c], ['company_id' => $company->id, 'zone' => $z, 'bin_type' => $t, 'is_active' => true]);
        }

        $till = Till::where('company_id', $company->id)->firstOrFail();

        // 1. 12 Products
        $products = [];
        $medNames = [
            ['MED-001', 'Cefixime 400mg Capsules', 'Cefixime', 120, 80],
            ['MED-002', 'Amoxicillin 500mg Caps', 'Amoxicillin', 350, 240],
            ['MED-003', 'Azithromycin 500mg Tabs', 'Azithromycin', 480, 320],
            ['MED-004', 'Paracetamol 500mg Tabs', 'Paracetamol', 95, 60],
            ['MED-005', 'Omeprazole 20mg Caps', 'Omeprazole', 210, 140],
            ['MED-006', 'Ciprofloxacin 500mg Tabs', 'Ciprofloxacin', 310, 210],
            ['MED-007', 'Metformin 850mg Tabs', 'Metformin', 180, 115],
            ['MED-008', 'Atorvastatin 20mg Tabs', 'Atorvastatin', 420, 285],
            ['MED-009', 'Montelukast 10mg Tabs', 'Montelukast', 390, 260],
            ['MED-010', 'Losartan 50mg Tabs', 'Losartan', 290, 195],
            ['MED-011', 'Levofloxacin 500mg Tabs', 'Levofloxacin', 450, 300],
            ['MED-012', 'Pantoprazole 40mg IV', 'Pantoprazole', 520, 350],
        ];
        foreach ($medNames as [$sku, $name, $generic, $price, $cost]) {
            $products[] = [
                'model' => Product::firstOrCreate(
                    ['company_id' => $company->id, 'sku' => $sku],
                    [
                        'name' => $name,
                        'generic_name' => $generic,
                        'manufacturer_name' => 'RxPulse Labs',
                        'base_unit' => 'box',
                        'min_remaining_shelf_life_days' => 30,
                        'reorder_level' => 25,
                        'default_sale_price' => $price,
                        'tax_rate' => 0,
                    ]
                ),
                'cost' => $cost,
                'price' => $price,
            ];
        }

        // 2. 12 Suppliers & 12 Customers
        $suppliers = [];
        $customers = [];
        for ($i = 1; $i <= 12; $i++) {
            $suppliers[] = Party::firstOrCreate(
                ['company_id' => $company->id, 'code' => sprintf('SUP-%02d', $i)],
                ['name' => "Pharma Source {$i} (Pvt) Ltd", 'party_type' => 'supplier', 'is_supplier' => true, 'city' => 'Lahore', 'phone' => "+92-42-357100{$i}"]
            );
            $customers[] = Party::firstOrCreate(
                ['company_id' => $company->id, 'code' => sprintf('CUS-%02d', $i)],
                [
                    'name' => $i <= 4 ? "Al-Shifa Wholesaler {$i}" : ($i <= 8 ? "City Care Pharmacy {$i}" : "National Hospital {$i}"),
                    'party_type' => $i <= 4 ? 'wholesale' : ($i <= 8 ? 'pharmacy' : 'hospital'),
                    'is_customer' => true,
                    'city' => $i % 2 === 0 ? 'Lahore' : 'Karachi',
                    'phone' => "+92-300-41100{$i}",
                    'credit_limit' => 500000,
                    'min_shelf_life_days' => 60,
                ]
            );
        }

        // 3. 12 POs, 12 GRNs + QA Release + Vendor Bills, 12 Orders -> Invoices -> Collections -> Expenses
        $createPo = app(CreatePurchaseOrderAction::class);
        $receiveGrn = app(ReceiveGoodsAction::class);
        $releaseGrn = app(ReleaseGoodsReceiptAction::class);
        $matchBill = app(MatchVendorBillAction::class);
        $confirmOrder = app(ConfirmSalesOrderAction::class);
        $dispatchOrder = app(DispatchOrderAction::class);
        $recordProof = app(RecordDeliveryProofAction::class);
        $recordCollection = app(RecordCollectionAction::class);
        $verifyHandover = app(VerifyRiderHandoverAction::class);
        $postExpense = app(PostExpenseAction::class);

        for ($i = 0; $i < 12; $i++) {
            $p = $products[$i]['model'];
            $cost = $products[$i]['cost'];
            $price = $products[$i]['price'];
            $sup = $suppliers[$i];
            $cus = $customers[$i];
            $date = now()->subDays(12 - $i)->toDateString();

            $po = $createPo->execute($company->id, $branch->id, $wh1->id, $sup->id, $date, [
                ['product_id' => $p->id, 'qty_ordered' => 100, 'unit_cost' => $cost],
            ], $owner->id);

            $grn = $receiveGrn->execute($company->id, $branch->id, $wh1->id, $sup->id, $date, [
                ['product_id' => $p->id, 'batch_number' => sprintf('LOT-%02dA', $i + 1), 'expiry_date' => now()->addDays(240 + $i * 10)->toDateString(), 'qty_received' => 100, 'unit_cost' => $cost],
            ], $owner->id);
            $grn->update(['purchase_order_id' => $po->id]);
            $releaseGrn->execute($grn, $owner->id);
            $matchBill->execute($grn, sprintf('SINV-%s-%02d', $company->code, $i + 1), $date, round(100 * $cost, 2), $owner->id);

            $order = $confirmOrder->execute($company->id, $branch->id, $wh1->id, $cus->id, $date, [
                ['product_id' => $p->id, 'qty_ordered' => 20, 'unit_price' => $price],
            ], false, $owner->id);

            $shipment = $dispatchOrder->execute($order, $owner->id, $date, sprintf('LEB-%03d', 100 + $i), $owner->id);
            $stop = $shipment->stops->first();
            $invoice = $recordProof->execute($stop, $date, [
                ['stop_line_id' => $stop->lines->first()->id, 'qty_accepted' => 20, 'qty_declined' => 0],
            ], "Receiver {$i}", true, $owner->id);

            $collectAmt = round(10 * $price, 2);
            $recordCollection->execute($company->id, $branch->id, $cus->id, $owner->id, $date, $collectAmt, $invoice, 'cash', "seed-op-{$company->id}-{$i}");
            $verifyHandover->execute($company->id, $branch->id, $owner->id, $till->id, $date, $collectAmt, $owner->id);

            $postExpense->execute($company->id, $branch->id, $date, 'Delivery', "Route fuel trip #{$i}", 150.00, $till->id, $owner->id);
        }

        // 4. 12 Transfers, Vehicles, Bank Accounts, Employees, Fixed Assets, Price Rules
        $nextNum = app(NextDocumentNumberAction::class);
        for ($i = 1; $i <= 12; $i++) {
            StockTransfer::create([
                'company_id' => $company->id,
                'from_branch_id' => $branch->id,
                'from_warehouse_id' => $wh1->id,
                'to_branch_id' => $secondBranch->id,
                'to_warehouse_id' => $wh2->id,
                'transfer_number' => $nextNum->execute($company->id, 'stock_transfer', 'TRF'),
                'status' => $i <= 6 ? 'received' : 'approved',
                'transfer_date' => now()->subDays(12 - $i)->toDateString(),
                'created_by' => $owner->id,
            ]);

            Vehicle::firstOrCreate(
                ['company_id' => $company->id, 'registration_no' => sprintf('LEB-%04d', 2000 + $i)],
                ['branch_id' => $branch->id, 'vehicle_type' => $i <= 4 ? 'bike' : ($i <= 9 ? 'van' : 'cold_van'), 'make_model' => "RxFleet Unit {$i}"]
            );

            BankAccount::create([
                'company_id' => $company->id,
                'bank_name' => $i % 2 === 0 ? 'Meezan Bank' : 'HBL Pakistan',
                'account_title' => "{$company->name} Account {$i}",
                'account_number' => sprintf('PK00MEZN000%06d', $i),
                'current_balance' => 150000 + ($i * 25000),
            ]);

            Employee::firstOrCreate(
                ['company_id' => $company->id, 'employee_code' => sprintf('EMP-%03d', $i)],
                ['branch_id' => $branch->id, 'full_name' => "Staff Member {$i}", 'designation' => $i <= 4 ? 'Rider' : ($i <= 8 ? 'Sales Rep' : 'Warehouse Associate'), 'basic_salary' => 40000 + ($i * 2500), 'allowances' => 5000]
            );

            FixedAsset::firstOrCreate(
                ['company_id' => $company->id, 'asset_tag' => sprintf('AST-%03d', $i)],
                ['branch_id' => $branch->id, 'name' => "Cold Storage / Rack Unit {$i}", 'category' => 'Warehouse Equipment', 'acquired_at' => '2026-07-01', 'acquisition_cost' => 120000 + ($i * 10000), 'useful_life_months' => 60]
            );

            DB::table('price_rules')->insert([
                'company_id' => $company->id,
                'name' => "Wholesale Tier {$i}",
                'rule_type' => $i % 2 === 0 ? 'wholesale_tier' : 'bonus',
                'product_id' => $products[$i - 1]['model']->id,
                'min_qty' => 10 * $i,
                'unit_price' => max(50, $products[$i - 1]['price'] - 10),
                'discount_percent' => 5,
                'bonus_qty' => $i % 2 === 0 ? 0 : 1,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}

