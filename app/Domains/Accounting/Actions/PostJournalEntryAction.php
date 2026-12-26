<?php

namespace App\Domains\Accounting\Actions;

use App\Domains\Accounting\Models\Account;
use App\Domains\Accounting\Models\JournalEntry;
use App\Domains\Accounting\Models\JournalLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\FiscalPeriod;
use DomainException;
use Illuminate\Support\Facades\DB;

class PostJournalEntryAction
{
    public function __construct(private NextDocumentNumberAction $nextNumber) {}

    /**
     * @param array<int, array{account_code: string, debit?: float, credit?: float, branch_id?: int|null, party_id?: int|null, memo?: string|null}> $lines
     */
    public function execute(
        int $companyId,
        string $entryDate,
        string $sourceType,
        int $sourceId,
        string $sourceKey,
        string $description,
        array $lines,
        ?int $branchId = null,
        ?int $actorId = null,
    ): JournalEntry {
        return DB::transaction(function () use (
            $companyId,
            $entryDate,
            $sourceType,
            $sourceId,
            $sourceKey,
            $description,
            $lines,
            $branchId,
            $actorId
        ): JournalEntry {
            $existing = JournalEntry::where('company_id', $companyId)
                ->where('source_key', $sourceKey)
                ->first();

            if ($existing) {
                return $existing;
            }

            $totalDebit = 0.0;
            $totalCredit = 0.0;
            foreach ($lines as $line) {
                $totalDebit += round((float) ($line['debit'] ?? 0), 2);
                $totalCredit += round((float) ($line['credit'] ?? 0), 2);
            }

            if (abs($totalDebit - $totalCredit) > 0.009 || $totalDebit <= 0) {
                throw new DomainException("Unbalanced journal entry ({$sourceKey}): debit={$totalDebit}, credit={$totalCredit}.");
            }

            $period = FiscalPeriod::where('company_id', $companyId)
                ->whereDate('start_date', '<=', $entryDate)
                ->whereDate('end_date', '>=', $entryDate)
                ->first();

            if ($period && ! $period->isOpen()) {
                throw new DomainException("Fiscal period {$period->name} is closed.");
            }

            $entry = JournalEntry::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'fiscal_period_id' => $period?->id,
                'entry_number' => $this->nextNumber->execute($companyId, 'journal_entry', 'JE'),
                'entry_date' => $entryDate,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'source_key' => $sourceKey,
                'description' => $description,
                'status' => 'posted',
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $accounts = Account::where('company_id', $companyId)
                ->whereIn('code', collect($lines)->pluck('account_code')->unique())
                ->get()
                ->keyBy('code');

            foreach ($lines as $line) {
                $account = $accounts->get($line['account_code']);
                if (! $account) {
                    throw new DomainException("Account code {$line['account_code']} not found for company {$companyId}.");
                }

                JournalLine::create([
                    'journal_entry_id' => $entry->id,
                    'account_id' => $account->id,
                    'branch_id' => $line['branch_id'] ?? $branchId,
                    'party_id' => $line['party_id'] ?? null,
                    'debit' => round((float) ($line['debit'] ?? 0), 2),
                    'credit' => round((float) ($line['credit'] ?? 0), 2),
                    'memo' => $line['memo'] ?? null,
                ]);
            }

            return $entry->load('lines.account');
        });
    }
}

