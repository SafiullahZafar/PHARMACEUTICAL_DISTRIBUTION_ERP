import { router, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;

export default function Demos({ demos, allModules }: any) {
    const moduleKeys = Object.keys(allModules);
    const { data, setData, post, processing } = useForm({ enabled_modules: moduleKeys });

    const createDemo = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/demos');
    };

    const toggleDemoModule = (demo: any, mod: string) => {
        const current: string[] = demo.enabled_modules ?? [];
        const next = current.includes(mod) ? current.filter((m) => m !== mod) : [...current, mod];
        router.post(`/admin/tenants/${demo.id}/modules`, { enabled_modules: next });
    };

    return (
        <AppLayout title="Isolated Demo Workspaces">
            {/* Create new demo */}
            <div className="mb-5 rounded-2xl p-5 shadow-sm" style={card}>
                <form onSubmit={createDemo} className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Provision New Isolated Demo</h2>
                        <p className="mt-0.5 text-xs" style={{ color: '#8c5537' }}>
                            Creates an independent sandbox tenant (demo_1, demo_2…) with isolated data.
                        </p>
                    </div>
                    <button type="submit" disabled={processing} className="rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        + Create Next Isolated Demo
                    </button>
                </form>

                {/* Default modules for new demos */}
                <div className="mt-4 flex flex-wrap gap-2">
                    {moduleKeys.map((mod) => {
                        const checked = data.enabled_modules.includes(mod);
                        return (
                            <label key={mod} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs"
                                style={{ border: `1px solid ${checked ? '#FFB599' : 'rgba(255,181,153,0.2)'}`, background: checked ? 'rgba(255,181,153,0.12)' : '#FFF8F5', color: checked ? '#7a260f' : '#8c5537' }}>
                                <input type="checkbox" checked={checked} className="accent-orange-400"
                                    onChange={() => setData('enabled_modules', checked ? data.enabled_modules.filter((m) => m !== mod) : [...data.enabled_modules, mod])} />
                                <span>{mod}</span>
                            </label>
                        );
                    })}
                </div>
            </div>

            {/* Demo cards */}
            <div className="grid gap-4 md:grid-cols-2">
                {demos.map((d: any) => (
                    <div key={d.id} className="rounded-2xl p-5 shadow-sm" style={card}>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-bold" style={{ color: '#111111' }}>{d.demo_code} — {d.name}</div>
                                <div className="text-xs" style={{ color: '#8c5537' }}>Login: <span className="font-mono">{d.login_email}</span></div>
                            </div>
                            <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: '#eff6ff', color: '#1e3a5f', border: '1px solid #bfdbfe' }}>Isolated</span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {moduleKeys.map((mod) => {
                                const enabled = (d.enabled_modules ?? []).includes(mod);
                                return (
                                    <button key={mod} type="button" onClick={() => toggleDemoModule(d, mod)}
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
                ))}
            </div>
        </AppLayout>
    );
}
