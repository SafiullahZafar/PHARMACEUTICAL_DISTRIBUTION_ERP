<?php

namespace App\Domains\Tenancy\Actions;

use App\Domains\Accounting\Actions\SeedDefaultChartOfAccountsAction;
use App\Domains\Tenancy\Models\Bin;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Company;
use App\Domains\Tenancy\Models\FiscalPeriod;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Models\Tenant;
use App\Domains\Tenancy\Models\Warehouse;
use App\Domains\Tenancy\Services\ModuleRegistry;
use App\Domains\Treasury\Models\Till;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ProvisionTenantOwnerAction
{
    public function __construct(private SeedDefaultChartOfAccountsAction $seedCoa) {}

    /**
     * @param array<int, array{name: string, code: string, city?: string|null}> $branches
     */
    public function execute(
        string $companyName,
        string $ownerName,
        string $ownerEmail,
        string $ownerPassword,
        array $branches = [],
        ?array $enabledModules = null,
        string $plan = 'active',
        bool $isDemo = false,
        ?string $demoCode = null,
        ?int $actorId = null,
    ): array {
        return DB::transaction(function () use (
            $companyName,
            $ownerName,
            $ownerEmail,
            $ownerPassword,
            $branches,
            $enabledModules,
            $plan,
            $isDemo,
            $demoCode,
            $actorId
        ): array {
            $slug = Str::slug($demoCode ?: $companyName) . '-' . Str::lower(Str::random(4));

            $tenant = Tenant::create([
                'name' => $companyName,
                'slug' => $slug,
                'plan' => $plan,
                'is_demo' => $isDemo,
                'demo_code' => $demoCode,
                'enabled_modules' => $enabledModules ?? ModuleRegistry::defaultKeys(),
                'max_branches' => max(10, count($branches) + 2),
                'max_users' => 50,
                'is_active' => true,
            ]);

            $company = Company::create([
                'tenant_id' => $tenant->id,
                'code' => strtoupper(Str::substr(preg_replace('/[^A-Za-z0-9]/', '', $companyName) ?: 'CMP', 0, 5)),
                'name' => $companyName,
                'base_currency' => 'PKR',
                'timezone' => 'Asia/Karachi',
                'locale' => 'en',
                'fiscal_year_start_month' => 7,
                'setup_completed_at' => now(),
                'branding' => ['display_name' => $companyName],
            ]);

            if (empty($branches)) {
                $branches = [['name' => 'Head Office Branch', 'code' => 'HQ', 'city' => 'Lahore']];
            }

            $owner = User::create([
                'name' => $ownerName,
                'email' => $ownerEmail,
                'password' => Hash::make($ownerPassword),
            ]);
            $owner->syncRoles(['group_owner']);

            $firstBranch = null;
            foreach ($branches as $idx => $bData) {
                $branch = Branch::create([
                    'company_id' => $company->id,
                    'code' => strtoupper($bData['code']),
                    'name' => $bData['name'],
                    'city' => $bData['city'] ?? null,
                    'is_head_office' => $idx === 0,
                ]);
                $firstBranch ??= $branch;

                $wh = Warehouse::create([
                    'company_id' => $company->id,
                    'branch_id' => $branch->id,
                    'code' => 'WH-' . strtoupper($bData['code']),
                    'name' => "{$bData['name']} Warehouse",
                ]);

                foreach ([
                    ['QUAR-01', 'Quarantine Zone', 'quarantine'],
                    ['SALE-01', 'Main Saleable', 'saleable'],
                    ['DISP-01', 'Dispatch Staging', 'dispatch'],
                    ['RCL-01', 'Recalled Hold', 'recalled'],
                ] as [$binCode, $zone, $type]) {
                    Bin::create([
                        'company_id' => $company->id,
                        'warehouse_id' => $wh->id,
                        'code' => $binCode,
                        'zone' => $zone,
                        'bin_type' => $type,
                        'is_active' => true,
                    ]);
                }

                Till::create([
                    'company_id' => $company->id,
                    'branch_id' => $branch->id,
                    'code' => 'TILL-' . strtoupper($bData['code']),
                    'name' => "{$bData['name']} Cash Till",
                    'cashier_id' => $owner->id,
                    'current_balance' => 0,
                ]);
            }

            FiscalPeriod::create([
                'company_id' => $company->id,
                'name' => 'FY 2026-27',
                'start_date' => '2026-07-01',
                'end_date' => '2027-06-30',
                'status' => 'open',
            ]);

            $this->seedCoa->execute($company->id);

            Membership::create([
                'user_id' => $owner->id,
                'tenant_id' => $tenant->id,
                'company_id' => $company->id,
                'default_branch_id' => $firstBranch->id,
                'role_name' => 'group_owner',
                'is_active' => true,
            ]);

            app(RecordAuditAction::class)->execute(
                event: $isDemo ? 'super_admin.demo_provisioned' : 'super_admin.owner_provisioned',
                auditable: $tenant,
                tenantId: $tenant->id,
                companyId: $company->id,
                actorId: $actorId ?? auth()->id(),
                newValues: ['email' => $ownerEmail, 'demo_code' => $demoCode],
            );

            return [
                'tenant' => $tenant,
                'company' => $company,
                'owner' => $owner,
                'password' => $ownerPassword,
            ];
        });
    }
}

