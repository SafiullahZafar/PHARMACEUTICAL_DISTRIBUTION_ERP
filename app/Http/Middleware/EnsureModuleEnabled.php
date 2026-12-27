<?php

namespace App\Http\Middleware;

use App\Domains\Tenancy\Services\CompanyContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureModuleEnabled
{
    public function __construct(private CompanyContext $context) {}

    public function handle(Request $request, Closure $next, string $moduleKey): Response
    {
        $tenant = $this->context->tenant();
        if (! $tenant) {
            return $next($request);
        }

        if (! $tenant->isLicenseValid()) {
            abort(403, 'Tenant license is inactive or expired. Contact RxPulse Super Admin.');
        }

        if (! $tenant->hasModule($moduleKey)) {
            abort(403, "Module [{$moduleKey}] is not enabled for your subscription.");
        }

        return $next($request);
    }
}

