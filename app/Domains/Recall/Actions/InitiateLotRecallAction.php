<?php

namespace App\Domains\Recall\Actions;

use App\Domains\Catalog\Models\Lot;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockReservation;
use App\Domains\Recall\Models\RecallCase;
use App\Domains\Recall\Models\RecallImpact;
use App\Domains\Sales\Models\SalesInvoiceLine;
use App\Domains\Sales\Models\SalesReturnLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Bin;
use App\Domains\Tenancy\Models\Warehouse;
use Illuminate\Support\Facades\DB;

class InitiateLotRecallAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private ApplyStockMovementAction $stockMovement,
    ) {}

    public function execute(Lot $lot, string $reason, ?int $actorId = null): RecallCase
    {
        return DB::transaction(function () use ($lot, $reason, $actorId): RecallCase {
            $lot = Lot::lockForUpdate()->findOrFail($lot->id);

            $lot->update([
                'is_recalled' => true,
                'quality_status' => 'recalled',
                'recalled_at' => now(),
                'recall_reason' => $reason,
            ]);

            // Cancel any active reservations on this lot
            $reservations = StockReservation::where('lot_id', $lot->id)
                ->where('status', 'active')
                ->lockForUpdate()
                ->get();

            foreach ($reservations as $res) {
                $balance = StockBalance::where('company_id', $res->company_id)
                    ->where('warehouse_id', $res->warehouse_id)
                    ->where('product_id', $res->product_id)
                    ->where('lot_id', $res->lot_id)
                    ->where('quality_bucket', 'saleable')
                    ->lockForUpdate()
                    ->first();

                if ($balance) {
                    $balance->update([
                        'qty_reserved' => max(0, round((float) $balance->qty_reserved - (float) $res->qty_reserved, 4)),
                    ]);
                }

                $res->update(['status' => 'cancelled']);
            }

            $recallCase = RecallCase::create([
                'company_id' => $lot->company_id,
                'recall_number' => $this->nextNumber->execute($lot->company_id, 'recall_case', 'RCL'),
                'lot_id' => $lot->id,
                'reason' => $reason,
                'status' => 'active',
                'initiated_by' => $actorId ?? auth()->id(),
            ]);

            // Block saleable & in_transit units into recalled bucket, and count quarantine without double counting
            $balances = StockBalance::where('company_id', $lot->company_id)
                ->where('lot_id', $lot->id)
                ->where('qty_on_hand', '>', 0)
                ->lockForUpdate()
                ->get();

            $companyHeldQty = 0.0;

            foreach ($balances as $bal) {
                $qty = (float) $bal->qty_on_hand;
                if ($qty <= 0) {
                    continue;
                }

                $companyHeldQty = round($companyHeldQty + $qty, 4);

                if (in_array($bal->quality_bucket, ['saleable', 'in_transit'], true)) {
                    $warehouse = Warehouse::findOrFail($bal->warehouse_id);
                    $recalledBin = Bin::firstOrCreate(
                        ['warehouse_id' => $warehouse->id, 'code' => 'RCL-01'],
                        ['company_id' => $lot->company_id, 'zone' => 'Recalled Hold', 'bin_type' => 'recalled', 'is_active' => true]
                    );

                    $this->stockMovement->execute(
                        companyId: $lot->company_id,
                        branchId: $warehouse->branch_id,
                        warehouseId: $warehouse->id,
                        binId: $bal->bin_id,
                        productId: $lot->product_id,
                        lotId: $lot->id,
                        costLayerId: null,
                        movementType: 'recall_block',
                        qualityBucket: $bal->quality_bucket,
                        qtyDelta: -$qty,
                        unitCost: 0,
                        sourceType: RecallCase::class,
                        sourceId: $recallCase->id,
                        actorId: $actorId,
                        notes: "Blocked by Recall {$recallCase->recall_number}",
                    );

                    $this->stockMovement->execute(
                        companyId: $lot->company_id,
                        branchId: $warehouse->branch_id,
                        warehouseId: $warehouse->id,
                        binId: $recalledBin->id,
                        productId: $lot->product_id,
                        lotId: $lot->id,
                        costLayerId: null,
                        movementType: 'recall_block',
                        qualityBucket: 'recalled',
                        qtyDelta: $qty,
                        unitCost: 0,
                        sourceType: RecallCase::class,
                        sourceId: $recallCase->id,
                        actorId: $actorId,
                        notes: "Moved to recalled hold by {$recallCase->recall_number}",
                    );
                }

                RecallImpact::create([
                    'recall_case_id' => $recallCase->id,
                    'location_label' => "Warehouse #{$bal->warehouse_id} ({$bal->quality_bucket})",
                    'impact_type' => $bal->quality_bucket === 'in_transit' ? 'in_transit' : 'warehouse',
                    'qty_affected' => $qty,
                ]);
            }

            // Trace downstream net units still with buyers (delivered - returned)
            $invoiceLines = SalesInvoiceLine::with('invoice.customer')
                ->where('lot_id', $lot->id)
                ->get();

            $buyerNetMap = [];
            foreach ($invoiceLines as $invLine) {
                $customerId = $invLine->invoice->customer_id;
                $returned = (float) SalesReturnLine::where('sales_invoice_line_id', $invLine->id)->sum('qty_returned');
                $netWithBuyer = round((float) $invLine->qty - $returned, 4);
                if ($netWithBuyer > 0) {
                    $buyerNetMap[$customerId] = ($buyerNetMap[$customerId] ?? 0) + $netWithBuyer;
                }
            }

            $buyerOutstandingQty = 0.0;
            foreach ($buyerNetMap as $customerId => $qtyWithBuyer) {
                $buyerOutstandingQty = round($buyerOutstandingQty + $qtyWithBuyer, 4);
                RecallImpact::create([
                    'recall_case_id' => $recallCase->id,
                    'party_id' => $customerId,
                    'location_label' => "Customer #{$customerId}",
                    'impact_type' => 'customer',
                    'qty_affected' => $qtyWithBuyer,
                ]);
            }

            $recallCase->update([
                'company_held_qty' => $companyHeldQty,
                'buyer_outstanding_qty' => $buyerOutstandingQty,
            ]);

            return $recallCase->load('impacts.party', 'lot.product');
        });
    }
}

