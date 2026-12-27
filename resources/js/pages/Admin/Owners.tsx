import { router, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const inpSm = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 8, padding: '6px 10px', fontSize: 12, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

export default function Owners({ owners, allModules }: any) {
    const moduleKeys = Object.keys(allModules);
    const { data, setData, post, processing, reset } = useForm({
        company_name: '', owner_name: '', owner_email: '', owner_password: '',
        branches: [{ name: 'Head Office', code: 'HQ', city: 'Lahore' }],
        enabled_modules: moduleKeys,
    });

    const addBranch = () => setData('branches', [...data.branches, { name: '', code: '', city: '' }]);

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
                {/* Create form */}
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Provision New Owner</h2>
                    <div><label style={lbl}>Company Name</label><input value={data.company_name} onChange={(e) => setData('company_name', e.target.value)} placeholder="Distributor Name" style={inp} required /></div>
                    <div><label style={lbl}>Owner Full Name</label><input value={data.owner_name} onChange={(e) => setData('owner_name', e.target.value)} placeholder="Full Name" style={inp} required /></div>
                    <div><label style={lbl}>Owner Login Email</label><input type="email" value={data.owner_email} onChange={(e) => setData('owner_email', e.target.value)} placeholder="email@company.com" style={inp} required /></div>
                    <div><label style={lbl}>Initial Password</label><input type="text" value={data.owner_password} onChange={(e) => setData('owner_password', e.target.value)} placeholder="Min 8 characters" style={inp} required /></div>

                    <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-semibold" style={{ color: '#3d261a' }}>
                            <span>Branches</span>
                            <button type="button" onClick={addBranch} className="hover:underline" style={{ color: '#c44420' }}>+ Add Branch</button>
                        </div>
                        {data.branches.map((b, idx) => (
                            <div key={idx} className="mb-2 grid grid-cols-3 gap-2">
                                <input value={b.name} onChange={(e) => { const n = [...data.branches]; n[idx].name = e.target.value; setData('branches', n); }} placeholder="Name" style={inpSm} required />
                                <input value={b.code} onChange={(e) => { const n = [...data.branches]; n[idx].code = e.target.value; setData('branches', n); }} placeholder="Code" style={inpSm} required />
                                <input value={b.city} onChange={(e) => { const n = [...data.branches]; n[idx].city = e.target.value; setData('branches', n); }} placeholder="City" style={inpSm} />
                            </div>
                        ))}
                    </div>

                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Create Owner & Generate Credentials
                    </button>
                </form>

                {/* Owner cards */}
                <div className="space-y-4 lg:col-span-3">
                    {owners.map((o: any) => (
                        <div key={o.id} className="rounded-2xl p-5 shadow-sm" style={card}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <div className="text-base font-bold" style={{ color: '#111111' }}>{o.name}</div>
                                    <div className="text-xs" style={{ color: '#8c5537' }}>
                                        {o.owner_name} · {o.owner_email} · License: <span className="font-mono">{o.license_key}</span>
                                    </div>
                                </div>
                                <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: '#fff5f0', color: '#c44420', border: '1px solid rgba(255,181,153,0.4)' }}>
                                    {o.branches.length} Branch(es)
                                </span>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {o.branches.map((b: any) => (
                                    <span key={b.id} className="rounded-lg px-2 py-1 text-xs" style={{ background: 'rgba(255,181,153,0.12)', color: '#3d261a', border: '1px solid rgba(255,181,153,0.2)' }}>
                                        {b.code}: {b.name}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,181,153,0.15)' }}>
                                <div className="mb-2 text-xs font-semibold" style={{ color: '#3d261a' }}>Module Access</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {moduleKeys.map((mod) => {
                                        const enabled = (o.enabled_modules ?? []).includes(mod);
                                        return (
                                            <button key={mod} type="button" onClick={() => toggleOwnerModule(o, mod)}
                                                className="rounded-lg px-2 py-1 text-[11px] font-medium transition"
                                                style={enabled
                                                    ? { border: '1px solid #FFB599', background: 'rgba(255,181,153,0.15)', color: '#7a260f' }
                                                    : { border: '1px solid rgba(255,181,153,0.2)', background: '#FFF8F5', color: '#8c5537' }}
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
