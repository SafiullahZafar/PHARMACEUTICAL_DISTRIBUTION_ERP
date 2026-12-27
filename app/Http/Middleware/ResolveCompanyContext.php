<?php

namespace App\Http\Middleware;

use App\Domains\Tenancy\Services\CompanyContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class ResolveCompanyContext
{
    public function __construct(private CompanyContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($user = $request->user()) {
            if ($request->session()->get('active_context_user_id') !== $user->id) {
                $request->session()->forget(['active_company_id', 'active_branch_id']);
                $request->session()->put('active_context_user_id', $user->id);
            }

            $companyId = $request->session()->get('active_company_id');
            $branchId = $request->session()->get('active_branch_id');

            $this->context->setFromUser(
                $user,
                $companyId ? (int) $companyId : null,
                $branchId ? (int) $branchId : null,
            );

            if ($this->context->hasCompany()) {
                $request->session()->put('active_company_id', $this->context->companyId());
                if ($this->context->branch()) {
                    $request->session()->put('active_branch_id', $this->context->branchId());
                }

                $locale = $request->session()->get('locale') ?? $this->context->company()->locale ?? 'en';
                App::setLocale($locale);
            }
        }

        return $next($request);
    }
}

