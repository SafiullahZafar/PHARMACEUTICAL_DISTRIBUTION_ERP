<?php

namespace App\Domains\Treasury\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Treasury\Models\Collection;
use App\Domains\Treasury\Models\RiderHandover;
use App\Domains\Treasury\Models\Till;
use DomainException;
use Illuminate\Support\Facades\DB;

class VerifyRiderHandoverAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(
        int $companyId,
        int $branchId,
        int $riderId,
        int $tillId,
        string $handoverDate,
        float $actualAmount,
        ?int $cashierId = null,
        ?string $notes = null,
    ): RiderHandover {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $riderId,
            $tillId,
            $handoverDate,
            $actualAmount,
            $cashierId,
            $notes
        ): RiderHandover {
            $actualAmount = round($actualAmount, 2);
            if ($actualAmount <= 0) {
                throw new DomainException('Handover amount must be positive.');
            }

            $till = Till::where('company_id', $companyId)->lockForUpdate()->findOrFail($tillId);

            // Lock rider's unverified cash collections
            $openCollections = Collection::where('company_id', $companyId)
                ->where('collector_id', $riderId)
                ->where('payment_method', 'cash')
                ->whereIn('status', ['collected', 'partially_handed_over'])
                ->orderBy('collection_date')
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $expectedAmount = round((float) $openCollections->sum(
                fn (Collection $c) => (float) $c->amount - (float) $c->amount_handed_over
            ), 2);

            if ($expectedAmount <= 0) {
                throw new DomainException('Rider has no outstanding cash custody to hand over.');
            }

            if ($actualAmount > $expectedAmount + 0.01) {
                throw new DomainException("Actual handover ({$actualAmount}) exceeds rider custody ({$expectedAmount}).");
            }

            $remainingToAllocate = $actualAmount;
            foreach ($openCollections as $col) {
                if ($remainingToAllocate <= 0) {
                    break;
                }

                $unsettled = round((float) $col->amount - (float) $col->amount_handed_over, 2);
                $apply = min($remainingToAllocate, $unsettled);
                $newHandedOver = round((float) $col->amount_handed_over + $apply, 2);

                $col->update([
                    'amount_handed_over' => $newHandedOver,
                    'status' => abs($newHandedOver - (float) $col->amount) < 0.01 ? 'verified' : 'partially_handed_over',
                ]);

                $remainingToAllocate = round($remainingToAllocate - $apply, 2);
            }

            $discrepancy = round($expectedAmount - $actualAmount, 2);

            $handover = RiderHandover::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'rider_id' => $riderId,
                'cashier_id' => $cashierId ?? auth()->id(),
                'till_id' => $till->id,
                'handover_number' => $this->nextNumber->execute($companyId, 'rider_handover', 'HND', $branchId),
                'handover_date' => $handoverDate,
                'expected_amount' => $expectedAmount,
                'actual_amount' => $actualAmount,
                'discrepancy_amount' => $discrepancy,
                'status' => $discrepancy > 0.009 ? 'discrepancy_open' : 'verified',
                'notes' => $notes,
            ]);

            $till->increment('current_balance', $actualAmount);

            $this->postJournal->execute(
                companyId: $companyId,
                entryDate: $handoverDate,
                sourceType: RiderHandover::class,
                sourceId: $handover->id,
                sourceKey: "handover:{$handover->id}:verify",
                description: "Rider Cash Handover {$handover->handover_number} to {$till->name}",
                lines: [
                    ['account_code' => '1010', 'debit' => $actualAmount],
                    ['account_code' => '1050', 'credit' => $actualAmount],
                ],
                branchId: $branchId,
                actorId: $cashierId,
            );

            return $handover;
        });
    }
}

