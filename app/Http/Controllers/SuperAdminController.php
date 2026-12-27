<?php

namespace App\Http\Controllers;

use App\Domains\Tenancy\Actions\ProvisionIsolatedDemoAction;
use App\Domains\Tenancy\Actions\ProvisionTenantOwnerAction;
use App\Domains\Tenancy\Actions\RecordAuditAction;
use App\Domains\Tenancy\Models\AuditLog;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Models\PlatformMessage;
use App\Domains\Tenancy\Models\Tenant;
use App\Domains\Tenancy\Services\ModuleRegistry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class SuperAdminController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'owners_count' => Tenant::where('is_demo', false)->count(),
                'demos_count' => Tenant::where('is_demo', true)->count(),
                'active_licenses' => Tenant::where('is_active', true)->whereIn('plan', ['active', 'trial'])->count(),
                'recent_logins' => AuditLog::where('event', 'auth.login')->count(),
                'messages_sent' => PlatformMessage::count(),
            ],
            'recentLogs' => AuditLog::with('actor:id,name,email')
                ->latest('id')
                ->limit(10)
                ->get(),
            'tenants' => Tenant::with('companies.branches')->latest()->limit(8)->get(),
        ]);
    }

    public function owners(): Response
    {
        $owners = Tenant::with(['companies.branches'])
            ->where('is_demo', false)
            ->latest()
            ->get()
            ->map(function (Tenant $t) {
                $ownerMembership = Membership::with('user:id,name,email')
                    ->where('tenant_id', $t->id)
                    ->where('role_name', 'group_owner')
                    ->first();

                return [
                    'id' => $t->id,
                    'name' => $t->name,
                    'plan' => $t->plan,
                    'license_key' => $t->license_key,
                    'is_active' => $t->is_active,
                    'enabled_modules' => $t->enabled_modules ?? ModuleRegistry::defaultKeys(),
                    'owner_email' => $ownerMembership?->user?->email,
                    'owner_name' => $ownerMembership?->user?->name,
                    'branches' => $t->companies->flatMap->branches->map(fn ($b) => ['id' => $b->id, 'name' => $b->name, 'code' => $b->code, 'city' => $b->city]),
                ];
            });

        return Inertia::render('Admin/Owners', [
            'owners' => $owners,
            'allModules' => ModuleRegistry::ALL_MODULES,
        ]);
    }

    public function storeOwner(Request $request, ProvisionTenantOwnerAction $provisioner): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'owner_name' => ['required', 'string', 'max:255'],
            'owner_email' => ['required', 'email', 'unique:users,email'],
            'owner_password' => ['required', 'string', 'min:8'],
            'branches' => ['required', 'array', 'min:1'],
            'branches.*.name' => ['required', 'string', 'max:255'],
            'branches.*.code' => ['required', 'string', 'max:16'],
            'branches.*.city' => ['nullable', 'string', 'max:100'],
            'enabled_modules' => ['nullable', 'array'],
        ]);

        $res = $provisioner->execute(
            companyName: $data['company_name'],
            ownerName: $data['owner_name'],
            ownerEmail: $data['owner_email'],
            ownerPassword: $data['owner_password'],
            branches: $data['branches'],
            enabledModules: $data['enabled_modules'] ?? ModuleRegistry::defaultKeys(),
            plan: 'active',
            isDemo: false,
            actorId: $request->user()->id,
        );

        return back()->with('success', "Owner created: {$res['owner']->email} / Password: {$data['owner_password']} (License: {$res['tenant']->license_key})");
    }

    public function demos(): Response
    {
        $demos = Tenant::with('companies.branches')
            ->where('is_demo', true)
            ->latest()
            ->get()
            ->map(function (Tenant $t) {
                $membership = Membership::with('user:id,name,email')
                    ->where('tenant_id', $t->id)
                    ->first();

                return [
                    'id' => $t->id,
                    'demo_code' => $t->demo_code,
                    'name' => $t->name,
                    'plan' => $t->plan,
                    'is_active' => $t->is_active,
                    'enabled_modules' => $t->enabled_modules ?? ModuleRegistry::defaultKeys(),
                    'login_email' => $membership?->user?->email,
                    'created_at' => $t->created_at?->toDateTimeString(),
                ];
            });

        return Inertia::render('Admin/Demos', [
            'demos' => $demos,
            'allModules' => ModuleRegistry::ALL_MODULES,
        ]);
    }

    public function storeDemo(Request $request, ProvisionIsolatedDemoAction $demoProvisioner): RedirectResponse
    {
        $data = $request->validate([
            'enabled_modules' => ['nullable', 'array'],
        ]);

        $res = $demoProvisioner->execute(
            enabledModules: $data['enabled_modules'] ?? ModuleRegistry::defaultKeys(),
            actorId: $request->user()->id,
        );

        return back()->with('success', "Isolated demo {$res['tenant']->demo_code} created! Login: {$res['owner']->email} | Password: {$res['password']}");
    }

    public function updateModules(Tenant $tenant, Request $request, RecordAuditAction $audit): RedirectResponse
    {
        $data = $request->validate([
            'enabled_modules' => ['required', 'array'],
            'enabled_modules.*' => ['string'],
        ]);

        $old = $tenant->enabled_modules;
        $tenant->update(['enabled_modules' => $data['enabled_modules']]);

        $audit->execute('super_admin.modules_updated', $tenant, $tenant->id, null, $request->user()->id, null, $old, $data['enabled_modules']);

        return back()->with('success', "Updated module access for {$tenant->name}.");
    }

    public function updateLicense(Tenant $tenant, Request $request, RecordAuditAction $audit): RedirectResponse
    {
        $data = $request->validate([
            'plan' => ['required', 'in:trial,active,grace,read_only,cancelled'],
            'is_active' => ['required', 'boolean'],
            'max_branches' => ['required', 'integer', 'min:1'],
            'max_users' => ['required', 'integer', 'min:1'],
            'license_expires_at' => ['nullable', 'date'],
        ]);

        $tenant->update($data);
        $audit->execute('super_admin.license_updated', $tenant, $tenant->id, null, $request->user()->id, null, null, $data);

        return back()->with('success', "License updated for {$tenant->name}.");
    }

    public function regenerateLicenseKey(Tenant $tenant): RedirectResponse
    {
        $tenant->update(['license_key' => 'RXP-' . strtoupper(Str::random(12))]);

        return back()->with('success', "New license key generated for {$tenant->name}: {$tenant->license_key}");
    }

    public function logs(): Response
    {
        $logs = AuditLog::with('actor:id,name,email')
            ->latest('id')
            ->paginate(40);

        $tenants = Tenant::pluck('name', 'id');

        return Inertia::render('Admin/Logs', [
            'logs' => $logs,
            'tenants' => $tenants,
        ]);
    }

    public function messages(): Response
    {
        return Inertia::render('Admin/Messages', [
            'messages' => PlatformMessage::with(['sender:id,name', 'tenant:id,name,demo_code,is_demo'])
                ->latest()
                ->paginate(25),
            'tenants' => Tenant::orderBy('is_demo')->orderBy('name')->get(['id', 'name', 'demo_code', 'is_demo']),
        ]);
    }

    public function sendMessage(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'tenant_id' => ['nullable', 'integer', 'exists:tenants,id'],
            'subject' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'severity' => ['required', 'in:info,warning,urgent'],
        ]);

        if (empty($data['tenant_id'])) {
            foreach (Tenant::where('is_active', true)->pluck('id') as $tid) {
                PlatformMessage::create([
                    'sender_id' => $request->user()->id,
                    'tenant_id' => $tid,
                    'subject' => $data['subject'],
                    'body' => $data['body'],
                    'severity' => $data['severity'],
                ]);
            }
            return back()->with('success', 'Broadcast message sent to all active Owners and Demos.');
        }

        PlatformMessage::create([
            'sender_id' => $request->user()->id,
            'tenant_id' => (int) $data['tenant_id'],
            'subject' => $data['subject'],
            'body' => $data['body'],
            'severity' => $data['severity'],
        ]);

        return back()->with('success', 'Message sent.');
    }

    public function licensing(): Response
    {
        return Inertia::render('Admin/Licensing', [
            'tenants' => Tenant::withCount('companies')->latest()->get(),
        ]);
    }

    public function markMessageRead(PlatformMessage $message, Request $request): RedirectResponse
    {
        $membership = $request->user()->memberships()->where('tenant_id', $message->tenant_id)->first();
        abort_unless($membership !== null, 403);

        $message->update(['is_read' => true, 'read_at' => now()]);

        return back();
    }
}

