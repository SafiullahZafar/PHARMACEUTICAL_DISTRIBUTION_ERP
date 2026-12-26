<?php

namespace App\Domains\Sales\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Sales\Models\DeliveryStop;
use App\Domains\Sales\Models\DeliveryStopLine;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesInvoiceLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Bin;
use DomainException;
use Illuminate\Support\Facades\DB;

class RecordDeliveryProofAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private ApplyStockMovementAction $stockMovement,
        private PostJournalEntryAction $postJournal,
    ) {}

    /**
     * @param array<int, array{stop_line_id: int, qty_accepted: float, qty_declined?: float, decline_reason?: string|null}> $lineResults
     */
    public function execute(
        DeliveryStop $stop,
        string $deliveryDate,
        array $lineResults,
        ?string $recipientName = null,
        bool $closeRemainder = true,
        ?int $actorId = null,
    ): SalesInvoice {
        return DB::transaction(function () use (
            $stop,
            $deliveryDate,
            $lineResults,
            $recipientName,
            $closeRemainder,
            $actorId
        ): SalesInvoice {
            $stop = DeliveryStop::with(['shipment', 'salesOrder', 'lines'])->lockForUpdate()->findOrFail($stop->id);
            $shipment = $stop->shipment;
            $order = $stop->salesOrder;

            if (in_array($stop->status, ['delivered', 'partial'], true)) {
                throw new DomainException('Delivery proof has already been recorded for this stop.');
            }

            $dispatchBin = Bin::where('warehouse_id', $shipment->warehouse_id)
                ->where('bin_type', 'dispatch')
                ->firstOrFail();

            $quarantineBin = Bin::firstOrCreate(
                ['warehouse_id' => $shipment->warehouse_id, 'code' => 'QUAR-01'],
                ['company_id' => $shipment->company_id, 'zone' => 'Quarantine', 'bin_type' => 'quarantine', 'is_active' => true]
            );

            $resultsById = collect($lineResults)->keyBy('stop_line_id');

            $invoice = SalesInvoice::create([
                'company_id' => $shipment->company_id,
                'branch_id' => $shipment->branch_id,
                'customer_id' => $stop->customer_id,
                'sales_order_id' => $order->id,
                'delivery_stop_id' => $stop->id,
                'invoice_number' => $this->nextNumber->execute($shipment->company_id, 'sales_invoice', 'INV', $shipment->branch_id),
                'invoice_date' => $deliveryDate,
                'due_date' => $deliveryDate,
                'subtotal' => 0,
                'grand_total' => 0,
                'cogs_total' => 0,
                'status' => 'posted',
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $invoiceSubtotal = 0.0;
            $invoiceCogs = 0.0;
            $declinedCostTotal = 0.0;
            $anyDeclined = false;

            foreach ($stop->lines as $stopLine) {
                /** @var DeliveryStopLine $stopLine */
                $res = $resultsById->get($stopLine->id);
                $qtyAccepted = round((float) ($res['qty_accepted'] ?? $stopLine->qty_dispatched), 4);
                $qtyDeclined = round((float) ($res['qty_declined'] ?? ($stopLine->qty_dispatched - $qtyAccepted)), 4);

                if (abs(($qtyAccepted + $qtyDeclined) - (float) $stopLine->qty_dispatched) > 0.0001) {
                    throw new DomainException("Accepted + declined must equal dispatched quantity ({$stopLine->qty_dispatched}).");
                }

                $unitCost = (float) $stopLine->unit_cost;
                $unitPrice = (float) $stopLine->unit_price;

                // Deduct accepted qty from in_transit as delivery
                if ($qtyAccepted > 0) {
                    $this->stockMovement->execute(
                        companyId: $shipment->company_id,
                        branchId: $shipment->branch_id,
                        warehouseId: $shipment->warehouse_id,
                        binId: $dispatchBin->id,
                        productId: $stopLine->product_id,
                        lotId: $stopLine->lot_id,
                        costLayerId: $stopLine->cost_layer_id,
                        movementType: 'delivery',
                        qualityBucket: 'in_transit',
                        qtyDelta: -$qtyAccepted,
                        unitCost: $unitCost,
                        sourceType: SalesInvoice::class,
                        sourceId: $invoice->id,
                        sourceLineId: $stopLine->id,
                        actorId: $actorId,
                        notes: "Delivered to customer on {$invoice->invoice_number}",
                    );

                    $lineTotal = round($qtyAccepted * $unitPrice, 2);
                    $lineCogs = round($qtyAccepted * $unitCost, 2);
                    $invoiceSubtotal += $lineTotal;
                    $invoiceCogs += $lineCogs;

                    SalesInvoiceLine::create([
                        'sales_invoice_id' => $invoice->id,
                        'sales_order_line_id' => $stopLine->sales_order_line_id,
                        'delivery_stop_line_id' => $stopLine->id,
                        'product_id' => $stopLine->product_id,
                        'lot_id' => $stopLine->lot_id,
                        'cost_layer_id' => $stopLine->cost_layer_id,
                        'qty' => $qtyAccepted,
                        'unit_price' => $unitPrice,
                        'unit_cost' => $unitCost,
                        'line_total' => $lineTotal,
                        'line_cogs' => $lineCogs,
                    ]);
                }

                // Move declined qty from in_transit to quarantine
                if ($qtyDeclined > 0) {
                    $anyDeclined = true;
                    $declinedCostTotal += round($qtyDeclined * $unitCost, 2);

                    $this->stockMovement->execute(
                        companyId: $shipment->company_id,
                        branchId: $shipment->branch_id,
                        warehouseId: $shipment->warehouse_id,
                        binId: $dispatchBin->id,
                        productId: $stopLine->product_id,
                        lotId: $stopLine->lot_id,
                        costLayerId: $stopLine->cost_layer_id,
                        movementType: 'return_to_quarantine',
                        qualityBucket: 'in_transit',
                        qtyDelta: -$qtyDeclined,
                        unitCost: $unitCost,
                        sourceType: DeliveryStop::class,
                        sourceId: $stop->id,
                        sourceLineId: $stopLine->id,
                        actorId: $actorId,
                        notes: "Declined at door: " . ($res['decline_reason'] ?? 'Buyer declined'),
                    );

                    $this->stockMovement->execute(
                        companyId: $shipment->company_id,
                        branchId: $shipment->branch_id,
                        warehouseId: $shipment->warehouse_id,
                        binId: $quarantineBin->id,
                        productId: $stopLine->product_id,
                        lotId: $stopLine->lot_id,
                        costLayerId: $stopLine->cost_layer_id,
                        movementType: 'return_to_quarantine',
                        qualityBucket: 'quarantine',
                        qtyDelta: $qtyDeclined,
                        unitCost: $unitCost,
                        sourceType: DeliveryStop::class,
                        sourceId: $stop->id,
                        sourceLineId: $stopLine->id,
                        actorId: $actorId,
                        notes: "Received declined goods into quarantine",
                    );
                }

                $stopLine->update([
                    'qty_accepted' => $qtyAccepted,
                    'qty_declined' => $qtyDeclined,
                    'decline_reason' => $res['decline_reason'] ?? null,
                ]);

                $soLine = $stopLine->salesOrderLine;
                $soLine->increment('qty_delivered', $qtyAccepted);
                $soLine->increment('qty_declined', $qtyDeclined);
            }

            $invoice->update([
                'subtotal' => round($invoiceSubtotal, 2),
                'grand_total' => round($invoiceSubtotal, 2),
                'cogs_total' => round($invoiceCogs, 2),
            ]);

            $stop->update([
                'status' => $anyDeclined ? 'partial' : 'delivered',
                'recipient_name' => $recipientName ?? 'Receiver',
                'delivered_at' => now(),
            ]);

            $shipment->update([
                'status' => 'completed',
                'completed_at' => now(),
            ]);

            $order->update([
                'status' => ($anyDeclined && ! $closeRemainder) ? 'partially_delivered' : ($closeRemainder ? 'closed' : 'delivered'),
            ]);

            if ($invoiceSubtotal > 0) {
                $this->postJournal->execute(
                    companyId: $shipment->company_id,
                    entryDate: $deliveryDate,
                    sourceType: SalesInvoice::class,
                    sourceId: $invoice->id,
                    sourceKey: "invoice:{$invoice->id}:post",
                    description: "Sales Invoice {$invoice->invoice_number} (Accepted Delivery)",
                    lines: [
                        ['account_code' => '1200', 'debit' => round($invoiceSubtotal, 2), 'party_id' => $stop->customer_id],
                        ['account_code' => '4000', 'credit' => round($invoiceSubtotal, 2), 'party_id' => $stop->customer_id],
                        ['account_code' => '5000', 'debit' => round($invoiceCogs, 2)],
                        ['account_code' => '1320', 'credit' => round($invoiceCogs, 2)],
                    ],
                    branchId: $shipment->branch_id,
                    actorId: $actorId,
                );
            }

            if ($declinedCostTotal > 0) {
                $this->postJournal->execute(
                    companyId: $shipment->company_id,
                    entryDate: $deliveryDate,
                    sourceType: DeliveryStop::class,
                    sourceId: $stop->id,
                    sourceKey: "stop:{$stop->id}:declined_quarantine",
                    description: "Declined stock returned to Quarantine (Stop {$stop->id})",
                    lines: [
                        ['account_code' => '1310', 'debit' => round($declinedCostTotal, 2)],
                        ['account_code' => '1320', 'credit' => round($declinedCostTotal, 2)],
                    ],
                    branchId: $shipment->branch_id,
                    actorId: $actorId,
                );
            }

            return $invoice->load('lines.lot', 'lines.product');
        });
    }
}

