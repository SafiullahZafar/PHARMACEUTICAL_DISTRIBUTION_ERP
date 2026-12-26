<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\MatchVendorBillAction;
use App\Domains\Purchasing\Actions\ReceiveGoodsAction;
use App\Domains\Purchasing\Actions\ReleaseGoodsReceiptAction;
use App\Domains\Purchasing\Models\GoodsReceipt;
use App\Domains\Purchasing\Models\VendorBill;
use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReceivingAndQualityController extends Controller
{
    public function receivingIndex(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Purchasing/Receiving', [
            'receipts' => GoodsReceipt::with(['supplier:id,name', 'lines.product:id,name,sku', 'lines.lot:id,batch_number,expiry_date,quality_status'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
            'suppliers' => Party::where('company_id', $companyId)->where('is_supplier', true)->get(['id', 'name']),
            'products' => Product::where('company_id', $companyId)->where('is_active', true)->get(['id', 'name', 'sku', 'base_unit']),
        ]);
    }

    public function storeReceiving(Request $request, CompanyContext $context, ReceiveGoodsAction $action): RedirectResponse
    {
        $data = $request->validate([
            'supplier_id' => ['required', 'integer'],
            'received_date' => ['required', 'date'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.product_id' => ['required', 'integer'],
            'lines.*.batch_number' => ['required', 'string', 'max:64'],
            'lines.*.expiry_date' => ['required', 'date'],
            'lines.*.qty_received' => ['required', 'numeric', 'gt:0'],
            'lines.*.unit_cost' => ['required', 'numeric', 'gte:0'],
        ]);

        $grn = $action->execute(
            companyId: $context->companyId(),
            branchId: $context->branchId(),
            warehouseId: $context->warehouse()->id,
            supplierId: (int) $data['supplier_id'],
            receivedDate: $data['received_date'],
            lines: $data['lines'],
            actorId: $request->user()->id,
        );

        return back()->with('success', "Goods Receipt {$grn->grn_number} recorded in Quarantine.");
    }

    public function releaseQueue(CompanyContext $context): Response
    {
        return Inertia::render('Quality/ReleaseQueue', [
            'receipts' => GoodsReceipt::with(['supplier:id,name', 'lines.product:id,name,sku', 'lines.lot'])
                ->where('company_id', $context->companyId())
                ->latest()
                ->paginate(15),
        ]);
    }

    public function release(GoodsReceipt $grn, Request $request, CompanyContext $context, ReleaseGoodsReceiptAction $action): RedirectResponse
    {
        abort_unless($grn->company_id === $context->companyId(), 403);
        $action->execute($grn, $request->user()->id);

        return back()->with('success', "GRN {$grn->grn_number} released to saleable stock.");
    }

    public function billsIndex(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Payables/VendorBills', [
            'bills' => VendorBill::with(['supplier:id,name', 'goodsReceipt:id,grn_number'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
            'unmatchedGrns' => GoodsReceipt::with('supplier:id,name')
                ->where('company_id', $companyId)
                ->whereDoesntHave('supplier', fn () => null) // filter below
                ->whereNotIn('id', VendorBill::where('company_id', $companyId)->pluck('goods_receipt_id')->filter())
                ->get(['id', 'grn_number', 'supplier_id', 'total_cost', 'received_date']),
        ]);
    }

    public function matchBill(Request $request, CompanyContext $context, MatchVendorBillAction $action): RedirectResponse
    {
        $data = $request->validate([
            'goods_receipt_id' => ['required', 'integer'],
            'supplier_invoice_no' => ['required', 'string', 'max:64'],
            'bill_date' => ['required', 'date'],
        ]);

        $grn = GoodsReceipt::where('company_id', $context->companyId())->findOrFail($data['goods_receipt_id']);
        $bill = $action->execute($grn, $data['supplier_invoice_no'], $data['bill_date'], null, $request->user()->id);

        return back()->with('success', "Vendor Bill {$bill->bill_number} matched to {$grn->grn_number}.");
    }
}

