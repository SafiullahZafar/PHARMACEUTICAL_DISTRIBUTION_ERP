import { router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;
const sel = {
    border: '1px solid rgba(255,181,153,0.5)',
    background: '#fff5f0',
    color: '#111111',
    borderRadius: 8,
    padding: '4px 8px',
    fontSize: 12,
    outline: 'none',
} as const;

export default function Licensing({ tenants }: any) {
    const toggleStatus = (t: any) => {
        router.post(`/admin/tenants/${t.id}/license`, { plan: t.plan, is_active: !t.is_active, max_branches: t.max_branches, max_users: t.max_users });
    };
    const setPlan = (t: any, plan: string) => {
        router.post(`/admin/tenants/${t.id}/license`, { plan, is_active: t.is_active, max_branches: t.max_branches, max_users: t.max_users });
    };

    return (
        <AppLayout title="Server-Side Licensing & Subscriptions">
            <div className="overflow-x-auto rounded-2xl p-5 shadow-sm" style={card}>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Tenant</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Type</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>License Key</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Plan</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tenants.map((t: any) => (
                            <tr key={t.id} style={rowB}>
                                <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{t.name}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#3d261a' }}>{t.is_demo ? `Demo (${t.demo_code})` : 'Owner'}</td>
                                <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#8c5537' }}>{t.license_key}</td>
                                <td className="py-3 pr-4">
                                    <select value={t.plan} onChange={(e) => setPlan(t, e.target.value)} style={sel}>
                                        <option value="trial">Trial</option>
                                        <option value="active">Active</option>
                                        <option value="grace">Grace</option>
                                        <option value="read_only">Read Only</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                                <td className="py-3 pr-4">
                                    <span
                                        className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                        style={t.is_active
                                            ? { background: '#f0fdf4', color: '#14532d', border: '1px solid #bbf7d0' }
                                            : { background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' }}
                                    >
                                        {t.is_active ? 'Active' : 'Suspended'}
                                    </span>
                                </td>
                                <td className="py-3 text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        <button type="button" onClick={() => router.post(`/admin/tenants/${t.id}/regenerate-key`)} className="text-xs font-semibold hover:underline" style={{ color: '#c44420' }}>
                                            Rotate Key
                                        </button>
                                        <button type="button" onClick={() => toggleStatus(t)} className="text-xs font-semibold hover:underline" style={{ color: '#dc2626' }}>
                                            {t.is_active ? 'Suspend' : 'Activate'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
