<?php

namespace App\Http\Controllers;

use App\Domains\Extended\Models\RiderLocation;
use App\Domains\Sales\Actions\RecordDeliveryProofAction;
use App\Domains\Sales\Models\DeliveryStop;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Domains\Treasury\Actions\RecordCollectionAction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApiV1Controller extends Controller
{
    public function stops(Request $request, CompanyContext $context): JsonResponse
    {
        $user = $request->user();
        $membership = $user->memberships()->where('is_active', true)->firstOrFail();
        $context->setFromUser($user, $membership->company_id);

        $stops = DeliveryStop::with(['customer:id,name,phone,address,city', 'lines.product:id,name,sku', 'lines.lot:id,batch_number,expiry_date'])
            ->whereHas('shipment', fn ($q) => $q->where('company_id', $context->companyId())->where('rider_id', $user->id))
            ->latest('id')
            ->get();

        return response()->json(['data' => $stops]);
    }

    public function deliverStop(DeliveryStop $stop, Request $request, CompanyContext $context, RecordDeliveryProofAction $action): JsonResponse
    {
        $user = $request->user();
        $membership = $user->memberships()->where('is_active', true)->firstOrFail();
        $context->setFromUser($user, $membership->company_id);

        abort_unless($stop->shipment->company_id === $context->companyId(), 403);

        $data = $request->validate([
            'delivery_date' => ['required', 'date'],
            'recipient_name' => ['nullable', 'string'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.stop_line_id' => ['required', 'integer'],
            'lines.*.qty_accepted' => ['required', 'numeric', 'gte:0'],
            'lines.*.qty_declined' => ['required', 'numeric', 'gte:0'],
        ]);

        $invoice = $action->execute($stop, $data['delivery_date'], $data['lines'], $data['recipient_name'] ?? null, true, $user->id);

        return response()->json(['invoice_number' => $invoice->invoice_number, 'grand_total' => $invoice->grand_total]);
    }

    public function collect(Request $request, CompanyContext $context, RecordCollectionAction $action): JsonResponse
    {
        $user = $request->user();
        $membership = $user->memberships()->where('is_active', true)->firstOrFail();
        $context->setFromUser($user, $membership->company_id);

        $data = $request->validate([
            'sales_invoice_id' => ['required', 'integer'],
            'collection_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'client_operation_id' => ['required', 'string', 'max:128'],
        ]);

        $invoice = SalesInvoice::where('company_id', $context->companyId())->findOrFail($data['sales_invoice_id']);
        $col = $action->execute(
            $context->companyId(),
            $context->branchId(),
            $invoice->customer_id,
            $user->id,
            $data['collection_date'],
            (float) $data['amount'],
            $invoice,
            'cash',
            $data['client_operation_id'],
        );

        return response()->json(['receipt_number' => $col->receipt_number, 'amount' => $col->amount]);
    }

    public function pingLocation(Request $request, CompanyContext $context): JsonResponse
    {
        $user = $request->user();
        $membership = $user->memberships()->where('is_active', true)->firstOrFail();
        $context->setFromUser($user, $membership->company_id);

        $data = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy_m' => ['nullable', 'numeric'],
            'shipment_id' => ['nullable', 'integer'],
        ]);

        $loc = RiderLocation::create([
            'company_id' => $context->companyId(),
            'rider_id' => $user->id,
            'shipment_id' => $data['shipment_id'] ?? null,
            'latitude' => $data['latitude'],
            'longitude' => $data['longitude'],
            'accuracy_m' => $data['accuracy_m'] ?? null,
            'recorded_at' => now(),
        ]);

        return response()->json(['id' => $loc->id, 'recorded_at' => $loc->recorded_at]);
    }
}

