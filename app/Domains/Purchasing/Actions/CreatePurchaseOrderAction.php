<?php

namespace App\Domains\Purchasing\Actions;

use App\Domains\Catalog\Models\Product;
use App\Domains\Purchasing\Models\PurchaseOrder;
use App\Domains\Purchasing\Models\PurchaseOrderLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use DomainException;
use Illuminate\Support\Facades\DB;

class CreatePurchaseOrderAction
{
    public function __construct(private NextDocumentNumberAction $nextNumber) {}

    /**
     * @param array<int, array{product_id: int, qty_ordered: float, unit_cost: float}> $lines
     */
    public function execute(
        int $companyId,
        int $branchId,
        int $warehouseId,
        int $supplierId,
        string $orderDate,
        array $lines,
        ?int $actorId = null,
    ): PurchaseOrder {
        return DB::transaction(function () use ($companyId, $branchId, $warehouseId, $supplierId, $orderDate, $lines, $actorId): PurchaseOrder {
            if (empty($lines)) {
                throw new DomainException('Purchase order must have at least one line.');
            }

            $po = PurchaseOrder::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'warehouse_id' => $warehouseId,
                'supplier_id' => $supplierId,
                'po_number' => $this->nextNumber->execute($companyId, 'purchase_order', 'PO', $branchId),
                'status' => 'approved',
                'order_date' => $orderDate,
                'created_by' => $actorId ?? auth()->id(),
                'approved_by' => $actorId ?? auth()->id(),
                'approved_at' => now(),
            ]);

            $total = 0.0;
            foreach ($lines as $line) {
                $qty = round((float) $line['qty_ordered'], 4);
                $cost = round((float) $line['unit_cost'], 4);
                $lineTotal = round($qty * $cost, 2);
                $total += $lineTotal;

                $product = Product::where('company_id', $companyId)->findOrFail($line['product_id']);
                PurchaseOrderLine::create([
                    'purchase_order_id' => $po->id,
                    'product_id' => $product->id,
                    'qty_ordered' => $qty,
                    'qty_received' => 0,
                    'unit_cost' => $cost,
                    'line_total' => $lineTotal,
                ]);
            }

            $po->update(['total_amount' => round($total, 2)]);

            return $po->load('lines.product', 'supplier');
        });
    }
}

