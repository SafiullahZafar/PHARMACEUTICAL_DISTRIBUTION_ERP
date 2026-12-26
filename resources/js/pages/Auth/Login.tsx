import { useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';

interface DemoAccount {
    role: string;
    email: string;
    password: string;
}

export default function Login({ demoAccounts }: { demoAccounts: DemoAccount[] }) {
    const { data, setData, post, processing, errors } = useForm({
        email: 'owner@pixora.test',
        password: 'password',
        remember: true,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const fillDemo = (acc: DemoAccount) => {
        setData({ email: acc.email, password: acc.password, remember: true });
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
            <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-2">
                <div className="flex flex-col justify-between bg-slate-950 p-8 text-white">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-base font-bold">
                                PX
                            </span>
                            <div>
                                <div className="text-lg font-semibold tracking-tight">Pixora Pharma</div>
                                <div className="text-xs text-slate-400">Pharmaceutical Distribution ERP</div>
                            </div>
                        </div>

                        <p className="mt-6 text-sm leading-relaxed text-slate-300">
                            End-to-end batch traceability, FEFO stock allocation, rider COD custody, double-entry accounting, and instant lot recall.
                        </p>
                    </div>

                    <div className="mt-8">
                        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Quick-Fill Demo Roles (Password: password)
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                            {demoAccounts.map((acc) => (
                                <button
                                    key={acc.email}
                                    type="button"
                                    onClick={() => fillDemo(acc)}
                                    className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-left text-xs text-slate-300 transition hover:border-teal-600 hover:text-white"
                                >
                                    {acc.role}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-8">
                    <div className="mb-6 flex items-center gap-2 text-slate-900">
                        <ShieldCheck className="h-5 w-5 text-teal-600" />
                        <h1 className="text-xl font-semibold">Sign in to your workspace</h1>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                required
                            />
                            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
                        >
                            {processing ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

