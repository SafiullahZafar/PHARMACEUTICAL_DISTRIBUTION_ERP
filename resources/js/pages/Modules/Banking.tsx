import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

export default function Banking({ accounts }: any) {
    const { data, setData, post, processing, reset } = useForm({ bank_name: '', account_title: '', account_number: '', current_balance: 0 });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/banking/accounts', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Banking & Reconciliation">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Add Bank Account</h2>
                    <div><label style={lbl}>Bank Name</label><input value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} placeholder="e.g. HBL, MCB" style={inp} required /></div>
                    <div><label style={lbl}>Account Title</label><input value={data.account_title} onChange={(e) => setData('account_title', e.target.value)} placeholder="Account Title" style={inp} required /></div>
                    <div><label style={lbl}>Account / IBAN</label><input value={data.account_number} onChange={(e) => setData('account_number', e.target.value)} placeholder="Account Number" style={inp} required /></div>
                    <div><label style={lbl}>Opening Balance</label><input type="number" step="0.01" value={data.current_balance} onChange={(e) => setData('current_balance', Number(e.target.value))} style={inp} required /></div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Save Bank Account
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Company Bank Accounts</h2>
                    <div className="space-y-2">
                        {accounts.map((a: any) => (
                            <div key={a.id} className="flex items-center justify-between rounded-xl p-3" style={{ background: '#FFF8F5', border: '1px solid rgba(255,181,153,0.2)' }}>
                                <div>
                                    <div className="font-bold" style={{ color: '#111111' }}>{a.bank_name} — {a.account_title}</div>
                                    <div className="font-mono text-xs" style={{ color: '#8c5537' }}>{a.account_number}</div>
                                </div>
                                <Money amount={a.current_balance} className="text-base font-bold" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
