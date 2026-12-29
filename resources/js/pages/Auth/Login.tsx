import { useForm } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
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

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const fillDemo = (acc: DemoAccount) => {
        setData({ email: acc.email, password: acc.password, remember: true });
    };

    return (
        <div
            className="relative flex min-h-screen items-center justify-center overflow-hidden p-4"
            style={{ background: '#FFEBE1' }}
        >
            {/* Ambient glows */}
            <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: 'rgba(255,181,153,0.3)' }} />
            <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full blur-3xl" style={{ background: 'rgba(255,116,71,0.15)' }} />

            <div
                className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl shadow-2xl md:grid-cols-12"
                style={{ border: '1px solid rgba(255,181,153,0.4)', background: 'white' }}
            >
                {/* Left brand panel */}
                <div
                    className="flex flex-col justify-between p-8 text-white md:col-span-6"
                    style={{ background: 'linear-gradient(145deg, #2a1a10 0%, #3d261a 60%, #553422 100%)' }}
                >
                    <div>
                        <RxPulseLogo size="lg" subtitle="Pharmaceutical Distribution ERP" dark />

                        <div
                            className="mt-6 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                            style={{ border: '1px solid rgba(255,181,153,0.3)', background: 'rgba(255,181,153,0.1)', color: '#FFB599' }}
                        >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Demo Workspace: Pixora Pharma (PKR)</span>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed" style={{ color: 'rgba(255,235,225,0.75)' }}>
                            Track every batch from receiving dock to pharmacy shelf. Authoritative FEFO stock allocation, rider COD custody, double-entry accounting, and instant lot recall.
                        </p>
                    </div>

                    <div className="mt-8">
                        <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,181,153,0.5)' }}>
                            Quick-Fill Demo Roles · Password: <span style={{ color: '#FFEBE1' }}>password</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {demoAccounts.map((acc) => {
                                const selected = data.email === acc.email;
                                return (
                                    <button
                                        key={acc.email}
                                        type="button"
                                        onClick={() => fillDemo(acc)}
                                        className="rounded-xl px-3 py-2 text-left text-xs font-medium transition"
                                        style={
                                            selected
                                                ? { border: '1px solid #FFB599', background: 'rgba(255,181,153,0.15)', color: '#FFB599' }
                                                : { border: '1px solid rgba(255,181,153,0.15)', background: 'rgba(255,235,225,0.04)', color: 'rgba(255,235,225,0.65)' }
                                        }
                                    >
                                        {acc.role}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right sign-in panel */}
                <div className="flex flex-col justify-center bg-white p-8 md:col-span-6 md:p-10">
                    <div className="mb-6">
                        <div
                            className="mb-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
                            style={{ background: '#fff5f0', color: '#7a260f' }}
                        >
                            <ShieldCheck className="h-4 w-4" />
                            <span>Secure Workspace Sign-In</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#111111' }}>
                            Welcome back to RxPulse
                        </h1>
                        <p className="mt-1 text-sm" style={{ color: '#8c5537' }}>
                            Sign in to access your company and branch workspace.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: '#3d261a' }}>
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full rounded-xl px-3.5 py-2.5 text-sm transition"
                                style={{
                                    border: '1px solid rgba(255,181,153,0.5)',
                                    background: '#fff5f0',
                                    color: '#111111',
                                    outline: 'none',
                                }}
                                required
                            />
                            {errors.email && <p className="mt-1.5 text-xs font-medium" style={{ color: '#dc2626' }}>{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: '#3d261a' }}>
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-xl px-3.5 py-2.5 pr-11 text-sm transition"
                                    style={{
                                        border: '1px solid rgba(255,181,153,0.5)',
                                        background: '#fff5f0',
                                        color: '#111111',
                                        outline: 'none',
                                    }}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 transition"
                                    style={{ color: '#FFB599' }}
                                    tabIndex={-1}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword
                                        ? <EyeOff className="h-4 w-4" />
                                        : <Eye className="h-4 w-4" />
                                    }
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                        >
                            <span>{processing ? 'Signing in…' : 'Sign in to RxPulse'}</span>
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
