<?php

use App\Http\Controllers\AccessControlController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogAndPartiesController;
use App\Http\Controllers\CompanySettingsController;
use App\Http\Controllers\ContextController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExtendedModulesController;
use App\Http\Controllers\InventoryAndLotsController;
use App\Http\Controllers\ReceivingAndQualityController;
use App\Http\Controllers\ReturnsAndRecallController;
use App\Http\Controllers\RiderController;
use App\Http\Controllers\SalesAndDispatchController;
use App\Http\Controllers\SuperAdminController;
use App\Http\Controllers\TreasuryAndAccountingController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => auth()->check()
    ? (auth()->user()->hasRole('platform_operator') ? redirect('/admin/dashboard') : redirect('/dashboard'))
    : redirect('/login'));

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::post('/context/company', [ContextController::class, 'switchCompany']);
    Route::post('/context/branch', [ContextController::class, 'switchBranch']);
    Route::post('/context/locale', [ContextController::class, 'switchLocale']);

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Catalog & Parties
    Route::get('/catalog/products', [CatalogAndPartiesController::class, 'products']);
    Route::post('/catalog/products', [CatalogAndPartiesController::class, 'storeProduct']);
    Route::get('/suppliers', [CatalogAndPartiesController::class, 'suppliers']);
    Route::get('/customers', [CatalogAndPartiesController::class, 'customers']);
    Route::post('/parties', [CatalogAndPartiesController::class, 'storeParty']);
    Route::get('/customers/{party}/statement', [CatalogAndPartiesController::class, 'customerStatement']);

    // Receiving, QA Release & Vendor Bills
    Route::get('/receiving', [ReceivingAndQualityController::class, 'receivingIndex']);
    Route::post('/receiving', [ReceivingAndQualityController::class, 'storeReceiving']);
    Route::get('/quality/release', [ReceivingAndQualityController::class, 'releaseQueue']);
    Route::post('/quality/release/{grn}', [ReceivingAndQualityController::class, 'release']);
    Route::get('/payables/bills', [ReceivingAndQualityController::class, 'billsIndex']);
    Route::post('/payables/bills', [ReceivingAndQualityController::class, 'matchBill']);

    // Inventory & Lots
    Route::get('/inventory', [InventoryAndLotsController::class, 'availability']);
    Route::get('/inventory/movements', [InventoryAndLotsController::class, 'movements']);
    Route::get('/lots', [InventoryAndLotsController::class, 'lots']);
    Route::get('/lots/{lot}', [InventoryAndLotsController::class, 'lotPassport']);

    // Sales & Dispatch
    Route::get('/sales/orders', [SalesAndDispatchController::class, 'ordersIndex']);
    Route::get('/sales/orders/create', [SalesAndDispatchController::class, 'createOrder']);
    Route::post('/sales/orders', [SalesAndDispatchController::class, 'storeOrder']);
    Route::post('/sales/orders/{order}/cancel', [SalesAndDispatchController::class, 'cancelOrder']);
    Route::get('/dispatch', [SalesAndDispatchController::class, 'dispatchBoard']);
    Route::post('/dispatch', [SalesAndDispatchController::class, 'dispatchOrder']);
    Route::get('/sales/invoices', [SalesAndDispatchController::class, 'invoicesIndex']);
    Route::get('/sales/invoices/{invoice}', [SalesAndDispatchController::class, 'invoiceDetail']);

    // Rider Mobile Web
    Route::get('/rider/stops', [RiderController::class, 'stops']);
    Route::post('/rider/stops/{stop}/deliver', [RiderController::class, 'deliverStop']);
    Route::post('/rider/collections', [RiderController::class, 'collectCod']);

    // Treasury & Accounting
    Route::get('/treasury/rider-custody', [TreasuryAndAccountingController::class, 'riderCustody']);
    Route::post('/treasury/handovers', [TreasuryAndAccountingController::class, 'verifyHandover']);
    Route::get('/expenses', [TreasuryAndAccountingController::class, 'expensesIndex']);
    Route::post('/expenses', [TreasuryAndAccountingController::class, 'storeExpense']);
    Route::get('/accounting/ledger', [TreasuryAndAccountingController::class, 'ledger']);

    // Returns & Recalls
    Route::get('/returns', [ReturnsAndRecallController::class, 'returnsIndex']);
    Route::post('/returns', [ReturnsAndRecallController::class, 'storeReturn']);
    Route::get('/recalls', [ReturnsAndRecallController::class, 'recallsIndex']);
    Route::post('/recalls', [ReturnsAndRecallController::class, 'initiateRecall']);

    // Settings, Access Control & Ops
    Route::get('/access/roles', [AccessControlController::class, 'index']);
    Route::post('/access/users', [AccessControlController::class, 'storeStaff']);
    Route::post('/access/roles/{role}/permissions', [AccessControlController::class, 'updateRolePermissions']);
    Route::post('/access/memberships/{membership}', [AccessControlController::class, 'updateStaffRole']);
    Route::get('/settings/company', [CompanySettingsController::class, 'edit']);
    Route::put('/settings/company', [CompanySettingsController::class, 'update']);
    Route::get('/ops/audit-trail', [CompanySettingsController::class, 'auditTrail']);

    // Platform Messages (Owner/Demo Inbox)
    Route::post('/messages/{message}/read', [SuperAdminController::class, 'markMessageRead']);

    // Extended Modules (Server-side Module Entitlements)
    Route::get('/purchasing/orders', [ExtendedModulesController::class, 'purchaseOrders'])->middleware('module:po_three_way_match');
    Route::post('/purchasing/orders', [ExtendedModulesController::class, 'storePurchaseOrder'])->middleware('module:po_three_way_match');
    Route::get('/transfers', [ExtendedModulesController::class, 'transfers'])->middleware('module:transfers');
    Route::post('/transfers', [ExtendedModulesController::class, 'storeTransfer'])->middleware('module:transfers');
    Route::get('/fleet', [ExtendedModulesController::class, 'fleetAndGps'])->middleware('module:dispatch_gps');
    Route::post('/fleet/vehicles', [ExtendedModulesController::class, 'storeVehicle'])->middleware('module:dispatch_gps');
    Route::get('/banking', [ExtendedModulesController::class, 'banking'])->middleware('module:banking');
    Route::post('/banking/accounts', [ExtendedModulesController::class, 'storeBankAccount'])->middleware('module:banking');
    Route::get('/hr', [ExtendedModulesController::class, 'hrPayroll'])->middleware('module:hr_payroll');
    Route::post('/hr/employees', [ExtendedModulesController::class, 'storeEmployee'])->middleware('module:hr_payroll');
    Route::get('/assets', [ExtendedModulesController::class, 'assets'])->middleware('module:assets');
    Route::post('/assets', [ExtendedModulesController::class, 'storeAsset'])->middleware('module:assets');
    Route::get('/pricing-field', [ExtendedModulesController::class, 'pricingAndFieldSales'])->middleware('module:pricing');
    Route::post('/pricing-field/rules', [ExtendedModulesController::class, 'storePriceRule'])->middleware('module:pricing');
    Route::get('/portals-automation', [ExtendedModulesController::class, 'portalsAndAutomation'])->middleware('module:portals');

    // Super Admin Console (Separate Pages)
    Route::prefix('admin')->middleware('super_admin')->group(function () {
        Route::get('/dashboard', [SuperAdminController::class, 'dashboard']);
        Route::get('/owners', [SuperAdminController::class, 'owners']);
        Route::post('/owners', [SuperAdminController::class, 'storeOwner']);
        Route::get('/demos', [SuperAdminController::class, 'demos']);
        Route::post('/demos', [SuperAdminController::class, 'storeDemo']);
        Route::post('/tenants/{tenant}/modules', [SuperAdminController::class, 'updateModules']);
        Route::post('/tenants/{tenant}/license', [SuperAdminController::class, 'updateLicense']);
        Route::post('/tenants/{tenant}/regenerate-key', [SuperAdminController::class, 'regenerateLicenseKey']);
        Route::get('/logs', [SuperAdminController::class, 'logs']);
        Route::get('/messages', [SuperAdminController::class, 'messages']);
        Route::post('/messages', [SuperAdminController::class, 'sendMessage']);
        Route::get('/licensing', [SuperAdminController::class, 'licensing']);
    });
});
