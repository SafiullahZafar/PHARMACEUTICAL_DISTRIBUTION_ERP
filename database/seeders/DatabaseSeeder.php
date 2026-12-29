<?php

namespace Database\Seeders;

use App\Domains\Accounting\Actions\SeedDefaultChartOfAccountsAction;
use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Tenancy\Actions\SeedDemoDataAction;
use App\Domains\Tenancy\Models\Bin;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Company;
use App\Domains\Tenancy\Models\FiscalPeriod;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Models\Tenant;
use App\Domains\Tenancy\Models\Warehouse;
use App\Domains\Treasury\Models\Till;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RbacSeeder::class);

        // Seed Super Admin from .env (never hardcoded in frontend JS)
        $superAdminEmail = env('SUPER_ADMIN_EMAIL');
        $superAdminPassword = env('SUPER_ADMIN_PASSWORD');
        if ($superAdminEmail && $superAdminPassword) {
            $superAdmin = User::firstOrCreate(
                ['email' => $superAdminEmail],
                ['name' => 'RxPulse Super Admin', 'password' => Hash::make($superAdminPassword)]
            );
            $superAdmin->syncRoles(['platform_operator']);
        }

        $tenant = Tenant::firstOrCreate(
            ['slug' => 'pixora-pharma'],
            ['name' => 'Pixora Pharma Group', 'plan' => 'active', 'is_active' => true]
        );

        $company = Company::firstOrCreate(
            ['tenant_id' => $tenant->id, 'code' => 'PIX'],
            [
                'name' => 'Pixora Pharma',
                'legal_name' => 'Pixora Pharma Distributors (Pvt) Ltd',
                'tax_registration_no' => 'NTN-4491201-7',
                'drug_license_no' => 'DSL-LHR-2026-089',
                'base_currency' => 'PKR',
                'timezone' => 'Asia/Karachi',
                'locale' => 'en',
                'fiscal_year_start_month' => 7,
                'setup_completed_at' => now(),
                'branding' => ['display_name' => 'Pixora Pharma'],
            ]
        );

        $lhrBranch = Branch::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'LHR'],
            ['name' => 'Lahore Main Branch', 'city' => 'Lahore', 'address' => '14-B Gulberg III, Lahore', 'is_head_office' => true]
        );

        $khiBranch = Branch::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'KHI'],
            ['name' => 'Karachi Distribution Hub', 'city' => 'Karachi', 'address' => 'Plot 22, Korangi Industrial Area', 'is_head_office' => false]
        );

        $warehouse = Warehouse::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'WH-LHR-01'],
            ['branch_id' => $lhrBranch->id, 'name' => 'Lahore Central Warehouse', 'is_cold_storage' => true]
        );

        foreach ([
            ['QUAR-01', 'Quarantine Zone', 'quarantine'],
            ['SALE-01', 'Main Saleable', 'saleable'],
            ['DISP-01', 'Dispatch Staging', 'dispatch'],
            ['RCL-01', 'Recalled Hold', 'recalled'],
        ] as [$code, $zone, $type]) {
            Bin::firstOrCreate(
                ['warehouse_id' => $warehouse->id, 'code' => $code],
                ['company_id' => $company->id, 'zone' => $zone, 'bin_type' => $type, 'is_active' => true]
            );
        }

        FiscalPeriod::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'FY 2026-27'],
            ['start_date' => '2026-07-01', 'end_date' => '2027-06-30', 'status' => 'open']
        );

        app(SeedDefaultChartOfAccountsAction::class)->execute($company->id);

        $demoUsers = [
            ['Owner (Tariq Mahmood)', 'owner@pixora.test', 'group_owner'],
            ['Warehouse Supervisor (Bilal)', 'warehouse@pixora.test', 'warehouse_supervisor'],
            ['Quality Officer (Dr. Ayesha)', 'qa@pixora.test', 'quality_officer'],
            ['Sales Manager (Kamran)', 'sales@pixora.test', 'sales_manager'],
            ['Dispatcher (Usman)', 'dispatch@pixora.test', 'dispatcher'],
            ['Rider (Ali Raza)', 'rider@pixora.test', 'rider'],
            ['Cashier (Sana)', 'cashier@pixora.test', 'cashier'],
            ['Accountant (Faisal)', 'accountant@pixora.test', 'accountant'],
        ];

        $cashierUser = null;
        foreach ($demoUsers as [$name, $email, $role]) {
            $user = User::firstOrCreate(
                ['email' => $email],
                ['name' => $name, 'password' => Hash::make('password')]
            );
            $user->syncRoles([$role]);

            Membership::firstOrCreate(
                ['user_id' => $user->id, 'company_id' => $company->id],
                [
                    'tenant_id' => $tenant->id,
                    'default_branch_id' => $lhrBranch->id,
                    'role_name' => $role,
                    'is_active' => true,
                ]
            );

            if ($role === 'cashier') {
                $cashierUser = $user;
            }
        }

        $ownerUser = User::where('email', 'owner@pixora.test')->first();
        if ($ownerUser && Product::where('company_id', $company->id)->count() < 10) {
            Till::firstOrCreate(
                ['company_id' => $company->id, 'code' => 'TILL-01'],
                ['branch_id' => $lhrBranch->id, 'name' => 'Lahore Main Cash Till', 'cashier_id' => $cashierUser?->id, 'current_balance' => 0]
            );
            app(SeedDemoDataAction::class)->execute($company, $ownerUser);
        }

        // Products
        Product::firstOrCreate(
            ['company_id' => $company->id, 'sku' => 'PROD-A'],
            [
                'name' => 'Product A (Demo Acceptance)',
                'generic_name' => 'Cefixime 400mg',
                'brand_name' => 'Product A',
                'manufacturer_name' => 'Pixora Labs',
                'strength' => '400mg',
                'dosage_form' => 'Capsule',
                'base_unit' => 'box',
                'pack_description' => '1 box = 10 strips',
                'min_remaining_shelf_life_days' => 30,
                'default_sale_price' => 120.00,
                'tax_rate' => 0,
            ]
        );

        Product::firstOrCreate(
            ['company_id' => $company->id, 'sku' => 'AMX-500'],
            [
                'name' => 'Amoxil 500mg Capsules',
                'generic_name' => 'Amoxicillin',
                'brand_name' => 'Amoxil',
                'manufacturer_name' => 'GSK Pakistan',
                'strength' => '500mg',
                'dosage_form' => 'Capsule',
                'base_unit' => 'box',
                'pack_description' => '1 box = 10x10',
                'min_remaining_shelf_life_days' => 60,
                'default_sale_price' => 350.00,
                'tax_rate' => 0,
            ]
        );

        // Parties
        Party::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SUP-01'],
            [
                'name' => 'MedSource Pharmaceuticals',
                'party_type' => 'supplier',
                'is_supplier' => true,
                'is_customer' => false,
                'phone' => '+92-42-35711220',
                'city' => 'Lahore',
            ]
        );

        Party::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'CUS-01'],
            [
                'name' => 'Al-Shifa Wholesalers',
                'party_type' => 'wholesale',
                'is_supplier' => false,
                'is_customer' => true,
                'phone' => '+92-300-4112233',
                'city' => 'Lahore',
                'territory' => 'Lahore Central',
                'credit_limit' => 500000.00,
                'payment_terms_days' => 30,
                'min_shelf_life_days' => 90,
            ]
        );

        Party::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'CUS-02'],
            [
                'name' => 'City Care Pharmacy',
                'party_type' => 'pharmacy',
                'is_supplier' => false,
                'is_customer' => true,
                'phone' => '+92-321-8445566',
                'city' => 'Lahore',
                'territory' => 'Gulberg',
                'credit_limit' => 150000.00,
                'payment_terms_days' => 15,
                'min_shelf_life_days' => 60,
            ]
        );

        // Second unrelated tenant for isolation verification
        $tenant2 = Tenant::firstOrCreate(
            ['slug' => 'nova-meds'],
            ['name' => 'Nova Meds Distribution', 'plan' => 'active', 'is_active' => true]
        );
        Company::firstOrCreate(
            ['tenant_id' => $tenant2->id, 'code' => 'NOV'],
            [
                'name' => 'Nova Meds',
                'base_currency' => 'PKR',
                'timezone' => 'Asia/Karachi',
                'locale' => 'en',
                'setup_completed_at' => now(),
            ]
        );
    }
}
