<?php

namespace App\Http\Controllers;

use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ContextController extends Controller
{
    public function switchCompany(Request $request, CompanyContext $context): RedirectResponse
    {
        $validated = $request->validate([
            'company_id' => ['required', 'integer'],
        ]);

        $context->setFromUser($request->user(), (int) $validated['company_id'], null);

        $request->session()->put('active_company_id', $context->companyId());
        if ($context->branch()) {
            $request->session()->put('active_branch_id', $context->branchId());
        } else {
            $request->session()->forget('active_branch_id');
        }

        return back()->with('success', "Switched company to {$context->company()->name}.");
    }

    public function switchBranch(Request $request, CompanyContext $context): RedirectResponse
    {
        $validated = $request->validate([
            'branch_id' => ['required', 'integer'],
        ]);

        $context->setFromUser($request->user(), $context->companyId(), (int) $validated['branch_id']);
        $request->session()->put('active_branch_id', $context->branchId());

        return back()->with('success', "Switched branch to {$context->branch()->name}.");
    }

    public function switchLocale(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'locale' => ['required', 'in:en,ur'],
        ]);

        $request->session()->put('locale', $validated['locale']);

        return back();
    }
}

