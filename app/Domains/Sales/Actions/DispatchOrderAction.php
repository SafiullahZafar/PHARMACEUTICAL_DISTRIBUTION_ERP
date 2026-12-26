<?php

namespace App\Domains\Sales\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Inventory\Actions\ApplyStockMovementAction;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockReservation;
use App\Domains\Sales\Models\DeliveryStop;
use App\Domains\Sales\Models\DeliveryStopLine;
use App\Domains\Sales\Models\SalesOrder;
use App\Domains\Sales\Models\Shipment;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use App\Domains\Tenancy\Models\Bin;
use DomainException;
use Illuminate\Support\Facades\DB;

class DispatchOrderAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private ApplyStockMovementAction $stockMovement,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(
        SalesOrder $order,
        int $riderId,
        string $dispatchDate,
        ?string $vehicleNo = null,
        ?int $actorId = null,
    ): Shipment {
        return DB::transaction(function () use ($order, $riderId, $dispatchDate, $vehicleNo, $actorId): Shipment {
            $order = SalesOrder::with('lines')->lockForUpdate()->findOrFail($order->id);

            if ($order->status !== 'confirmed') {
                throw new DomainException("Order {$order->order_number} must be confirmed before dispatch.");
            }

            $saleableBin = Bin::where('warehouse_id', $order->warehouse_id)
                ->where('bin_type', 'saleable')
                ->firstOrFail();

            $dispatchBin = Bin::firstOrCreate(
                ['warehouse_id' => $order->warehouse_id, 'code' => 'DISP-01'],
                ['company_id' => $order->company_id, 'zone' => 'In-Transit / Dispatch', 'bin_type' => 'dispatch', 'is_active' => true]
            );

            $shipment = Shipment::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'warehouse_id' => $order->warehouse_id,
                'shipment_number' => $this->nextNumber->execute($order->company_id, 'shipment', 'SHP', $order->branch_id),
                'rider_id' => $riderId,
                'vehicle_no' => $vehicleNo,
                'status' => 'dispatched',
                'dispatched_at' => now(),
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $stop = DeliveryStop::create([
                'shipment_id' => $shipment->id,
                'sales_order_id' => $order->id,
                'customer_id' => $order->customer_id,
                'stop_sequence' => 1,
                'status' => 'in_transit',
            ]);

            $totalDispatchCost = 0.0;

            foreach ($order->lines as $orderLine) {
                $reservations = StockReservation::where('source_type', SalesOrder::class)
                    ->where('source_id', $order->id)
                    ->where('source_line_id', $orderLine->id)
                    ->where('status', 'active')
                    ->lockForUpdate()
                    ->get();

                $dispatchedForLine = 0.0;

                foreach ($reservations as $res) {
                    $lot = Lot::lockForUpdate()->findOrFail($res->lot_id);
                    if ($lot->is_recalled || $lot->quality_status !== 'released') {
                        throw new DomainException("Lot {$lot->batch_number} is blocked or recalled and cannot be dispatched.");
                    }

                    $layer = CostLayer::lockForUpdate()->findOrFail($res->cost_layer_id);
                    $qty = (float) $res->qty_reserved;
                    $unitCost = (float) $layer->unit_cost;

                    // Release reservation on saleable balance
                    $saleableBalance = StockBalance::where('company_id', $order->company_id)
                        ->where('warehouse_id', $order->warehouse_id)
                        ->where('product_id', $orderLine->product_id)
                        ->where('lot_id', $lot->id)
                        ->where('quality_bucket', 'saleable')
                        ->lockForUpdate()
                        ->firstOrFail();

                    $saleableBalance->update([
                        'qty_reserved' => max(0, round((float) $saleableBalance->qty_reserved - $qty, 4)),
                    ]);

                    // Deduct from saleable
                    $this->stockMovement->execute(
                        companyId: $order->company_id,
                        branchId: $order->branch_id,
                        warehouseId: $order->warehouse_id,
                        binId: $saleableBin->id,
                        productId: $orderLine->product_id,
                        lotId: $lot->id,
                        costLayerId: $layer->id,
                        movementType: 'dispatch',
                        qualityBucket: 'saleable',
                        qtyDelta: -$qty,
                        unitCost: $unitCost,
                        sourceType: Shipment::class,
                        sourceId: $shipment->id,
                        sourceLineId: $orderLine->id,
                        actorId: $actorId,
                        notes: "Dispatched out of warehouse for {$shipment->shipment_number}",
                    );

                    // Add to in_transit
                    $this->stockMovement->execute(
                        companyId: $order->company_id,
                        branchId: $order->branch_id,
                        warehouseId: $order->warehouse_id,
                        binId: $dispatchBin->id,
                        productId: $orderLine->product_id,
                        lotId: $lot->id,
                        costLayerId: $layer->id,
                        movementType: 'dispatch',
                        qualityBucket: 'in_transit',
                        qtyDelta: $qty,
                        unitCost: $unitCost,
                        sourceType: Shipment::class,
                        sourceId: $shipment->id,
                        sourceLineId: $orderLine->id,
                        actorId: $actorId,
                        notes: "In transit with rider for {$shipment->shipment_number}",
                    );

                    $layer->update([
                        'qty_remaining' => max(0, round((float) $layer->qty_remaining - $qty, 4)),
                    ]);

                    $res->update(['status' => 'fulfilled']);

                    DeliveryStopLine::create([
                        'delivery_stop_id' => $stop->id,
                        'sales_order_line_id' => $orderLine->id,
                        'product_id' => $orderLine->product_id,
                        'lot_id' => $lot->id,
                        'cost_layer_id' => $layer->id,
                        'qty_dispatched' => $qty,
                        'unit_cost' => $unitCost,
                        'unit_price' => $orderLine->unit_price,
                    ]);

                    $totalDispatchCost += round($qty * $unitCost, 2);
                    $dispatchedForLine = round($dispatchedForLine + $qty, 4);
                }

                $orderLine->update(['qty_dispatched' => $dispatchedForLine]);
            }

            $order->update(['status' => 'dispatched']);

            if ($totalDispatchCost > 0) {
                $this->postJournal->execute(
                    companyId: $order->company_id,
                    entryDate: $dispatchDate,
                    sourceType: Shipment::class,
                    sourceId: $shipment->id,
                    sourceKey: "shipment:{$shipment->id}:dispatch",
                    description: "Dispatch {$shipment->shipment_number} to Rider Custody",
                    lines: [
                        ['account_code' => '1320', 'debit' => $totalDispatchCost],
                        ['account_code' => '1300', 'credit' => $totalDispatchCost],
                    ],
                    branchId: $order->branch_id,
                    actorId: $actorId,
                );
            }

            return $shipment->load('stops.lines.lot');
        });
    }
}

