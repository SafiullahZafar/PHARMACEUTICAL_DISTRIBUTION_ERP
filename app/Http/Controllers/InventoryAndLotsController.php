<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Lot;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockMovement;
use App\Domains\Sales\Models\SalesInvoiceLine;
use App\Domains\Tenancy\Services\CompanyContext;
use Inertia\Inertia;
use Inertia\Response;

class InventoryAndLotsController extends Controller
{
    public function availability(CompanyContext $context): Response
    {
        $balances = StockBalance::with(['product:id,sku,name,base_unit', 'lot:id,batch_number,expiry_date,quality_status,is_recalled', 'warehouse:id,name', 'bin:id,code'])
            ->where('company_id', $context->companyId())
            ->where('qty_on_hand', '>', 0)
            ->orderBy('product_id')
            ->paginate(25);

        return Inertia::render('Inventory/Availability', [
            'balances' => $balances,
        ]);
    }

    public function movements(CompanyContext $context): Response
    {
        $movements = StockMovement::with(['product:id,sku,name', 'lot:id,batch_number'])
            ->where('company_id', $context->companyId())
            ->latest('id')
            ->paginate(30);

        return Inertia::render('Inventory/Movements', [
            'movements' => $movements,
        ]);
    }

    public function lots(CompanyContext $context): Response
    {
        $lots = Lot::with('product:id,sku,name')
            ->where('company_id', $context->companyId())
            ->orderBy('expiry_date')
            ->paginate(20);

        return Inertia::render('Lots/LotRegister', [
            'lots' => $lots,
        ]);
    }

    public function lotPassport(Lot $lot, CompanyContext $context): Response
    {
        abort_unless($lot->company_id === $context->companyId(), 403);

        $balances = StockBalance::with(['warehouse:id,name', 'bin:id,code'])
            ->where('lot_id', $lot->id)
            ->where('qty_on_hand', '>', 0)
            ->get();

        $movements = StockMovement::where('lot_id', $lot->id)
            ->latest('id')
            ->limit(30)
            ->get();

        $shipments = SalesInvoiceLine::with(['invoice.customer:id,name'])
            ->where('lot_id', $lot->id)
            ->get();

        return Inertia::render('Lots/LotPassport', [
            'lot' => $lot->load('product'),
            'balances' => $balances,
            'movements' => $movements,
            'shipments' => $shipments,
        ]);
    }
}

