<?php

namespace App\Domains\Purchasing\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Purchasing\Models\GoodsReceipt;
use App\Domains\Purchasing\Models\GoodsReceiptLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Bin;
use DomainException;
use Illuminate\Support\Facades\DB;

class ReceiveGoodsAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private ApplyStockMovementAction $stockMovement,
        private PostJournalEntryAction $postJournal,
    ) {}

    /**
     * @param array<int, array{product_id: int, batch_number: string, manufacturer_name?: string, manufacture_date?: string|null, expiry_date: string, qty_received: float, unit_cost: float}> $lines
     */
    public function execute(
        int $companyId,
        int $branchId,
        int $warehouseId,
        int $supplierId,
        string $receivedDate,
        array $lines,
        ?int $actorId = null,
    ): GoodsReceipt {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $warehouseId,
            $supplierId,
            $receivedDate,
            $lines,
            $actorId
        ): GoodsReceipt {
            if (empty($lines)) {
                throw new DomainException('Goods receipt must have at least one line.');
            }

            $quarantineBin = Bin::firstOrCreate(
                ['warehouse_id' => $warehouseId, 'code' => 'QUAR-01'],
                ['company_id' => $companyId, 'zone' => 'Quarantine', 'bin_type' => 'quarantine', 'is_active' => true]
            );

            $grn = GoodsReceipt::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'warehouse_id' => $warehouseId,
                'supplier_id' => $supplierId,
                'grn_number' => $this->nextNumber->execute($companyId, 'goods_receipt', 'GRN', $branchId),
                'status' => 'quarantined',
                'received_date' => $receivedDate,
                'total_cost' => 0,
                'received_by' => $actorId ?? auth()->id(),
            ]);

            $totalCost = 0.0;

            foreach ($lines as $lineData) {
                $qty = round((float) $lineData['qty_received'], 4);
                $unitCost = round((float) $lineData['unit_cost'], 4);
                if ($qty <= 0 || $unitCost < 0) {
                    throw new DomainException('Received quantity must be positive and unit cost non-negative.');
                }

                $product = Product::where('company_id', $companyId)->findOrFail($lineData['product_id']);

                if ($lineData['expiry_date'] <= $receivedDate) {
                    throw new DomainException("Lot {$lineData['batch_number']} is already expired on receipt date.");
                }

                $manufacturer = $lineData['manufacturer_name'] ?? $product->manufacturer_name ?? 'Generic Pharma';

                $lot = Lot::firstOrCreate(
                    [
                        'company_id' => $companyId,
                        'product_id' => $product->id,
                        'manufacturer_name' => $manufacturer,
                        'batch_number' => $lineData['batch_number'],
                    ],
                    [
                        'manufacture_date' => $lineData['manufacture_date'] ?? null,
                        'expiry_date' => $lineData['expiry_date'],
                        'quality_status' => 'quarantine',
                        'created_by' => $actorId ?? auth()->id(),
                    ]
                );

                $lineTotal = round($qty * $unitCost, 2);
                $totalCost += $lineTotal;

                $grnLine = GoodsReceiptLine::create([
                    'goods_receipt_id' => $grn->id,
                    'product_id' => $product->id,
                    'lot_id' => $lot->id,
                    'qty_received' => $qty,
                    'unit_cost' => $unitCost,
                    'line_total' => $lineTotal,
                    'qa_status' => 'quarantine',
                ]);

                $costLayer = CostLayer::create([
                    'company_id' => $companyId,
                    'product_id' => $product->id,
                    'lot_id' => $lot->id,
                    'warehouse_id' => $warehouseId,
                    'bin_id' => $quarantineBin->id,
                    'source_type' => GoodsReceipt::class,
                    'source_id' => $grn->id,
                    'received_at' => now(),
                    'unit_cost' => $unitCost,
                    'qty_received' => $qty,
                    'qty_remaining' => $qty,
                ]);

                $grnLine->update(['cost_layer_id' => $costLayer->id]);

                $this->stockMovement->execute(
                    companyId: $companyId,
                    branchId: $branchId,
                    warehouseId: $warehouseId,
                    binId: $quarantineBin->id,
                    productId: $product->id,
                    lotId: $lot->id,
                    costLayerId: $costLayer->id,
                    movementType: 'receipt',
                    qualityBucket: 'quarantine',
                    qtyDelta: $qty,
                    unitCost: $unitCost,
                    sourceType: GoodsReceipt::class,
                    sourceId: $grn->id,
                    sourceLineId: $grnLine->id,
                    actorId: $actorId,
                    notes: "GRN {$grn->grn_number} received into quarantine",
                );
            }

            $grn->update(['total_cost' => round($totalCost, 2)]);

            $this->postJournal->execute(
                companyId: $companyId,
                entryDate: $receivedDate,
                sourceType: GoodsReceipt::class,
                sourceId: $grn->id,
                sourceKey: "grn:{$grn->id}:receipt",
                description: "Goods Receipt {$grn->grn_number} (Quarantine)",
                lines: [
                    ['account_code' => '1310', 'debit' => $totalCost, 'party_id' => $supplierId],
                    ['account_code' => '2110', 'credit' => $totalCost, 'party_id' => $supplierId],
                ],
                branchId: $branchId,
                actorId: $actorId,
            );

            return $grn->load('lines.lot', 'lines.product');
        });
    }
}

