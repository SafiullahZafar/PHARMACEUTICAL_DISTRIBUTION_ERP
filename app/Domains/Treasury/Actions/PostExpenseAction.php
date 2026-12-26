<?php

namespace App\Domains\Treasury\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Treasury\Models\Expense;
use App\Domains\Treasury\Models\Till;
use DomainException;
use Illuminate\Support\Facades\DB;

class PostExpenseAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(
        int $companyId,
        int $branchId,
        string $expenseDate,
        string $category,
        string $description,
        float $amount,
        ?int $tillId = null,
        ?int $actorId = null,
    ): Expense {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $expenseDate,
            $category,
            $description,
            $amount,
            $tillId,
            $actorId
        ): Expense {
            $amount = round($amount, 2);
            if ($amount <= 0) {
                throw new DomainException('Expense amount must be positive.');
            }

            $creditAccount = '1100';
            $paymentSource = 'bank';

            if ($tillId !== null) {
                $till = Till::where('company_id', $companyId)->lockForUpdate()->findOrFail($tillId);
                if ((float) $till->current_balance < $amount) {
                    throw new DomainException("Insufficient till balance ({$till->current_balance}) for expense ({$amount}).");
                }
                $till->decrement('current_balance', $amount);
                $creditAccount = '1010';
                $paymentSource = 'till';
            }

            $expense = Expense::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'till_id' => $tillId,
                'expense_number' => $this->nextNumber->execute($companyId, 'expense', 'EXP', $branchId),
                'expense_date' => $expenseDate,
                'category' => $category,
                'description' => $description,
                'amount' => $amount,
                'payment_source' => $paymentSource,
                'status' => 'posted',
                'approved_by' => $actorId ?? auth()->id(),
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $this->postJournal->execute(
                companyId: $companyId,
                entryDate: $expenseDate,
                sourceType: Expense::class,
                sourceId: $expense->id,
                sourceKey: "expense:{$expense->id}:post",
                description: "Expense {$expense->expense_number}: {$description}",
                lines: [
                    ['account_code' => '6100', 'debit' => $amount],
                    ['account_code' => $creditAccount, 'credit' => $amount],
                ],
                branchId: $branchId,
                actorId: $actorId,
            );

            return $expense;
        });
    }
}

