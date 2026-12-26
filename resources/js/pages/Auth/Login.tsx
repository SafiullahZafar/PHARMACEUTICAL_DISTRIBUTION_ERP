import { useForm } from '@inertiajs/react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { FormEvent } from 'react';
import { RxPulseLogo } from '@/components/RxPulseLogo';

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
                    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
                        {/* Subtle ambient glow */}
                        <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-teal-600/20 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-sky-600/15 blur-3xl" />

                        <div className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800/80 bg-white shadow-2xl md:grid-cols-12">
                            <div className="flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-8 text-white md:col-span-6">
                                <div>
                                        <RxPulseLogo size="lg" subtitle="Pharmaceutical Distribution ERP" dark />

                                        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
                                            <Sparkles className="h-3.5 w-3.5" />
                                            <span>Demo Workspace: Pixora Pharma (PKR)</span>
                                        </div>

                                            <p className="mt-4 text-sm leading-relaxed text-slate-300">
                                                Track every batch from receiving dock to pharmacy shelf. Authoritative FEFO stock allocation, rider COD custody, double-entry accounting, and instant lot recall.
                                            </p>
                                    </div>

                                    <div className="mt-8">
                                            <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                Quick-Fill Demo Roles · Password: <span className="text-slate-200">password</span>
                                            </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {demoAccounts.map((acc) => {
                                                        const selected = data.email === acc.email;
                                                        return (
                                                            <button
                                                                key={acc.email}
                                                                type="button"
                                                                onClick={() => fillDemo(acc)}
                                                                className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${selected
                                                                        ? 'border-teal-500 bg-teal-500/15 text-teal-200 shadow-xs'
                                                                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white'
                                                                    }`}
                                                            >
                                                                {acc.role}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>

                                                <div className="flex flex-col justify-center bg-white p-8 md:col-span-6 md:p-10">
                                                    <div className="mb-6">
                                                        <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                                                            <ShieldCheck className="h-4 w-4" />
                                                            <span>Secure Workspace Sign-In</span>
                                                        </div>
                                                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back to RxPulse</h1>
                                                        <p className="mt-1 text-sm text-slate-500">Sign in to access your company and branch workspace.</p>
                                                    </div>

                                                    <form onSubmit={submit} className="space-y-4">
                                                        <div>
                                                                <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                                                                    Email address
                                                                </label>
                                                                <input
                                                                    id="email"
                                                                    type="email"
                                                                    value={data.email}
                                                                    onChange={(e) => setData('email', e.target.value)}
                                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm transition focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                                                    required
                                                                />
                                                                {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
                                                        </div>

                                                        <div>
                                                                <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                                                                    Password
                                                                </label>
                                                                <input
                                                                    id="password"
                                                                    type="password"
                                                                    value={data.password}
                                                                    onChange={(e) => setData('password', e.target.value)}
                                                                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm transition focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                                                    required
                                                                />
                                                        </div>

                                                        <button
                                                            type="submit"
                                                            disabled={processing}
                                                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-teal-700 hover:to-teal-800 disabled:opacity-50"
                                                        >
                                                            <span>{processing ? 'Signing in...' : 'Sign in to RxPulse'}</span>
                                                            <ArrowRight className="h-4 w-4" />
                                                        </button>
                                                    </form>
                                                </div>
                                            </div>
                                        </div>
                                        );
}
