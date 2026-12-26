<?php

namespace App\Http\Controllers;

use App\Domains\Accounting\Queries\OwnerReconciliationQuery;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Purchasing\Models\GoodsReceipt;
use App\Domains\Recall\Models\RecallCase;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesOrder;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Domains\Treasury\Models\RiderHandover;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(CompanyContext $context, OwnerReconciliationQuery $reconciliationQuery): Response
    {
        $companyId = $context->companyId();
        $reconciliation = $reconciliationQuery->execute($companyId);

        $expiringLots = Lot::with('product:id,name,sku')
            ->where('company_id', $companyId)
            ->where('is_recalled', false)
            ->whereDate('expiry_date', '<=', now()->addDays(150))
            ->orderBy('expiry_date')
            ->limit(8)
            ->get();

        $pendingQuarantineCount = GoodsReceipt::where('company_id', $companyId)
            ->where('status', 'quarantined')
            ->count();

        $openDiscrepancies = RiderHandover::with('rider:id,name')
            ->where('company_id', $companyId)
            ->where('status', 'discrepancy_open')
            ->get();

        $recentOrders = SalesOrder::with('customer:id,name')
            ->where('company_id', $companyId)
            ->latest()
            ->limit(6)
            ->get();

        $activeRecalls = RecallCase::with('lot.product')
            ->where('company_id', $companyId)
            ->where('status', 'active')
            ->get();

        $overdueInvoices = SalesInvoice::with('customer:id,name')
            ->where('company_id', $companyId)
            ->whereIn('status', ['posted', 'partially_paid'])
            ->latest()
            ->limit(6)
            ->get();

        return Inertia::render('Dashboard/OwnerDashboard', [
            'metrics' => $reconciliation,
            'expiringLots' => $expiringLots,
            'pendingQuarantineCount' => $pendingQuarantineCount,
            'openDiscrepancies' => $openDiscrepancies,
            'recentOrders' => $recentOrders,
            'activeRecalls' => $activeRecalls,
            'overdueInvoices' => $overdueInvoices,
        ]);
    }
}

