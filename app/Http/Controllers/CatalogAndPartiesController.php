<?php

namespace App\Http\Controllers;

use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Sales\Models\SalesInvoice;
use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogAndPartiesController extends Controller
{
    public function products(Request $request, CompanyContext $context): Response
    {
        $search = $request->string('search')->toString();

        $products = Product::where('company_id', $context->companyId())
            ->when($search !== '', fn ($q) => $q->where(fn ($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Catalog/Products', [
            'products' => $products,
            'filters' => ['search' => $search],
        ]);
    }

    public function storeProduct(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'sku' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:255'],
            'generic_name' => ['nullable', 'string', 'max:255'],
            'manufacturer_name' => ['nullable', 'string', 'max:255'],
            'base_unit' => ['required', 'string', 'max:32'],
            'min_remaining_shelf_life_days' => ['required', 'integer', 'min:0'],
            'default_sale_price' => ['required', 'numeric', 'min:0'],
        ]);

        Product::create([
            ...$data,
            'company_id' => $context->companyId(),
            'tax_rate' => 0,
        ]);

        return back()->with('success', 'Product added to catalog.');
    }

    public function suppliers(CompanyContext $context): Response
    {
        $suppliers = Party::where('company_id', $context->companyId())
            ->where('is_supplier', true)
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('Parties/Suppliers', [
            'suppliers' => $suppliers,
        ]);
    }

    public function customers(Request $request, CompanyContext $context): Response
    {
        $type = $request->string('type')->toString();

        $customers = Party::where('company_id', $context->companyId())
            ->where('is_customer', true)
            ->when($type !== '', fn ($q) => $q->where('party_type', $type))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Parties/Customers', [
            'customers' => $customers,
            'filters' => ['type' => $type],
        ]);
    }

    public function storeParty(Request $request, CompanyContext $context): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:32'],
            'name' => ['required', 'string', 'max:255'],
            'party_type' => ['required', 'in:supplier,wholesale,pharmacy,hospital,clinic,sub_distributor'],
            'phone' => ['nullable', 'string', 'max:32'],
            'city' => ['nullable', 'string', 'max:100'],
            'credit_limit' => ['nullable', 'numeric', 'min:0'],
            'min_shelf_life_days' => ['nullable', 'integer', 'min:0'],
        ]);

        $isSupplier = $data['party_type'] === 'supplier';

        Party::create([
            ...$data,
            'company_id' => $context->companyId(),
            'is_supplier' => $isSupplier,
            'is_customer' => ! $isSupplier,
            'credit_limit' => $data['credit_limit'] ?? 0,
            'min_shelf_life_days' => $data['min_shelf_life_days'] ?? 30,
        ]);

        return back()->with('success', 'Party created.');
    }

    public function customerStatement(Party $party, CompanyContext $context): Response
    {
        abort_unless($party->company_id === $context->companyId(), 403);

        $invoices = SalesInvoice::where('company_id', $context->companyId())
            ->where('customer_id', $party->id)
            ->latest('invoice_date')
            ->get();

        return Inertia::render('Parties/CustomerStatement', [
            'customer' => $party,
            'invoices' => $invoices,
        ]);
    }
}

