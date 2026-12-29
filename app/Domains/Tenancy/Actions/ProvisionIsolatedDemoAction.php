<?php

namespace App\Domains\Tenancy\Actions;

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
        app(SeedDemoDataAction::class)->execute($company, $result['owner']);

        return $result;
    }
}

