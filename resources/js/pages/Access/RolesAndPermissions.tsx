import { router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function RolesAndPermissions({ staff, roles, allPermissions, branches }: any) {
    const [selectedRoleId, setSelectedRoleId] = useState<number>(roles[0]?.id ?? 0);
    const activeRole = roles.find((r: any) => r.id === selectedRoleId) ?? roles[0];

    const staffForm = useForm({
        name: '',
        email: '',
        password: '',
        role_name: roles[0]?.name ?? 'sales_manager',
        branch_id: branches[0]?.id ?? '',
    });

    const createStaff = (e: FormEvent) => {
        e.preventDefault();
        staffForm.post('/access/users', { onSuccess: () => staffForm.reset('name', 'email', 'password') });
    };

    const togglePermission = (perm: string) => {
        if (!activeRole) return;
        const current: string[] = activeRole.permissions ?? [];
        const next = current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm];
        router.post(`/access/roles/${activeRole.id}/permissions`, { permissions: next });
    };

    const changeStaffRole = (membershipId: number, roleName: string, isActive: boolean) => {
        router.post(`/access/memberships/${membershipId}`, { role_name: roleName, is_active: isActive });
    };

    return (
        <AppLayout title="Owner Role-Based Access & Permission Matrix">
            <div className="grid gap-6 lg:grid-cols-5">
                {/* Create Staff & Assign Role */}
                <form onSubmit={createStaff} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="text-sm font-bold">Add Staff User & Assign Role</h2>
                    <input value={staffForm.data.name} onChange={(e) => staffForm.setData('name', e.target.value)} placeholder="Full Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="email" value={staffForm.data.email} onChange={(e) => staffForm.setData('email', e.target.value)} placeholder="Email Address" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="text" value={staffForm.data.password} onChange={(e) => staffForm.setData('password', e.target.value)} placeholder="Password (min 8 chars)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <select value={staffForm.data.role_name} onChange={(e) => staffForm.setData('role_name', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {roles.map((r: any) => (
                            <option key={r.id} value={r.name}>{r.name.replaceAll('_', ' ')}</option>
                        ))}
                    </select>
                    <select value={staffForm.data.branch_id} onChange={(e) => staffForm.setData('branch_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {branches.map((b: any) => (
                            <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                        ))}
                    </select>
                    <button type="submit" disabled={staffForm.processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Create Staff Account
                    </button>
                </form>

                {/* Role Permission Matrix */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold">Page & Action Permissions by Role</h2>
                        <select
                            value={selectedRoleId}
                            onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold capitalize"
                        >
                            {roles.map((r: any) => (
                                <option key={r.id} value={r.id}>{r.name.replaceAll('_', ' ')}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {allPermissions.map((perm: string) => {
                            const has = (activeRole?.permissions ?? []).includes(perm);
                            return (
                                <button
                                    key={perm}
                                    type="button"
                                    onClick={() => togglePermission(perm)}
                                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                                        has
                                            ? 'border-teal-600 bg-teal-50 text-teal-800'
                                            : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-slate-700'
                                    }`}
                                >
                                    {perm}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Staff Memberships Table */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-bold">Company Staff & Assigned Roles</h2>
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Staff Member</th>
                            <th className="py-2 pr-4">Email</th>
                            <th className="py-2 pr-4">Branch</th>
                            <th className="py-2 pr-4">Role</th>
                            <th className="py-2 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {staff.map((s: any) => (
                            <tr key={s.membership_id}>
                                <td className="py-2.5 pr-4 font-semibold">{s.name}</td>
                                <td className="py-2.5 pr-4 text-xs text-slate-500">{s.email}</td>
                                <td className="py-2.5 pr-4 text-xs">{s.branch}</td>
                                <td className="py-2.5 pr-4">
                                    <select
                                        value={s.role_name}
                                        onChange={(e) => changeStaffRole(s.membership_id, e.target.value, s.is_active)}
                                        className="rounded-lg border border-slate-300 px-2 py-1 text-xs capitalize"
                                    >
                                        {roles.map((r: any) => (
                                            <option key={r.id} value={r.name}>{r.name.replaceAll('_', ' ')}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="py-2.5 text-right">
                                    <button
                                        type="button"
                                        onClick={() => changeStaffRole(s.membership_id, s.role_name, !s.is_active)}
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                                    >
                                        {s.is_active ? 'Active' : 'Disabled'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

