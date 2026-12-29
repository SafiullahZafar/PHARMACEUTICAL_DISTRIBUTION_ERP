<?php

namespace Tests\Feature;

use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Purchasing\Actions\CreatePurchaseOrderAction;
use App\Domains\Purchasing\Actions\MatchVendorBillAction;
use App\Domains\Purchasing\Actions\ReceiveGoodsAction;
use App\Domains\Tenancy\Actions\ProvisionIsolatedDemoAction;
use App\Domains\Tenancy\Actions\ProvisionTenantOwnerAction;
use App\Domains\Tenancy\Models\PlatformMessage;
use App\Domains\Tenancy\Models\Tenant;
use App\Models\User;
use Database\Seeders\RbacSeeder;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SuperAdminAndIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_provisions_owners_isolated_demos_modules_messages_and_licensing(): void
    {
        $this->seed(RbacSeeder::class);

        $superAdmin = User::create([
            'name' => 'RxPulse Super Admin',
            'email' => 'safullahzafar@gmail.com',
            'password' => Hash::make('zxcvbnm12345'),
        ]);
        $superAdmin->syncRoles(['platform_operator']);

        // Super Admin can access /admin/dashboard, /admin/owners, /admin/demos, /admin/logs, /admin/messages, /admin/licensing
        foreach (['/admin/dashboard', '/admin/owners', '/admin/demos', '/admin/logs', '/admin/messages', '/admin/licensing'] as $route) {
            $this->actingAs($superAdmin)->get($route)->assertOk();
        }

        // Provision an Owner with 2 branches
        $this->actingAs($superAdmin)->post('/admin/owners', [
            'company_name' => 'Crescent Pharma',
            'owner_name' => 'Zainab Tariq',
            'owner_email' => 'zainab@crescent.test',
            'owner_password' => 'Secret@123',
            'branches' => [
                ['name' => 'Lahore HQ', 'code' => 'LHR', 'city' => 'Lahore'],
                ['name' => 'Islamabad Branch', 'code' => 'ISB', 'city' => 'Islamabad'],
            ],
        ])->assertRedirect();

        $ownerUser = User::where('email', 'zainab@crescent.test')->firstOrFail();
        // Owner cannot access Super Admin routes
        $this->actingAs($ownerUser)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($ownerUser)->get('/dashboard')->assertOk();

        // Provision demo_1 and demo_2 via Super Admin
        $demo1Data = app(ProvisionIsolatedDemoAction::class)->execute(null, $superAdmin->id);
        $demo2Data = app(ProvisionIsolatedDemoAction::class)->execute(null, $superAdmin->id);

        $this->assertEquals('demo_1', $demo1Data['tenant']->demo_code);
        $this->assertEquals('demo_2', $demo2Data['tenant']->demo_code);

        // Verify demo_1 has 12+ seeded entries per module
        $this->assertGreaterThanOrEqual(12, Product::where('company_id', $demo1Data['company']->id)->count());
        $this->assertGreaterThanOrEqual(12, Party::where('company_id', $demo1Data['company']->id)->where('is_customer', true)->count());

        // Owner can access /access/roles and manage staff + role permissions
        $this->actingAs($demo1Data['owner'])->get('/access/roles')->assertOk();
        $branch1 = $demo1Data['company']->branches()->first();
        $this->actingAs($demo1Data['owner'])->post('/access/users', [
            'name' => 'Demo1 Salesman',
            'email' => 'sales.demo1@rxpulse.demo',
            'password' => 'Password123',
            'role_name' => 'sales_manager',
            'branch_id' => $branch1->id,
        ])->assertRedirect();

        // Creating a product in demo_1 must NOT appear in demo_2
        $this->actingAs($demo1Data['owner'])->post('/catalog/products', [
            'sku' => 'ONLY-DEMO-1',
            'name' => 'Exclusive Demo 1 Med',
            'base_unit' => 'box',
            'min_remaining_shelf_life_days' => 30,
            'default_sale_price' => 200,
        ])->assertRedirect();

        $this->assertTrue(Product::where('company_id', $demo1Data['company']->id)->where('sku', 'ONLY-DEMO-1')->exists());
        $this->assertFalse(Product::where('company_id', $demo2Data['company']->id)->where('sku', 'ONLY-DEMO-1')->exists());

        // Super Admin disables hr_payroll for demo_1 -> demo_1 gets 403 on /hr, demo_2 still gets 200
        $demo1Modules = array_values(array_diff($demo1Data['tenant']->enabled_modules, ['hr_payroll']));
        $this->actingAs($superAdmin)->post("/admin/tenants/{$demo1Data['tenant']->id}/modules", [
            'enabled_modules' => $demo1Modules,
        ])->assertRedirect();

        $this->actingAs($demo1Data['owner'])->get('/hr')->assertForbidden();
        $this->actingAs($demo2Data['owner'])->get('/hr')->assertOk();

        // Super Admin sends message to demo_1
        $this->actingAs($superAdmin)->post('/admin/messages', [
            'tenant_id' => $demo1Data['tenant']->id,
            'subject' => 'Welcome to demo_1',
            'body' => 'Your sandbox is ready.',
            'severity' => 'info',
        ])->assertRedirect();

        $msg = PlatformMessage::where('tenant_id', $demo1Data['tenant']->id)->firstOrFail();
        $this->actingAs($demo1Data['owner'])->post("/messages/{$msg->id}/read")->assertRedirect();
        $this->assertTrue($msg->fresh()->is_read);

        // Super Admin suspends demo_1 license -> /hr and /transfers blocked
        $this->actingAs($superAdmin)->post("/admin/tenants/{$demo1Data['tenant']->id}/license", [
            'plan' => 'cancelled',
            'is_active' => false,
            'max_branches' => 5,
            'max_users' => 10,
        ])->assertRedirect();
        $this->actingAs($demo1Data['owner'])->get('/transfers')->assertForbidden();
    }

    public function test_po_three_way_match_and_sanctum_gps_api(): void
    {
        $this->seed(RbacSeeder::class);

        $res = app(ProvisionTenantOwnerAction::class)->execute(
            companyName: 'API Meds',
            ownerName: 'Owner',
            ownerEmail: 'owner@apimeds.test',
            ownerPassword: 'Password123',
        );

        $company = $res['company'];
        $branch = $company->branches()->first();
        $warehouse = $company->warehouses()->first();
        $user = $res['owner'];

        $product = Product::create(['company_id' => $company->id, 'sku' => 'PO-MED', 'name' => 'PO Med']);
        $supplier = Party::create(['company_id' => $company->id, 'code' => 'SUP-PO', 'name' => 'PO Sup', 'party_type' => 'supplier', 'is_supplier' => true]);

        $po = app(CreatePurchaseOrderAction::class)->execute(
            $company->id,
            $branch->id,
            $warehouse->id,
            $supplier->id,
            '2026-12-27',
            [['product_id' => $product->id, 'qty_ordered' => 10, 'unit_cost' => 50]],
            $user->id,
        );
        $this->assertEquals(500.00, (float) $po->total_amount);

        $grn = app(ReceiveGoodsAction::class)->execute(
            $company->id,
            $branch->id,
            $warehouse->id,
            $supplier->id,
            '2026-12-27',
            [['product_id' => $product->id, 'batch_number' => 'B-PO', 'expiry_date' => '2027-12-27', 'qty_received' => 10, 'unit_cost' => 50]],
            $user->id,
        );
        $grn->update(['purchase_order_id' => $po->id]);

        // Matching bill for 500 succeeds
        $bill = app(MatchVendorBillAction::class)->execute($grn, 'SUP-PO-1', '2026-12-27', 500.00, $user->id);
        $this->assertEquals(500.00, (float) $bill->total_amount);

        // Sanctum API GPS ping
        Sanctum::actingAs($user);
        $this->postJson('/api/v1/rider/location', [
            'latitude' => 31.5204,
            'longitude' => 74.3587,
            'accuracy_m' => 12.5,
        ])->assertOk()->assertJsonStructure(['id', 'recorded_at']);
    }
}

