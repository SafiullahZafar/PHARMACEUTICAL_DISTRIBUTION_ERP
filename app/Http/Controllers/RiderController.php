<?php

namespace App\Http\Controllers;

use App\Domains\Sales\Actions\RecordDeliveryProofAction;
use App\Domains\Sales\Models\DeliveryStop;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Domains\Treasury\Actions\RecordCollectionAction;
use App\Domains\Treasury\Models\Collection;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RiderController extends Controller
{
    public function stops(Request $request, CompanyContext $context): Response
    {
        $companyId = $context->companyId();
        $user = $request->user();

        $stopsQuery = DeliveryStop::with(['shipment:id,shipment_number,rider_id,vehicle_no', 'customer:id,name,phone,address,city', 'salesOrder:id,order_number,grand_total', 'lines.product:id,name,sku', 'lines.lot:id,batch_number,expiry_date'])
            ->whereHas('shipment', function ($q) use ($companyId, $user, $context) {
                $q->where('company_id', $companyId);
                if ($context->membership()?->role_name === 'rider') {
                    $q->where('rider_id', $user->id);
                }
            })
            ->latest('id');

        $openInvoices = SalesInvoice::with('customer:id,name')
            ->where('company_id', $companyId)
            ->whereIn('status', ['posted', 'partially_paid'])
            ->latest()
            ->get();

        $custody = (float) Collection::where('company_id', $companyId)
            ->where('collector_id', $user->id)
            ->whereIn('status', ['collected', 'partially_handed_over'])
            ->selectRaw('COALESCE(SUM(amount - amount_handed_over), 0) as custody')
            ->value('custody');

        return Inertia::render('Rider/Stops', [
            'stops' => $stopsQuery->get(),
            'openInvoices' => $openInvoices,
            'riderCustody' => $custody,
        ]);
    }

    public function deliverStop(DeliveryStop $stop, Request $request, CompanyContext $context, RecordDeliveryProofAction $action): RedirectResponse
    {
        abort_unless($stop->shipment->company_id === $context->companyId(), 403);

        $data = $request->validate([
            'delivery_date' => ['required', 'date'],
            'recipient_name' => ['nullable', 'string', 'max:255'],
            'close_remainder' => ['boolean'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.stop_line_id' => ['required', 'integer'],
            'lines.*.qty_accepted' => ['required', 'numeric', 'gte:0'],
            'lines.*.qty_declined' => ['required', 'numeric', 'gte:0'],
            'lines.*.decline_reason' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $invoice = $action->execute(
                stop: $stop,
                deliveryDate: $data['delivery_date'],
                lineResults: $data['lines'],
                recipientName: $data['recipient_name'] ?? null,
                closeRemainder: (bool) ($data['close_remainder'] ?? true),
                actorId: $request->user()->id,
            );
        } catch (DomainException $e) {
            return back()->withErrors(['delivery' => $e->getMessage()]);
        }

        return back()->with('success', "Delivery proof recorded. Invoice {$invoice->invoice_number} posted.");
    }

    public function collectCod(Request $request, CompanyContext $context, RecordCollectionAction $action): RedirectResponse
    {
        $data = $request->validate([
            'sales_invoice_id' => ['required', 'integer'],
            'collection_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'payment_method' => ['required', 'in:cash,bank_transfer,cheque'],
            'client_operation_id' => ['nullable', 'string', 'max:128'],
        ]);

        $invoice = SalesInvoice::where('company_id', $context->companyId())->findOrFail($data['sales_invoice_id']);

        try {
            $col = $action->execute(
                companyId: $context->companyId(),
                branchId: $context->branchId(),
                customerId: $invoice->customer_id,
                collectorId: $request->user()->id,
                collectionDate: $data['collection_date'],
                amount: (float) $data['amount'],
                invoice: $invoice,
                paymentMethod: $data['payment_method'],
                clientOperationId: $data['client_operation_id'] ?? null,
            );
        } catch (DomainException $e) {
            return back()->withErrors(['collection' => $e->getMessage()]);
        }

        return back()->with('success', "COD Receipt {$col->receipt_number} recorded.");
    }
}

