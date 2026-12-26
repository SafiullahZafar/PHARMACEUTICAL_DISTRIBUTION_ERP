<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Lot;
use App\Domains\Recall\Actions\InitiateLotRecallAction;
use App\Domains\Recall\Models\RecallCase;
use App\Domains\Sales\Actions\ProcessSalesReturnAction;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesReturn;
use App\Domains\Tenancy\Services\CompanyContext;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReturnsAndRecallController extends Controller
{
    public function returnsIndex(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Sales/Returns', [
            'returns' => SalesReturn::with(['customer:id,name', 'invoice:id,invoice_number', 'lines.lot:id,batch_number'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
            'invoices' => SalesInvoice::with(['customer:id,name', 'lines.product:id,name', 'lines.lot:id,batch_number'])
                ->where('company_id', $companyId)
                ->latest()
                ->limit(25)
                ->get(),
        ]);
    }

    public function storeReturn(Request $request, CompanyContext $context, ProcessSalesReturnAction $action): RedirectResponse
    {
        $data = $request->validate([
            'sales_invoice_id' => ['required', 'integer'],
            'return_date' => ['required', 'date'],
            'reason' => ['required', 'string', 'max:255'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.invoice_line_id' => ['required', 'integer'],
            'lines.*.qty_returned' => ['required', 'numeric', 'gt:0'],
            'lines.*.is_recoverable' => ['boolean'],
        ]);

        $invoice = SalesInvoice::where('company_id', $context->companyId())->findOrFail($data['sales_invoice_id']);

        try {
            $ret = $action->execute($invoice, $data['return_date'], $data['reason'], $data['lines'], $request->user()->id);
        } catch (DomainException $e) {
            return back()->withErrors(['return' => $e->getMessage()]);
        }

        return back()->with('success', "Sales Return {$ret->return_number} approved and moved to Quarantine.");
    }

    public function recallsIndex(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Recall/Recalls', [
            'recalls' => RecallCase::with(['lot.product:id,name,sku', 'impacts.party:id,name'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
            'lots' => Lot::with('product:id,name,sku')
                ->where('company_id', $companyId)
                ->where('is_recalled', false)
                ->get(),
        ]);
    }

    public function initiateRecall(Request $request, CompanyContext $context, InitiateLotRecallAction $action): RedirectResponse
    {
        $data = $request->validate([
            'lot_id' => ['required', 'integer'],
            'reason' => ['required', 'string', 'max:255'],
        ]);

        $lot = Lot::where('company_id', $context->companyId())->findOrFail($data['lot_id']);
        $recall = $action->execute($lot, $data['reason'], $request->user()->id);

        return back()->with('success', "Recall {$recall->recall_number} initiated. Held: {$recall->company_held_qty}, Buyer Net: {$recall->buyer_outstanding_qty}.");
    }
}

