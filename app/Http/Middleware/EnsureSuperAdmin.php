<?php

namespace App\Http\Middleware;

use App\Domains\Tenancy\Services\CompanyContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSuperAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user || ! $user->hasRole('platform_operator')) {
            abort(403, 'Super Admin access required.');
        }

        return $next($request);
    }
}

