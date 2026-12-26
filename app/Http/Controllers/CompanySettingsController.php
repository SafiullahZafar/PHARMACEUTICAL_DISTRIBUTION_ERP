<?php

namespace App\Http\Controllers;

use App\Domains\Tenancy\Actions\RecordAuditAction;
use App\Domains\Tenancy\Models\AuditLog;
use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanySettingsController extends Controller
{
    public function edit(CompanyContext $context): Response
    {
        return Inertia::render('Settings/Company', [
            'company' => $context->company(),
        ]);
    }

    public function update(Request $request, CompanyContext $context, RecordAuditAction $audit): RedirectResponse
    {
        $company = $context->company();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'legal_name' => ['nullable', 'string', 'max:255'],
            'tax_registration_no' => ['nullable', 'string', 'max:64'],
            'drug_license_no' => ['nullable', 'string', 'max:64'],
            'base_currency' => ['required', 'string', 'max:8'],
            'timezone' => ['required', 'string', 'max:64'],
            'locale' => ['required', 'in:en,ur'],
            'fiscal_year_start_month' => ['required', 'integer', 'between:1,12'],
        ]);

        $old = $company->only(array_keys($data));
        $company->update([
            ...$data,
            'branding' => ['display_name' => $data['name']],
            'setup_completed_at' => $company->setup_completed_at ?? now(),
        ]);

        $audit->execute('company.settings.updated', $company, $company->tenant_id, $company->id, $request->user()->id, null, $old, $data);

        return back()->with('success', 'Company profile and localization updated.');
    }

    public function auditTrail(CompanyContext $context): Response
    {
        $logs = AuditLog::with('actor:id,name,email')
            ->where('company_id', $context->companyId())
            ->latest('id')
            ->paginate(30);

        return Inertia::render('Ops/AuditTrail', [
            'logs' => $logs,
        ]);
    }
}

