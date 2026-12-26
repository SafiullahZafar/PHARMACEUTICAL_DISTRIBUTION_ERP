<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Sales\Actions\CancelSalesOrderAction;
use App\Domains\Sales\Actions\ConfirmSalesOrderAction;
use App\Domains\Sales\Actions\DispatchOrderAction;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Sales\Models\SalesOrder;
use App\Domains\Sales\Models\Shipment;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Services\CompanyContext;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SalesAndDispatchController extends Controller
{
    public function ordersIndex(CompanyContext $context): Response
    {
        $orders = SalesOrder::with(['customer:id,name', 'lines.product:id,name,sku'])
            ->where('company_id', $context->companyId())
            ->latest()
            ->paginate(20);

        return Inertia::render('Sales/Orders', [
            'orders' => $orders,
        ]);
    }

    public function createOrder(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        return Inertia::render('Sales/OrderCreate', [
            'customers' => Party::where('company_id', $companyId)->where('is_customer', true)->where('is_active', true)->get(['id', 'name', 'credit_limit', 'min_shelf_life_days']),
            'products' => Product::where('company_id', $companyId)->where('is_active', true)->get(['id', 'sku', 'name', 'base_unit', 'default_sale_price']),
        ]);
    }

    public function storeOrder(Request $request, CompanyContext $context, ConfirmSalesOrderAction $action): RedirectResponse
    {
        $data = $request->validate([
            'customer_id' => ['required', 'integer'],
            'order_date' => ['required', 'date'],
            'allow_backorder' => ['boolean'],
            'lines' => ['required', 'array', 'min:1'],
            'lines.*.product_id' => ['required', 'integer'],
            'lines.*.qty_ordered' => ['required', 'numeric', 'gt:0'],
            'lines.*.unit_price' => ['nullable', 'numeric', 'gte:0'],
        ]);

        try {
            $order = $action->execute(
                companyId: $context->companyId(),
                branchId: $context->branchId(),
                warehouseId: $context->warehouse()->id,
                customerId: (int) $data['customer_id'],
                orderDate: $data['order_date'],
                lines: $data['lines'],
                allowBackorder: (bool) ($data['allow_backorder'] ?? false),
                actorId: $request->user()->id,
            );
        } catch (DomainException $e) {
            return back()->withErrors(['order' => $e->getMessage()])->withInput();
        }

        return redirect('/sales/orders')->with('success', "Sales Order {$order->order_number} confirmed with FEFO reservation.");
    }

    public function cancelOrder(SalesOrder $order, CompanyContext $context, CancelSalesOrderAction $action): RedirectResponse
    {
        abort_unless($order->company_id === $context->companyId(), 403);
        $action->execute($order);

        return back()->with('success', "Order {$order->order_number} cancelled and reservations released.");
    }

    public function dispatchBoard(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        $readyOrders = SalesOrder::with(['customer:id,name,city', 'lines.product:id,name,sku'])
            ->where('company_id', $companyId)
            ->where('status', 'confirmed')
            ->latest()
            ->get();

        $shipments = Shipment::with(['rider:id,name', 'stops.customer:id,name', 'stops.salesOrder:id,order_number'])
            ->where('company_id', $companyId)
            ->latest()
            ->paginate(15);

        $riders = Membership::with('user:id,name,email')
            ->where('company_id', $companyId)
            ->where('role_name', 'rider')
            ->where('is_active', true)
            ->get()
            ->map(fn ($m) => $m->user)
            ->filter()
            ->values();

        return Inertia::render('Dispatch/DispatchBoard', [
            'readyOrders' => $readyOrders,
            'shipments' => $shipments,
            'riders' => $riders,
        ]);
    }

    public function dispatchOrder(Request $request, CompanyContext $context, DispatchOrderAction $action): RedirectResponse
    {
        $data = $request->validate([
            'sales_order_id' => ['required', 'integer'],
            'rider_id' => ['required', 'integer'],
            'dispatch_date' => ['required', 'date'],
            'vehicle_no' => ['nullable', 'string', 'max:64'],
        ]);

        $order = SalesOrder::where('company_id', $context->companyId())->findOrFail($data['sales_order_id']);
        $shipment = $action->execute($order, (int) $data['rider_id'], $data['dispatch_date'], $data['vehicle_no'] ?? null, $request->user()->id);

        return back()->with('success', "Shipment {$shipment->shipment_number} dispatched to rider.");
    }

    public function invoicesIndex(CompanyContext $context): Response
    {
        $invoices = SalesInvoice::with(['customer:id,name', 'salesOrder:id,order_number'])
            ->where('company_id', $context->companyId())
            ->latest()
            ->paginate(20);

        return Inertia::render('Sales/Invoices', [
            'invoices' => $invoices,
        ]);
    }

    public function invoiceDetail(SalesInvoice $invoice, CompanyContext $context): Response
    {
        abort_unless($invoice->company_id === $context->companyId(), 403);

        return Inertia::render('Sales/InvoiceDetail', [
            'invoice' => $invoice->load(['customer', 'lines.product', 'lines.lot', 'salesOrder']),
        ]);
    }
}

