<?php

namespace App\Domains\Tenancy\Actions;

use App\Domains\Catalog\Models\Product;
use App\Domains\Parties\Models\Party;
use App\Domains\Tenancy\Models\Tenant;
use Illuminate\Support\Str;

class ProvisionIsolatedDemoAction
{
    public function __construct(private ProvisionTenantOwnerAction $provisioner) {}

    public function execute(?array $enabledModules = null, ?int $actorId = null): array
    {
        $nextNumber = Tenant::where('is_demo', true)->count() + 1;
        while (Tenant::where('demo_code', "demo_{$nextNumber}")->exists()) {
            $nextNumber++;
        }

        $demoCode = "demo_{$nextNumber}";
        $email = "{$demoCode}@rxpulse.demo";
        $password = 'Demo@' . Str::upper(Str::random(6));

        $result = $this->provisioner->execute(
            companyName: "RxPulse Sandbox ({$demoCode})",
            ownerName: "Demo User ({$demoCode})",
            ownerEmail: $email,
            ownerPassword: $password,
            branches: [
                ['name' => "{$demoCode} Main Branch", 'code' => 'MAIN', 'city' => 'Lahore'],
            ],
            enabledModules: $enabledModules,
            plan: 'trial',
            isDemo: true,
            demoCode: $demoCode,
            actorId: $actorId,
        );

        $company = $result['company'];

        // Seed isolated sample catalog & parties inside this demo tenant only
        Product::create([
            'company_id' => $company->id,
            'sku' => 'DEMO-MED-01',
            'name' => 'Cefixime 400mg (Demo)',
            'manufacturer_name' => 'RxPulse Labs',
            'base_unit' => 'box',
            'default_sale_price' => 120.00,
            'tax_rate' => 0,
        ]);

        Party::create([
            'company_id' => $company->id,
            'code' => 'SUP-DEMO',
            'name' => 'Demo Pharma Supplier',
            'party_type' => 'supplier',
            'is_supplier' => true,
            'is_customer' => false,
        ]);

        Party::create([
            'company_id' => $company->id,
            'code' => 'CUS-DEMO',
            'name' => 'Demo Wholesale Pharmacy',
            'party_type' => 'wholesale',
            'is_supplier' => false,
            'is_customer' => true,
            'credit_limit' => 250000.00,
            'min_shelf_life_days' => 60,
        ]);

        return $result;
    }
}

