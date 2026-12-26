<?php

namespace App\Domains\Accounting\Queries;

use App\Domains\Accounting\Models\Account;
use App\Domains\Accounting\Models\JournalEntry;
use App\Domains\Accounting\Models\JournalLine;
use App\Domains\Inventory\Models\StockBalance;
use Illuminate\Support\Facades\DB;

class OwnerReconciliationQuery
{
    public function execute(int $companyId): array
    {
        $balances = JournalLine::query()
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_lines.journal_entry_id')
            ->join('accounts', 'accounts.id', '=', 'journal_lines.account_id')
            ->where('journal_entries.company_id', $companyId)
            ->where('journal_entries.status', 'posted')
            ->groupBy('accounts.code', 'accounts.name', 'accounts.type')
            ->select(
                'accounts.code',
                'accounts.name',
                'accounts.type',
                DB::raw('SUM(journal_lines.debit) as total_debit'),
                DB::raw('SUM(journal_lines.credit) as total_credit')
            )
            ->get()
            ->keyBy('code');

        $bal = function (string $code) use ($balances): float {
            $row = $balances->get($code);
            if (! $row) {
                return 0.0;
            }
            $net = (float) $row->total_debit - (float) $row->total_credit;
            if (in_array($row->type, ['liability', 'equity', 'revenue'], true)) {
                return round(-$net, 2);
            }

            return round($net, 2);
        };

        $grossSales = $bal('4000');
        $salesReturnsRow = $balances->get('4100');
        $salesReturns = $salesReturnsRow
            ? round((float) $salesReturnsRow->total_debit - (float) $salesReturnsRow->total_credit, 2)
            : 0.0;
        $netSales = round($grossSales - $salesReturns, 2);
        $netCogs = $bal('5000');
        $grossProfit = round($netSales - $netCogs, 2);
        $expenses = $bal('6100');
        $netProfit = round($grossProfit - $expenses, 2);

        $cashInTill = $bal('1010');
        $riderCustody = $bal('1050');
        $bankCash = $bal('1100');
        $availableCash = round($cashInTill + $bankCash, 2);
        $accountsReceivable = $bal('1200');
        $inventorySaleable = $bal('1300');
        $inventoryQuarantine = $bal('1310');
        $inventoryTransit = $bal('1320');
        $totalInventoryValue = round($inventorySaleable + $inventoryQuarantine + $inventoryTransit, 2);
        $totalAssets = round($availableCash + $riderCustody + $accountsReceivable + $totalInventoryValue, 2);

        $accountsPayable = $bal('2000');
        $grni = $bal('2110');
        $totalLiabilities = round($accountsPayable + $grni, 2);
        $openingEquity = $bal('3000');
        $totalEquity = round($openingEquity + $netProfit, 2);

        $totalGlDebits = round((float) $balances->sum('total_debit'), 2);
        $totalGlCredits = round((float) $balances->sum('total_credit'), 2);

        $stockQtySummary = StockBalance::where('company_id', $companyId)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN quality_bucket = 'saleable' THEN qty_on_hand ELSE 0 END), 0) as saleable_qty,
                COALESCE(SUM(CASE WHEN quality_bucket = 'saleable' THEN qty_on_hand - qty_reserved ELSE 0 END), 0) as available_qty,
                COALESCE(SUM(CASE WHEN quality_bucket IN ('quarantine', 'recalled') THEN qty_on_hand ELSE 0 END), 0) as held_qty,
                COALESCE(SUM(CASE WHEN quality_bucket = 'in_transit' THEN qty_on_hand ELSE 0 END), 0) as in_transit_qty
            ")
            ->first();

        return [
            'net_sales' => $netSales,
            'gross_sales' => $grossSales,
            'sales_returns' => $salesReturns,
            'net_cogs' => $netCogs,
            'gross_profit' => $grossProfit,
            'gross_margin_pct' => $netSales > 0 ? round(($grossProfit / $netSales) * 100, 2) : null,
            'operating_expenses' => $expenses,
            'net_profit' => $netProfit,
            'cash_in_till' => $cashInTill,
            'bank_cash' => $bankCash,
            'available_cash' => $availableCash,
            'rider_custody' => $riderCustody,
            'accounts_receivable' => $accountsReceivable,
            'inventory_value' => $totalInventoryValue,
            'inventory_saleable_value' => $inventorySaleable,
            'inventory_quarantine_value' => $inventoryQuarantine,
            'inventory_transit_value' => $inventoryTransit,
            'total_assets' => $totalAssets,
            'accounts_payable' => $accountsPayable,
            'grni' => $grni,
            'total_liabilities' => $totalLiabilities,
            'total_equity' => $totalEquity,
            'gl_balanced' => abs($totalGlDebits - $totalGlCredits) < 0.01,
            'gl_debits' => $totalGlDebits,
            'gl_credits' => $totalGlCredits,
            'journal_count' => JournalEntry::where('company_id', $companyId)->count(),
            'stock_qty' => [
                'saleable' => (float) ($stockQtySummary->saleable_qty ?? 0),
                'available' => (float) ($stockQtySummary->available_qty ?? 0),
                'held' => (float) ($stockQtySummary->held_qty ?? 0),
                'in_transit' => (float) ($stockQtySummary->in_transit_qty ?? 0),
            ],
            'trial_balance' => $balances->values()->all(),
        ];
    }
}
