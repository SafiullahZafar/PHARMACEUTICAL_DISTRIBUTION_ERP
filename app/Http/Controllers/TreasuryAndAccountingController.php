<?php

namespace App\Http\Controllers;

use App\Domains\Accounting\Models\Account;
use App\Domains\Accounting\Models\JournalEntry;
use App\Domains\Accounting\Queries\OwnerReconciliationQuery;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Domains\Treasury\Actions\PostExpenseAction;
use App\Domains\Treasury\Actions\VerifyRiderHandoverAction;
use App\Domains\Treasury\Models\Collection;
use App\Domains\Treasury\Models\Expense;
use App\Domains\Treasury\Models\RiderHandover;
use App\Domains\Treasury\Models\Till;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TreasuryAndAccountingController extends Controller
{
    public function riderCustody(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        $riders = Membership::with('user:id,name')
            ->where('company_id', $companyId)
            ->whereIn('role_name', ['rider', 'collector', 'group_owner'])
            ->get()
            ->map(function ($m) use ($companyId) {
                $custody = (float) Collection::where('company_id', $companyId)
                    ->where('collector_id', $m->user_id)
                    ->whereIn('status', ['collected', 'partially_handed_over'])
                    ->selectRaw('COALESCE(SUM(amount - amount_handed_over), 0) as custody')
                    ->value('custody');

                return [
                    'id' => $m->user_id,
                    'name' => $m->user?->name,
                    'custody_amount' => $custody,
                ];
            })
            ->filter(fn ($r) => $r['id'] !== null)
            ->values();

        return Inertia::render('Treasury/RiderCustody', [
            'riders' => $riders,
            'tills' => Till::where('company_id', $companyId)->where('is_active', true)->get(),
            'handovers' => RiderHandover::with(['rider:id,name', 'cashier:id,name', 'till:id,name'])
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(15),
        ]);
    }

    public function verifyHandover(Request $request, CompanyContext $context, VerifyRiderHandoverAction $action): RedirectResponse
    {
        $data = $request->validate([
            'rider_id' => ['required', 'integer'],
            'till_id' => ['required', 'integer'],
            'handover_date' => ['required', 'date'],
            'actual_amount' => ['required', 'numeric', 'gt:0'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $handover = $action->execute(
                companyId: $context->companyId(),
                branchId: $context->branchId(),
                riderId: (int) $data['rider_id'],
                tillId: (int) $data['till_id'],
                handoverDate: $data['handover_date'],
                actualAmount: (float) $data['actual_amount'],
                cashierId: $request->user()->id,
                notes: $data['notes'] ?? null,
            );
        } catch (DomainException $e) {
            return back()->withErrors(['handover' => $e->getMessage()]);
        }

        return back()->with('success', "Handover {$handover->handover_number} recorded ({$handover->status}).");
    }

    public function expensesIndex(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Treasury/Expenses', [
            'expenses' => Expense::with('till:id,name')
                ->where('company_id', $companyId)
                ->latest()
                ->paginate(20),
            'tills' => Till::where('company_id', $companyId)->where('is_active', true)->get(['id', 'name', 'current_balance']),
        ]);
    }

    public function storeExpense(Request $request, CompanyContext $context, PostExpenseAction $action): RedirectResponse
    {
        $data = $request->validate([
            'expense_date' => ['required', 'date'],
            'category' => ['required', 'string', 'max:64'],
            'description' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'till_id' => ['nullable', 'integer'],
        ]);

        try {
            $exp = $action->execute(
                companyId: $context->companyId(),
                branchId: $context->branchId(),
                expenseDate: $data['expense_date'],
                category: $data['category'],
                description: $data['description'],
                amount: (float) $data['amount'],
                tillId: $data['till_id'] ? (int) $data['till_id'] : null,
                actorId: $request->user()->id,
            );
        } catch (DomainException $e) {
            return back()->withErrors(['expense' => $e->getMessage()]);
        }

        return back()->with('success', "Expense {$exp->expense_number} posted.");
    }

    public function ledger(CompanyContext $context, OwnerReconciliationQuery $reconciliationQuery): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Accounting/GeneralLedger', [
            'entries' => JournalEntry::with('lines.account:id,code,name')
                ->where('company_id', $companyId)
                ->latest('id')
                ->paginate(20),
            'reconciliation' => $reconciliationQuery->execute($companyId),
            'accounts' => Account::where('company_id', $companyId)->orderBy('code')->get(),
        ]);
    }
}

