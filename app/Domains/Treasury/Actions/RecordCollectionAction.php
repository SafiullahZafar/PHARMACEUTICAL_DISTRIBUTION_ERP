<?php

namespace App\Domains\Treasury\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Treasury\Models\Collection;
use App\Domains\Treasury\Models\CollectionAllocation;
use DomainException;
use Illuminate\Support\Facades\DB;

class RecordCollectionAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(
        int $companyId,
        int $branchId,
        int $customerId,
        int $collectorId,
        string $collectionDate,
        float $amount,
        SalesInvoice $invoice,
        string $paymentMethod = 'cash',
        ?string $clientOperationId = null,
        ?string $notes = null,
    ): Collection {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $customerId,
            $collectorId,
            $collectionDate,
            $amount,
            $invoice,
            $paymentMethod,
            $clientOperationId,
            $notes
        ): Collection {
            if ($clientOperationId !== null) {
                $existing = Collection::where('company_id', $companyId)
                    ->where('client_operation_id', $clientOperationId)
                    ->first();

                if ($existing) {
                    return $existing;
                }
            }

            $amount = round($amount, 2);
            if ($amount <= 0) {
                throw new DomainException('Collection amount must be positive.');
            }

            $invoice = SalesInvoice::lockForUpdate()->findOrFail($invoice->id);
            if ($invoice->company_id !== $companyId || $invoice->customer_id !== $customerId) {
                throw new DomainException('Invoice does not match company or customer.');
            }

            $outstanding = $invoice->outstandingBalance();
            if ($amount > $outstanding + 0.01) {
                throw new DomainException("Collection ({$amount}) exceeds invoice outstanding balance ({$outstanding}).");
            }

            $collection = Collection::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'customer_id' => $customerId,
                'collector_id' => $collectorId,
                'receipt_number' => $this->nextNumber->execute($companyId, 'collection', 'RCT', $branchId),
                'collection_date' => $collectionDate,
                'payment_method' => $paymentMethod,
                'amount' => $amount,
                'amount_handed_over' => 0,
                'status' => 'collected',
                'client_operation_id' => $clientOperationId,
                'notes' => $notes,
            ]);

            CollectionAllocation::create([
                'collection_id' => $collection->id,
                'sales_invoice_id' => $invoice->id,
                'amount_applied' => $amount,
            ]);

            $invoice->increment('amount_paid', $amount);
            $newOutstanding = $invoice->fresh()->outstandingBalance();
            $invoice->update([
                'status' => $newOutstanding <= 0.009 ? 'paid' : 'partially_paid',
            ]);

            $this->postJournal->execute(
                companyId: $companyId,
                entryDate: $collectionDate,
                sourceType: Collection::class,
                sourceId: $collection->id,
                sourceKey: "collection:{$collection->id}:collect",
                description: "COD Collection {$collection->receipt_number} for {$invoice->invoice_number}",
                lines: [
                    ['account_code' => '1050', 'debit' => $amount],
                    ['account_code' => '1200', 'credit' => $amount, 'party_id' => $customerId],
                ],
                branchId: $branchId,
                actorId: $collectorId,
            );

            return $collection->load('allocations');
        });
    }
}

