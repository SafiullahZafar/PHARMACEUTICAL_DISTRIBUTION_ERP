<?php

namespace App\Http\Controllers;

use App\Domains\Tenancy\Actions\RecordAuditAction;
use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Services\CompanyContext;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class AccessControlController extends Controller
{
    public function index(CompanyContext $context): Response
    {
        $companyId = $context->companyId();

        $staff = Membership::with(['user:id,name,email', 'defaultBranch:id,name,code'])
            ->where('company_id', $companyId)
            ->get()
            ->map(fn (Membership $m) => [
                'membership_id' => $m->id,
                'user_id' => $m->user_id,
                'name' => $m->user?->name,
                'email' => $m->user?->email,
                'role_name' => $m->role_name,
                'branch' => $m->defaultBranch?->name,
                'is_active' => $m->is_active,
            ]);

        $roles = Role::with('permissions:id,name')
            ->where('name', '!=', 'platform_operator')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $r) => [
                'id' => $r->id,
                'name' => $r->name,
                'permissions' => $r->permissions->pluck('name')->values(),
            ]);

        $allPermissions = Permission::orderBy('name')->pluck('name')->values();
        $branches = Branch::where('company_id', $companyId)->get(['id', 'name', 'code']);

        return Inertia::render('Access/RolesAndPermissions', [
            'staff' => $staff,
            'roles' => $roles,
            'allPermissions' => $allPermissions,
            'branches' => $branches,
        ]);
    }

    public function storeStaff(Request $request, CompanyContext $context, RecordAuditAction $audit): RedirectResponse
    {
        $company = $context->company();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role_name' => ['required', 'string', 'exists:roles,name', 'not_in:platform_operator'],
            'branch_id' => ['required', 'integer'],
        ]);

        $branch = Branch::where('company_id', $company->id)->findOrFail($data['branch_id']);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);
        $user->syncRoles([$data['role_name']]);

        Membership::create([
            'user_id' => $user->id,
            'tenant_id' => $company->tenant_id,
            'company_id' => $company->id,
            'default_branch_id' => $branch->id,
            'role_name' => $data['role_name'],
            'is_active' => true,
        ]);

        $audit->execute('access.staff_created', $user, $company->tenant_id, $company->id, $request->user()->id, null, null, [
            'email' => $user->email,
            'role' => $data['role_name'],
        ]);

        return back()->with('success', "Staff user {$user->email} created with role {$data['role_name']}.");
    }

    public function updateRolePermissions(Role $role, Request $request, CompanyContext $context, RecordAuditAction $audit): RedirectResponse
    {
        abort_if($role->name === 'platform_operator', 403);

        $data = $request->validate([
            'permissions' => ['required', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $old = $role->permissions->pluck('name')->all();
        $role->syncPermissions($data['permissions']);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $audit->execute('access.role_permissions_updated', $role, $context->tenant()?->id, $context->companyId(), $request->user()->id, null, $old, $data['permissions']);

        return back()->with('success', "Updated permissions for role '{$role->name}'.");
    }

    public function updateStaffRole(Membership $membership, Request $request, CompanyContext $context): RedirectResponse
    {
        abort_unless($membership->company_id === $context->companyId(), 403);

        $data = $request->validate([
            'role_name' => ['required', 'string', 'exists:roles,name', 'not_in:platform_operator'],
            'is_active' => ['required', 'boolean'],
        ]);

        $membership->update($data);
        $membership->user->syncRoles([$data['role_name']]);

        return back()->with('success', "Updated role for {$membership->user->name}.");
    }
}

