<?php

namespace App\Domains\Purchasing\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Purchasing\Models\GoodsReceipt;
use App\Domains\Tenancy\Models\Bin;
use DomainException;
use Illuminate\Support\Facades\DB;

class ReleaseGoodsReceiptAction
{
    public function __construct(
        private ApplyStockMovementAction $stockMovement,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(GoodsReceipt $grn, ?int $actorId = null): GoodsReceipt
    {
        return DB::transaction(function () use ($grn, $actorId): GoodsReceipt {
            $grn = GoodsReceipt::with('lines.lot', 'lines.costLayer')->lockForUpdate()->findOrFail($grn->id);

            if ($grn->status === 'released') {
                return $grn;
            }

            $quarantineBin = Bin::where('warehouse_id', $grn->warehouse_id)
                ->where('bin_type', 'quarantine')
                ->firstOrFail();

            $saleableBin = Bin::firstOrCreate(
                ['warehouse_id' => $grn->warehouse_id, 'code' => 'SALE-01'],
                ['company_id' => $grn->company_id, 'zone' => 'Main Saleable', 'bin_type' => 'saleable', 'is_active' => true]
            );

            $releasedTotalCost = 0.0;

            foreach ($grn->lines as $line) {
                if ($line->qa_status !== 'quarantine') {
                    continue;
                }

                $lot = $line->lot;
                if ($lot->is_recalled) {
                    throw new DomainException("Cannot release recalled lot {$lot->batch_number}.");
                }

                $qty = (float) $line->qty_received;
                $unitCost = (float) $line->unit_cost;
                $releasedTotalCost += round($qty * $unitCost, 2);

                // Move out of quarantine
                $this->stockMovement->execute(
                    companyId: $grn->company_id,
                    branchId: $grn->branch_id,
                    warehouseId: $grn->warehouse_id,
                    binId: $quarantineBin->id,
                    productId: $line->product_id,
                    lotId: $line->lot_id,
                    costLayerId: $line->cost_layer_id,
                    movementType: 'qa_release',
                    qualityBucket: 'quarantine',
                    qtyDelta: -$qty,
                    unitCost: $unitCost,
                    sourceType: GoodsReceipt::class,
                    sourceId: $grn->id,
                    sourceLineId: $line->id,
                    actorId: $actorId,
                    notes: "QA release out of quarantine for {$grn->grn_number}",
                );

                // Move into saleable
                $this->stockMovement->execute(
                    companyId: $grn->company_id,
                    branchId: $grn->branch_id,
                    warehouseId: $grn->warehouse_id,
                    binId: $saleableBin->id,
                    productId: $line->product_id,
                    lotId: $line->lot_id,
                    costLayerId: $line->cost_layer_id,
                    movementType: 'qa_release',
                    qualityBucket: 'saleable',
                    qtyDelta: $qty,
                    unitCost: $unitCost,
                    sourceType: GoodsReceipt::class,
                    sourceId: $grn->id,
                    sourceLineId: $line->id,
                    actorId: $actorId,
                    notes: "QA release into saleable stock for {$grn->grn_number}",
                );

                if ($line->costLayer) {
                    $line->costLayer->update(['bin_id' => $saleableBin->id]);
                }

                $lot->update(['quality_status' => 'released']);
                $line->update([
                    'qty_released' => $qty,
                    'qa_status' => 'released',
                ]);
            }

            $grn->update([
                'status' => 'released',
                'qa_by' => $actorId ?? auth()->id(),
                'qa_at' => now(),
            ]);

            if ($releasedTotalCost > 0) {
                $this->postJournal->execute(
                    companyId: $grn->company_id,
                    entryDate: $grn->received_date->toDateString(),
                    sourceType: GoodsReceipt::class,
                    sourceId: $grn->id,
                    sourceKey: "grn:{$grn->id}:qa_release",
                    description: "QA Release {$grn->grn_number} to Saleable Inventory",
                    lines: [
                        ['account_code' => '1300', 'debit' => $releasedTotalCost],
                        ['account_code' => '1310', 'credit' => $releasedTotalCost],
                    ],
                    branchId: $grn->branch_id,
                    actorId: $actorId,
                );
            }

            return $grn->fresh('lines.lot');
        });
    }
}

