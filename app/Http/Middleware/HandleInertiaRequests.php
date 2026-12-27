<?php

namespace App\Http\Middleware;

use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\PlatformMessage;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Domains\Tenancy\Services\ModuleRegistry;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        /** @var CompanyContext $context */
        $context = app(CompanyContext::class);
        $user = $request->user();
        $company = $context->company();
        $membership = $context->membership();
        $locale = app()->getLocale();

        $availableCompanies = [];
        $availableBranches = [];

        if ($user) {
            $availableCompanies = $user->memberships()
                ->with('company:id,public_id,name,code,base_currency,locale')
                ->where('is_active', true)
                ->get()
                ->map(fn ($m) => [
                    'id' => $m->company->id,
                    'name' => $m->company->name,
                    'code' => $m->company->code,
                    'role' => $m->role_name,
                ])
                ->values();

            if ($company) {
                $availableBranches = Branch::where('company_id', $company->id)
                    ->where('is_active', true)
                    ->get(['id', 'name', 'code', 'is_head_office'])
                    ->filter(fn ($b) => ! $membership || $membership->allowsBranch($b->id))
                    ->values();
            }
        }

        $tenant = $context->tenant();
        $platformMessages = ($user && $tenant)
            ? PlatformMessage::where('tenant_id', $tenant->id)
                ->where('is_read', false)
                ->latest()
                ->limit(5)
                ->get(['id', 'subject', 'body', 'severity', 'created_at'])
            : [];

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->hasRole('platform_operator') ? 'platform_operator' : $membership?->role_name,
                    'is_super_admin' => $user->hasRole('platform_operator'),
                    'permissions' => $user->getAllPermissions()->pluck('name')->values(),
                ] : null,
            ],
            'context' => [
                'company' => $company ? [
                    'id' => $company->id,
                    'public_id' => $company->public_id,
                    'name' => $company->name,
                    'code' => $company->code,
                    'base_currency' => $company->base_currency,
                    'timezone' => $company->timezone,
                    'locale' => $locale,
                    'setup_completed' => $company->setup_completed_at !== null,
                    'branding' => $company->branding ?? ['display_name' => $company->name],
                ] : null,
                'tenant' => $tenant ? [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'plan' => $tenant->plan,
                    'is_demo' => $tenant->is_demo,
                    'demo_code' => $tenant->demo_code,
                    'enabled_modules' => $tenant->enabled_modules ?? ModuleRegistry::defaultKeys(),
                ] : null,
                'branch' => $context->branch() ? [
                    'id' => $context->branch()->id,
                    'name' => $context->branch()->name,
                    'code' => $context->branch()->code,
                ] : null,
                'warehouse' => $context->warehouse() ? [
                    'id' => $context->warehouse()->id,
                    'name' => $context->warehouse()->name,
                    'code' => $context->warehouse()->code,
                ] : null,
                'available_companies' => $availableCompanies,
                'available_branches' => $availableBranches,
                'locale' => $locale,
                'rtl' => $locale === 'ur',
            ],
            'platformMessages' => $platformMessages,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
