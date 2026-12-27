import { router, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function Owners({ owners, allModules }: any) {
    const moduleKeys = Object.keys(allModules);
    const { data, setData, post, processing, reset } = useForm({
        company_name: '',
        owner_name: '',
        owner_email: '',
        owner_password: '',
        branches: [{ name: 'Head Office', code: 'HQ', city: 'Lahore' }],
        enabled_modules: moduleKeys,
    });

    const addBranch = () => {
        setData('branches', [...data.branches, { name: '', code: '', city: '' }]);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/owners', { onSuccess: () => reset() });
    };

    const toggleOwnerModule = (owner: any, mod: string) => {
        const current: string[] = owner.enabled_modules ?? [];
        const next = current.includes(mod) ? current.filter((m) => m !== mod) : [...current, mod];
        router.post(`/admin/tenants/${owner.id}/modules`, { enabled_modules: next });
    };

    return (
        <AppLayout title="Manage Owners, Branches & Credentials">
            <div className="grid gap-6 lg:grid-cols-5">
                <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="text-sm font-bold">Provision New Owner & Branches</h2>
                    <input value={data.company_name} onChange={(e) => setData('company_name', e.target.value)} placeholder="Company / Distributor Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.owner_name} onChange={(e) => setData('owner_name', e.target.value)} placeholder="Owner Full Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="email" value={data.owner_email} onChange={(e) => setData('owner_email', e.target.value)} placeholder="Owner Login Email" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="text" value={data.owner_password} onChange={(e) => setData('owner_password', e.target.value)} placeholder="Initial Login Password (min 8 chars)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />

                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                            <span>Branches</span>
                            <button type="button" onClick={addBranch} className="text-teal-700 hover:underline">+ Add Branch</button>
                        </div>
                        {data.branches.map((b, idx) => (
                            <div key={idx} className="grid grid-cols-3 gap-2">
                                <input value={b.name} onChange={(e) => { const n = [...data.branches]; n[idx].name = e.target.value; setData('branches', n); }} placeholder="Branch Name" className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" required />
                                <input value={b.code} onChange={(e) => { const n = [...data.branches]; n[idx].code = e.target.value; setData('branches', n); }} placeholder="Code" className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" required />
                                <input value={b.city} onChange={(e) => { const n = [...data.branches]; n[idx].city = e.target.value; setData('branches', n); }} placeholder="City" className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                            </div>
                        ))}
                    </div>

                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Create Owner & Generate Credentials
                    </button>
                </form>

                <div className="space-y-4 lg:col-span-3">
                    {owners.map((o: any) => (
                        <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <div className="text-base font-bold">{o.name}</div>
                                    <div className="text-xs text-slate-500">
                                        Owner: {o.owner_name} ({o.owner_email}) · License: <span className="font-mono">{o.license_key}</span>
                                    </div>
                                </div>
                                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                                    {o.branches.length} Branch(es)
                                </span>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {o.branches.map((b: any) => (
                                    <span key={b.id} className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">
                                        {b.code}: {b.name}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-4 border-t border-slate-100 pt-3">
                                <div className="mb-2 text-xs font-semibold text-slate-600">Module Access Control</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {moduleKeys.map((mod) => {
                                        const enabled = (o.enabled_modules ?? []).includes(mod);
                                        return (
                                            <button
                                                key={mod}
                                                type="button"
                                                onClick={() => toggleOwnerModule(o, mod)}
                                                className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                                                    enabled ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-slate-200 bg-slate-50 text-slate-400'
                                                }`}
                                            >
                                                {mod}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

