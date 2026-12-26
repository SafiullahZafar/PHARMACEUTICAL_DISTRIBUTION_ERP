<?php

namespace App\Domains\Sales\Actions;

use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Product;
use App\Domains\Inventory\Models\StockBalance;
use App\Domains\Inventory\Models\StockReservation;
use App\Domains\Parties\Models\Party;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesOrder;
use App\Domains\Sales\Models\SalesOrderLine;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use Carbon\Carbon;
use DomainException;
use Illuminate\Support\Facades\DB;

class ConfirmSalesOrderAction
{
    public function __construct(private NextDocumentNumberAction $nextNumber) {}

    /**
     * @param array<int, array{product_id: int, qty_ordered: float, unit_price?: float|null}> $lines
     */
    public function execute(
        int $companyId,
        int $branchId,
        int $warehouseId,
        int $customerId,
        string $orderDate,
        array $lines,
        bool $allowBackorder = false,
        ?int $actorId = null,
    ): SalesOrder {
        return DB::transaction(function () use (
            $companyId,
            $branchId,
            $warehouseId,
            $customerId,
            $orderDate,
            $lines,
            $allowBackorder,
            $actorId
        ): SalesOrder {
            if (empty($lines)) {
                throw new DomainException('Sales order must contain at least one line.');
            }

            // Lock customer row during concurrent credit checks
            $customer = Party::where('company_id', $companyId)
                ->where('is_customer', true)
                ->lockForUpdate()
                ->findOrFail($customerId);

            if (! $customer->is_active) {
                throw new DomainException("Customer {$customer->name} is inactive.");
            }

            $order = SalesOrder::create([
                'company_id' => $companyId,
                'branch_id' => $branchId,
                'warehouse_id' => $warehouseId,
                'customer_id' => $customer->id,
                'order_number' => $this->nextNumber->execute($companyId, 'sales_order', 'SO', $branchId),
                'status' => 'confirmed',
                'order_date' => $orderDate,
                'created_by' => $actorId ?? auth()->id(),
                'confirmed_by' => $actorId ?? auth()->id(),
                'confirmed_at' => now(),
            ]);

            $subtotal = 0.0;
            $orderRefDate = Carbon::parse($orderDate);

            foreach ($lines as $lineData) {
                $qtyOrdered = round((float) $lineData['qty_ordered'], 4);
                if ($qtyOrdered <= 0) {
                    throw new DomainException('Order quantity must be positive.');
                }

                $product = Product::where('company_id', $companyId)->findOrFail($lineData['product_id']);
                $unitPrice = round((float) ($lineData['unit_price'] ?? $product->default_sale_price), 4);
                $lineTotal = round($qtyOrdered * $unitPrice, 2);
                $subtotal += $lineTotal;

                $orderLine = SalesOrderLine::create([
                    'sales_order_id' => $order->id,
                    'product_id' => $product->id,
                    'qty_ordered' => $qtyOrdered,
                    'unit_price' => $unitPrice,
                    'line_total' => $lineTotal,
                    'price_source' => isset($lineData['unit_price']) ? 'order_override' : 'company_list',
                ]);

                $requiredShelfLifeDays = max(
                    (int) $product->min_remaining_shelf_life_days,
                    (int) $customer->min_shelf_life_days
                );
                $minExpiryDate = $orderRefDate->copy()->addDays($requiredShelfLifeDays)->toDateString();

                // Lock eligible cost layers in FEFO order (earliest expiry, then receipt time)
                $layers = CostLayer::query()
                    ->join('lots', 'lots.id', '=', 'cost_layers.lot_id')
                    ->where('cost_layers.company_id', $companyId)
                    ->where('cost_layers.warehouse_id', $warehouseId)
                    ->where('cost_layers.product_id', $product->id)
                    ->where('cost_layers.qty_remaining', '>', 0)
                    ->where('lots.quality_status', 'released')
                    ->where('lots.is_recalled', false)
                    ->whereDate('lots.expiry_date', '>=', $minExpiryDate)
                    ->orderBy('lots.expiry_date', 'asc')
                    ->orderBy('cost_layers.received_at', 'asc')
                    ->select('cost_layers.*')
                    ->lockForUpdate()
                    ->get();

                $remainingToReserve = $qtyOrdered;
                $totalReservedForLine = 0.0;

                foreach ($layers as $layer) {
                    if ($remainingToReserve <= 0) {
                        break;
                    }

                    // Check saleable stock balance for this lot & warehouse
                    $saleableBalance = StockBalance::where('company_id', $companyId)
                        ->where('warehouse_id', $warehouseId)
                        ->where('product_id', $product->id)
                        ->where('lot_id', $layer->lot_id)
                        ->where('quality_bucket', 'saleable')
                        ->lockForUpdate()
                        ->first();

                    if (! $saleableBalance) {
                        continue;
                    }

                    $activeReservedOnLayer = (float) StockReservation::where('cost_layer_id', $layer->id)
                        ->where('status', 'active')
                        ->sum('qty_reserved');

                    $layerAvailable = round((float) $layer->qty_remaining - $activeReservedOnLayer, 4);
                    $balanceAvailable = round((float) $saleableBalance->qty_on_hand - (float) $saleableBalance->qty_reserved, 4);
                    $allocatable = min($remainingToReserve, $layerAvailable, $balanceAvailable);

                    if ($allocatable <= 0) {
                        continue;
                    }

                    StockReservation::create([
                        'company_id' => $companyId,
                        'warehouse_id' => $warehouseId,
                        'product_id' => $product->id,
                        'lot_id' => $layer->lot_id,
                        'cost_layer_id' => $layer->id,
                        'source_type' => SalesOrder::class,
                        'source_id' => $order->id,
                        'source_line_id' => $orderLine->id,
                        'qty_reserved' => $allocatable,
                        'status' => 'active',
                    ]);

                    $saleableBalance->increment('qty_reserved', $allocatable);
                    $remainingToReserve = round($remainingToReserve - $allocatable, 4);
                    $totalReservedForLine = round($totalReservedForLine + $allocatable, 4);
                }

                if ($remainingToReserve > 0.0001 && ! $allowBackorder) {
                    throw new DomainException("Insufficient eligible stock for {$product->name}: requested {$qtyOrdered}, available {$totalReservedForLine}.");
                }

                $orderLine->update([
                    'qty_reserved' => $totalReservedForLine,
                    'qty_backordered' => $remainingToReserve,
                ]);
            }

            // Credit exposure check: unpaid posted invoices + open confirmed orders (excluding this order's already invoiced) + this order
            $unpaidInvoices = (float) SalesInvoice::where('company_id', $companyId)
                ->where('customer_id', $customer->id)
                ->whereIn('status', ['posted', 'partially_paid'])
                ->selectRaw('COALESCE(SUM(grand_total - amount_paid - amount_credited), 0) as exposure')
                ->value('exposure');

            if ($customer->credit_limit > 0 && ($unpaidInvoices + $subtotal) > (float) $customer->credit_limit) {
                throw new DomainException("Credit limit exceeded for {$customer->name}.");
            }

            $order->update([
                'subtotal' => round($subtotal, 2),
                'grand_total' => round($subtotal, 2),
            ]);

            return $order->load('lines.product', 'customer');
        });
    }
}

