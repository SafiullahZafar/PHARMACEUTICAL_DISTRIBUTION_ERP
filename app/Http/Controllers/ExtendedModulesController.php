<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Product;
use App\Domains\Extended\Models\BankAccount;
use App\Domains\Extended\Models\Employee;
use App\Domains\Extended\Models\FixedAsset;
use App\Domains\Extended\Models\RiderLocation;
use App\Domains\Extended\Models\StockTransfer;
use App\Domains\Extended\Models\Vehicle;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\CreatePurchaseOrderAction;
use App\Domains\Purchasing\Models\PurchaseOrder;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesOrder;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Warehouse;
use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ExtendedModulesController extends Controller
{
    public function purchaseOrders(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/PurchaseOrders', [
            'orders' => PurchaseOrder::with(['supplier:id,name', 'lines.product:id,name,sku'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
            'suppliers' => Party::where('company_id', $companyId)->where('is_supplier', true)->get(['id', 'name']),
            'products' => Product::where('company_id', $companyId)->get(['id', 'name', 'sku']),
        ]);
    }

    public function storePurchaseOrder(Request $request, CompanyContext $context, CreatePurchaseOrderAction $action): RedirectResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'integer'],
            'order_date' => ['required', 'date'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.product_id' => ['required', 'integer'],
            'lines.*.qty_ordered' => ['required', 'numeric', 'gt:0'],
            'lines.*.unit_cost' => ['required', 'numeric', 'gte:0'],
        ]);

        $po = $action->execute(
            companyId: $context->companyId(),
            branchId: $context->branchId(),
            warehouseId: $context->warehouse()->id,
            supplierId: (int) $data['supplier_id'],
            orderDate: $data['order_date'],
            lines: $data['lines'],
            actorId: $request->user()->id,
        );

        return back()->with('success', "Purchase Order {$po->po_number} created and approved.");
    }

    public function transfers(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/Transfers', [
            'transfers' => StockTransfer::where('company_id', $companyId)->latest()->get(),
            'branches' => Branch::where('company_id', $companyId)->get(['id', 'name', 'code']),
            'warehouses' => Warehouse::where('company_id', $companyId)->get(['id', 'name', 'branch_id']),
        ]);
    }

    public function storeTransfer(Request $request, CompanyContext $context, NextDocumentNumberAction $nextNumber): RedirectResponse
    {
        $data = $request->validate([
            'from_warehouse_id' => ['required', 'integer'],
            'to_warehouse_id' => ['required', 'integer', 'different:from_warehouse_id'],
            'transfer_date' => ['required', 'date'],
        ]);

        $fromWh = Warehouse::where('company_id', $context->companyId())->findOrFail($data['from_warehouse_id']);
        $toWh = Warehouse::where('company_id', $context->companyId())->findOrFail($data['to_warehouse_id']);

        $transfer = StockTransfer::create([
            'company_id' => $context->companyId(),
            'from_branch_id' => $fromWh->branch_id,
            'from_warehouse_id' => $fromWh->id,
            'to_branch_id' => $toWh->branch_id,
            'to_warehouse_id' => $toWh->id,
            'transfer_number' => $nextNumber->execute($context->companyId(), 'stock_transfer', 'TRF'),
            'status' => 'approved',
            'transfer_date' => $data['transfer_date'],
            'created_by' => $request->user()->id,
            'approved_by' => $request->user()->id,
        ]);

        return back()->with('success', "Transfer {$transfer->transfer_number} created.");
    }

    public function fleetAndGps(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/FleetAndGps', [
            'vehicles' => Vehicle::where('company_id', $companyId)->get(),
            'locations' => RiderLocation::with('rider:id,name')->where('company_id', $companyId)->latest('recorded_at')->limit(25)->get(),
        ]);
    }

    public function storeVehicle(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'registration_no' => ['required', 'string', 'max:64'],
            'vehicle_type' => ['required', 'in:bike,van,truck,cold_van'],
            'make_model' => ['nullable', 'string', 'max:100'],
        ]);

        Vehicle::create([
            ...$data,
            'company_id' => $context->companyId(),
            'branch_id' => $context->branchId(),
        ]);

        return back()->with('success', 'Vehicle registered.');
    }

    public function banking(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/Banking', [
            'accounts' => BankAccount::where('company_id', $companyId)->get(),
            'transactions' => DB::table('bank_transactions')->where('company_id', $companyId)->orderByDesc('id')->limit(25)->get(),
        ]);
    }

    public function storeBankAccount(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'bank_name' => ['required', 'string', 'max:100'],
            'account_title' => ['required', 'string', 'max:100'],
            'account_number' => ['required', 'string', 'max:64'],
            'current_balance' => ['required', 'numeric'],
        ]);

        BankAccount::create([...$data, 'company_id' => $context->companyId()]);

        return back()->with('success', 'Bank account added.');
    }

    public function hrPayroll(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/HrPayroll', [
            'employees' => Employee::where('company_id', $companyId)->get(),
            'payrollRuns' => DB::table('payroll_runs')->where('company_id', $companyId)->orderByDesc('id')->get(),
        ]);
    }

    public function storeEmployee(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'employee_code' => ['required', 'string', 'max:32'],
            'full_name' => ['required', 'string', 'max:120'],
            'designation' => ['required', 'string', 'max:100'],
            'basic_salary' => ['required', 'numeric', 'gte:0'],
            'allowances' => ['nullable', 'numeric', 'gte:0'],
        ]);

        Employee::create([
            ...$data,
            'company_id' => $context->companyId(),
            'branch_id' => $context->branchId(),
            'allowances' => $data['allowances'] ?? 0,
        ]);

        return back()->with('success', 'Employee added.');
    }

    public function assets(CompanyContext $context): Response
    {
        return Inertia::render('Modules/Assets', [
            'assets' => FixedAsset::where('company_id', $context->companyId())->get(),
        ]);
    }

    public function storeAsset(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'asset_tag' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'string', 'max:64'],
            'acquired_at' => ['required', 'date'],
            'acquisition_cost' => ['required', 'numeric', 'gt:0'],
            'useful_life_months' => ['required', 'integer', 'min:1'],
        ]);

        FixedAsset::create([...$data, 'company_id' => $context->companyId(), 'branch_id' => $context->branchId()]);

        return back()->with('success', 'Fixed asset registered.');
    }

    public function pricingAndFieldSales(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Modules/PricingAndFieldSales', [
            'priceRules' => DB::table('price_rules')->where('company_id', $companyId)->orderByDesc('id')->get(),
            'visits' => DB::table('field_visits')->where('company_id', $companyId)->orderByDesc('id')->limit(25)->get(),
            'products' => Product::where('company_id', $companyId)->get(['id', 'name', 'sku']),
            'customers' => Party::where('company_id', $companyId)->where('is_customer', true)->get(['id', 'name']),
        ]);
    }

    public function storePriceRule(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'rule_type' => ['required', 'in:contract,wholesale_tier,branch,volume_slab,bonus'],
            'product_id' => ['required', 'integer'],
            'min_qty' => ['required', 'numeric', 'gt:0'],
            'unit_price' => ['nullable', 'numeric', 'gte:0'],
            'discount_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'bonus_qty' => ['nullable', 'numeric', 'gte:0'],
        ]);

        DB::table('price_rules')->insert([
            'company_id' => $context->companyId(),
            'name' => $data['name'],
            'rule_type' => $data['rule_type'],
            'product_id' => $data['product_id'],
            'min_qty' => $data['min_qty'],
            'unit_price' => $data['unit_price'] ?? null,
            'discount_percent' => $data['discount_percent'] ?? 0,
            'bonus_qty' => $data['bonus_qty'] ?? 0,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', 'Pricing rule saved.');
    }

    public function portalsAndAutomation(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        $lowStock = StockBalance::with('product:id,name,sku,reorder_level')
            ->where('company_id', $companyId)
            ->where('quality_bucket', 'saleable')
            ->get()
            ->filter(fn ($b) => (float) $b->qty_on_hand <= (float) ($b->product->reorder_level ?? 0))
            ->values();

        return Inertia::render('Modules/PortalsAndAutomation', [
            'recentOrders' => SalesOrder::with('customer:id,name')->where('company_id', $companyId)->latest()->limit(10)->get(),
            'recentInvoices' => SalesInvoice::with('customer:id,name')->where('company_id', $companyId)->latest()->limit(10)->get(),
            'workOrders' => DB::table('work_orders')->where('company_id', $companyId)->orderByDesc('id')->get(),
            'automationRules' => DB::table('automation_rules')->where('company_id', $companyId)->get(),
            'lowStock' => $lowStock,
        ]);
    }
}

