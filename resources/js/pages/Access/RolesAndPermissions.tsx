import { router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const inpSm = { border: '1px solid rgba(255,181,153,0.4)', background: '#fff5f0', color: '#111111', borderRadius: 8, padding: '4px 8px', fontSize: 12, outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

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
        <AppLayout title="Role-Based Access & Permission Matrix">
            <div className="grid gap-6 lg:grid-cols-5">

                {/* Create Staff form */}
                <form onSubmit={createStaff} className="space-y-4 rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Add Staff User & Assign Role</h2>

                    <div><label style={lbl}>Full Name</label>
                        <input value={staffForm.data.name} onChange={(e) => staffForm.setData('name', e.target.value)} placeholder="Full Name" style={inp} required />
                    </div>
                    <div><label style={lbl}>Email Address</label>
                        <input type="email" value={staffForm.data.email} onChange={(e) => staffForm.setData('email', e.target.value)} placeholder="email@company.com" style={inp} required />
                    </div>
                    <div><label style={lbl}>Password</label>
                        <input type="text" value={staffForm.data.password} onChange={(e) => staffForm.setData('password', e.target.value)} placeholder="Min 8 characters" style={inp} required />
                    </div>
                    <div><label style={lbl}>Role</label>
                        <select value={staffForm.data.role_name} onChange={(e) => staffForm.setData('role_name', e.target.value)} style={inp}>
                            {roles.map((r: any) => (
                                <option key={r.id} value={r.name}>{r.name.replaceAll('_', ' ')}</option>
                            ))}
                        </select>
                    </div>
                    <div><label style={lbl}>Branch</label>
                        <select value={staffForm.data.branch_id} onChange={(e) => staffForm.setData('branch_id', e.target.value)} style={inp}>
                            {branches.map((b: any) => (
                                <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={staffForm.processing}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}
                    >
                        Create Staff Account
                    </button>
                </form>

                {/* Permission matrix */}
                <div className="rounded-2xl p-5 shadow-sm lg:col-span-3" style={card}>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Page & Action Permissions by Role</h2>
                        <select
                            value={selectedRoleId}
                            onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                            style={{ ...inpSm, fontWeight: 600, textTransform: 'capitalize' }}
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
                                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium transition"
                                    style={has
                                        ? { border: '1px solid #FFB599', background: 'rgba(255,181,153,0.15)', color: '#7a260f' }
                                        : { border: '1px solid rgba(255,181,153,0.2)', background: '#FFF8F5', color: '#8c5537' }
                                    }
                                >
                                    {perm}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Staff table */}
            <div className="mt-6 rounded-2xl p-5 shadow-sm" style={card}>
                <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Company Staff & Assigned Roles</h2>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Staff Member</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Email</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Branch</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Role</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {staff.map((s: any) => (
                            <tr key={s.membership_id} style={rowB}>
                                <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{s.name}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{s.email}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#3d261a' }}>{s.branch}</td>
                                <td className="py-3 pr-4">
                                    <select
                                        value={s.role_name}
                                        onChange={(e) => changeStaffRole(s.membership_id, e.target.value, s.is_active)}
                                        style={inpSm}
                                    >
                                        {roles.map((r: any) => (
                                            <option key={r.id} value={r.name}>{r.name.replaceAll('_', ' ')}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="py-3 text-right">
                                    <button
                                        type="button"
                                        onClick={() => changeStaffRole(s.membership_id, s.role_name, !s.is_active)}
                                        className="rounded-full px-2.5 py-0.5 text-xs font-semibold transition"
                                        style={s.is_active
                                            ? { background: '#f0fdf4', color: '#14532d', border: '1px solid #bbf7d0' }
                                            : { background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' }
                                        }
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
