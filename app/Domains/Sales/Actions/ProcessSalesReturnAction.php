<?php

namespace App\Domains\Sales\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesInvoiceLine;
use App\Domains\Sales\Models\SalesReturn;
use App\Domains\Sales\Models\SalesReturnLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Bin;
use DomainException;
use Illuminate\Support\Facades\DB;

class ProcessSalesReturnAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private ApplyStockMovementAction $stockMovement,
        private PostJournalEntryAction $postJournal,
    ) {}

    /**
     * @param array<int, array{invoice_line_id: int, qty_returned: float, is_recoverable?: bool}> $lines
     */
    public function execute(
        SalesInvoice $invoice,
        string $returnDate,
        string $reason,
        array $lines,
        ?int $actorId = null,
    ): SalesReturn {
        return DB::transaction(function () use ($invoice, $returnDate, $reason, $lines, $actorId): SalesReturn {
            $invoice = SalesInvoice::with(['lines', 'salesOrder'])->lockForUpdate()->findOrFail($invoice->id);
            $warehouseId = $invoice->salesOrder->warehouse_id;

            $quarantineBin = Bin::firstOrCreate(
                ['warehouse_id' => $warehouseId, 'code' => 'QUAR-01'],
                ['company_id' => $invoice->company_id, 'zone' => 'Quarantine', 'bin_type' => 'quarantine', 'is_active' => true]
            );

            $return = SalesReturn::create([
                'company_id' => $invoice->company_id,
                'branch_id' => $invoice->branch_id,
                'customer_id' => $invoice->customer_id,
                'sales_invoice_id' => $invoice->id,
                'return_number' => $this->nextNumber->execute($invoice->company_id, 'sales_return', 'SRN', $invoice->branch_id),
                'return_date' => $returnDate,
                'status' => 'approved',
                'reason' => $reason,
                'approved_by' => $actorId ?? auth()->id(),
                'approved_at' => now(),
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $totalCredit = 0.0;
            $totalCostRecovered = 0.0;

            foreach ($lines as $lineData) {
                $qtyReturned = round((float) $lineData['qty_returned'], 4);
                if ($qtyReturned <= 0) {
                    throw new DomainException('Returned quantity must be positive.');
                }

                /** @var SalesInvoiceLine $invLine */
                $invLine = $invoice->lines->firstWhere('id', $lineData['invoice_line_id']);
                if (! $invLine) {
                    throw new DomainException('Invoice line does not belong to this invoice.');
                }

                $alreadyReturned = (float) SalesReturnLine::where('sales_invoice_line_id', $invLine->id)
                    ->sum('qty_returned');

                if (($alreadyReturned + $qtyReturned) > (float) $invLine->qty + 0.0001) {
                    throw new DomainException("Cannot return {$qtyReturned}; only " . ((float) $invLine->qty - $alreadyReturned) . " remaining.");
                }

                $isRecoverable = (bool) ($lineData['is_recoverable'] ?? true);
                $lineCredit = round($qtyReturned * (float) $invLine->unit_price, 2);
                $lineCost = round($qtyReturned * (float) $invLine->unit_cost, 2);

                $totalCredit += $lineCredit;
                if ($isRecoverable) {
                    $totalCostRecovered += $lineCost;
                }

                $retLine = SalesReturnLine::create([
                    'sales_return_id' => $return->id,
                    'sales_invoice_line_id' => $invLine->id,
                    'product_id' => $invLine->product_id,
                    'lot_id' => $invLine->lot_id,
                    'cost_layer_id' => $invLine->cost_layer_id,
                    'qty_returned' => $qtyReturned,
                    'unit_price' => $invLine->unit_price,
                    'unit_cost' => $invLine->unit_cost,
                    'line_credit' => $lineCredit,
                    'is_recoverable' => $isRecoverable,
                ]);

                if ($isRecoverable) {
                    $this->stockMovement->execute(
                        companyId: $invoice->company_id,
                        branchId: $invoice->branch_id,
                        warehouseId: $warehouseId,
                        binId: $quarantineBin->id,
                        productId: $invLine->product_id,
                        lotId: $invLine->lot_id,
                        costLayerId: $invLine->cost_layer_id,
                        movementType: 'return_to_quarantine',
                        qualityBucket: 'quarantine',
                        qtyDelta: $qtyReturned,
                        unitCost: (float) $invLine->unit_cost,
                        sourceType: SalesReturn::class,
                        sourceId: $return->id,
                        sourceLineId: $retLine->id,
                        actorId: $actorId,
                        notes: "Sales return {$return->return_number} recovered into quarantine",
                    );
                }
            }

            // Prevent over-crediting beyond invoice outstanding if no refund
            $invoice->increment('amount_credited', round($totalCredit, 2));
            if ($invoice->outstandingBalance() <= 0.009) {
                $invoice->update(['status' => 'paid']);
            }

            $return->update([
                'total_credit' => round($totalCredit, 2),
                'total_cost_recovered' => round($totalCostRecovered, 2),
            ]);

            $journalLines = [
                ['account_code' => '4100', 'debit' => round($totalCredit, 2), 'party_id' => $invoice->customer_id],
                ['account_code' => '1200', 'credit' => round($totalCredit, 2), 'party_id' => $invoice->customer_id],
            ];

            if ($totalCostRecovered > 0) {
                $journalLines[] = ['account_code' => '1310', 'debit' => round($totalCostRecovered, 2)];
                $journalLines[] = ['account_code' => '5000', 'credit' => round($totalCostRecovered, 2)];
            }

            $this->postJournal->execute(
                companyId: $invoice->company_id,
                entryDate: $returnDate,
                sourceType: SalesReturn::class,
                sourceId: $return->id,
                sourceKey: "sales_return:{$return->id}:approve",
                description: "Sales Return {$return->return_number} against {$invoice->invoice_number}",
                lines: $journalLines,
                branchId: $invoice->branch_id,
                actorId: $actorId,
            );

            return $return->load('lines');
        });
    }
}

