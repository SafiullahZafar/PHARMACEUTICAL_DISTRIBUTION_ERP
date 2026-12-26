<?php

namespace App\Domains\Sales\Actions;

use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockReservation;
use App\Domains\Sales\Models\SalesOrder;
use DomainException;
use Illuminate\Support\Facades\DB;

class CancelSalesOrderAction
{
    public function execute(SalesOrder $order): SalesOrder
    {
        return DB::transaction(function () use ($order): SalesOrder {
            $order = SalesOrder::lockForUpdate()->findOrFail($order->id);

            if (in_array($order->status, ['dispatched', 'delivered', 'closed'], true)) {
                throw new DomainException("Cannot cancel order {$order->order_number} in status {$order->status}.");
            }

            if ($order->status === 'cancelled') {
                return $order;
            }

            $reservations = StockReservation::where('source_type', SalesOrder::class)
                ->where('source_id', $order->id)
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
                    $newReserved = max(0, round((float) $balance->qty_reserved - (float) $res->qty_reserved, 4));
                    $balance->update(['qty_reserved' => $newReserved]);
                }

                $res->update(['status' => 'cancelled']);
            }

            $order->update(['status' => 'cancelled']);

            return $order->fresh();
        });
    }
}

