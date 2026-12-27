import { router, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function Demos({ demos, allModules }: any) {
    const moduleKeys = Object.keys(allModules);
    const { data, setData, post, processing } = useForm({
        enabled_modules: moduleKeys,
    });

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
        <AppLayout title="Isolated Demos (demo_1, demo_2, ...)">
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
                <form onSubmit={createDemo} className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-sm font-bold">Provision New Isolated Demo Workspace</h2>
                        <p className="text-xs text-slate-500">
                            Creates an independent sandbox tenant (demo_1, demo_2...) with isolated data so browsers never cross-contaminate.
                        </p>
                    </div>
                    <button type="submit" disabled={processing} className="rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        + Create Next Isolated Demo
                    </button>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                    {moduleKeys.map((mod) => {
                        const checked = data.enabled_modules.includes(mod);
                        return (
                            <label key={mod} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                        setData(
                                            'enabled_modules',
                                            checked ? data.enabled_modules.filter((m) => m !== mod) : [...data.enabled_modules, mod]
                                        )
                                    }
                                />
                                <span>{mod}</span>
                            </label>
                        );
                    })}
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {demos.map((d: any) => (
                    <div key={d.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-bold text-slate-900">{d.demo_code} — {d.name}</div>
                                <div className="text-xs text-slate-500">Login: <span className="font-mono">{d.login_email}</span></div>
                            </div>
                            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">Isolated</span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {moduleKeys.map((mod) => {
                                const enabled = (d.enabled_modules ?? []).includes(mod);
                                return (
                                    <button
                                        key={mod}
                                        type="button"
                                        onClick={() => toggleDemoModule(d, mod)}
                                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                                            enabled ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-slate-200 bg-slate-50 text-slate-400'
                                        }`}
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

