<?php

namespace App\Domains\Inventory\Actions;

use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockMovement;
use DomainException;
use Illuminate\Support\Facades\DB;

class ApplyStockMovementAction
{
    public function execute(
        int $companyId,
        int $branchId,
        int $warehouseId,
        ?int $binId,
        int $productId,
        int $lotId,
        ?int $costLayerId,
        string $movementType,
        string $qualityBucket,
        float $qtyDelta,
        float $unitCost,
        string $sourceType,
        int $sourceId,
        ?int $sourceLineId = null,
        ?int $actorId = null,
        ?string $notes = null,
    ): StockMovement {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $warehouseId,
            $binId,
            $productId,
            $lotId,
            $costLayerId,
            $movementType,
            $qualityBucket,
            $qtyDelta,
            $unitCost,
            $sourceType,
            $sourceId,
            $sourceLineId,
            $actorId,
            $notes
        ): StockMovement {
            $balance = StockBalance::where('company_id', $companyId)
                ->where('warehouse_id', $warehouseId)
                ->where('bin_id', $binId)
                ->where('product_id', $productId)
                ->where('lot_id', $lotId)
                ->where('quality_bucket', $qualityBucket)
                ->lockForUpdate()
                ->first();

            if (! $balance) {
                $balance = StockBalance::create([
                    'company_id' => $companyId,
                    'warehouse_id' => $warehouseId,
                    'bin_id' => $binId,
                    'product_id' => $productId,
                    'lot_id' => $lotId,
                    'quality_bucket' => $qualityBucket,
                    'qty_on_hand' => 0,
                    'qty_reserved' => 0,
                ]);
            }

            $newOnHand = round((float) $balance->qty_on_hand + $qtyDelta, 4);
            if ($newOnHand < -0.0001) {
                throw new DomainException("Insufficient stock in {$qualityBucket} for lot {$lotId}.");
            }

            $balance->update(['qty_on_hand' => max(0, $newOnHand)]);

            return StockMovement::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'warehouse_id' => $warehouseId,
                'bin_id' => $binId,
                'product_id' => $productId,
                'lot_id' => $lotId,
                'cost_layer_id' => $costLayerId,
                'movement_type' => $movementType,
                'quality_bucket' => $qualityBucket,
                'qty_delta' => $qtyDelta,
                'unit_cost' => $unitCost,
                'total_cost' => round($qtyDelta * $unitCost, 2),
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'source_line_id' => $sourceLineId,
                'actor_id' => $actorId ?? auth()->id(),
                'notes' => $notes,
                'occurred_at' => now(),
            ]);
        });
    }
}

