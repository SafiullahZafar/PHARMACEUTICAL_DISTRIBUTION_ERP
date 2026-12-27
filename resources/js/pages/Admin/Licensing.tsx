import { router } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';

export default function Licensing({ tenants }: any) {
    const toggleStatus = (t: any) => {
        router.post(`/admin/tenants/${t.id}/license`, {
            plan: t.plan,
            is_active: !t.is_active,
            max_branches: t.max_branches,
            max_users: t.max_users,
        });
    };

    const setPlan = (t: any, plan: string) => {
        router.post(`/admin/tenants/${t.id}/license`, {
            plan,
            is_active: t.is_active,
            max_branches: t.max_branches,
            max_users: t.max_users,
        });
    };

    return (
        <AppLayout title="Server-Side Licensing & Subscriptions">
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Tenant</th>
                            <th className="py-2 pr-4">Type</th>
                            <th className="py-2 pr-4">License Key</th>
                            <th className="py-2 pr-4">Plan</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {tenants.map((t: any) => (
                            <tr key={t.id}>
                                <td className="py-2.5 pr-4 font-semibold">{t.name}</td>
                                <td className="py-2.5 pr-4 text-xs">{t.is_demo ? `Demo (${t.demo_code})` : 'Owner'}</td>
                                <td className="py-2.5 pr-4 font-mono text-xs">{t.license_key}</td>
                                <td className="py-2.5 pr-4">
                                    <select value={t.plan} onChange={(e) => setPlan(t, e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1 text-xs">
                                        <option value="trial">Trial</option>
                                        <option value="active">Active</option>
                                        <option value="grace">Grace</option>
                                        <option value="read_only">Read Only</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                                <td className="py-2.5 pr-4 text-xs font-semibold">{t.is_active ? 'Active' : 'Suspended'}</td>
                                <td className="py-2.5 text-right space-x-2">
                                    <button type="button" onClick={() => router.post(`/admin/tenants/${t.id}/regenerate-key`)} className="text-xs font-semibold text-teal-700 hover:underline">
                                        Rotate Key
                                    </button>
                                    <button type="button" onClick={() => toggleStatus(t)} className="text-xs font-semibold text-rose-600 hover:underline">
                                        {t.is_active ? 'Suspend' : 'Activate'}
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

