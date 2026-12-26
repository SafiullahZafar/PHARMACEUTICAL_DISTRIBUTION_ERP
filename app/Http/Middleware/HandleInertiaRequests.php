<?php

namespace App\Http\Middleware;

use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Services\CompanyContext;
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

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $membership?->role_name,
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
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
