<?php

namespace App\Http\Controllers;

use App\Domains\Tenancy\Actions\RecordAuditAction;
use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login', [
            'demoAccounts' => [
                ['role' => 'Group Owner', 'email' => 'owner@pixora.test', 'password' => 'password'],
                ['role' => 'Warehouse Supervisor', 'email' => 'warehouse@pixora.test', 'password' => 'password'],
                ['role' => 'Quality Officer', 'email' => 'qa@pixora.test', 'password' => 'password'],
                ['role' => 'Sales Manager', 'email' => 'sales@pixora.test', 'password' => 'password'],
                ['role' => 'Dispatcher', 'email' => 'dispatch@pixora.test', 'password' => 'password'],
                ['role' => 'Rider', 'email' => 'rider@pixora.test', 'password' => 'password'],
                ['role' => 'Cashier', 'email' => 'cashier@pixora.test', 'password' => 'password'],
                ['role' => 'Accountant', 'email' => 'accountant@pixora.test', 'password' => 'password'],
            ],
        ]);
    }

    public function login(Request $request, RecordAuditAction $audit): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors([
                'email' => 'The provided credentials do not match our records.',
            ])->onlyInput('email');
        }

        $request->session()->regenerate();
        $user = $request->user();

        $audit->execute(
            event: 'auth.login',
            auditable: $user,
            tenantId: $user->memberships()->first()?->tenant_id,
            companyId: $user->memberships()->first()?->company_id,
            actorId: $user->id,
        );

        if ($user->hasRole('platform_operator')) {
            return redirect()->intended('/admin/dashboard');
        }

        $membership = $user->memberships()->where('is_active', true)->first();
        if ($membership?->role_name === 'rider') {
            return redirect()->intended('/rider/stops');
        }

        return redirect()->intended('/dashboard');
    }

    public function logout(Request $request, CompanyContext $context): RedirectResponse
    {
        $context->clear();
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}

