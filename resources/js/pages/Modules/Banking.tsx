import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function Banking({ accounts }: any) {
    const { data, setData, post, processing, reset } = useForm({
        bank_name: '',
        account_title: '',
        account_number: '',
        current_balance: 0,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/banking/accounts', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Banking & Reconciliation">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Add Bank Account</h2>
                    <input value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} placeholder="Bank Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.account_title} onChange={(e) => setData('account_title', e.target.value)} placeholder="Account Title" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.account_number} onChange={(e) => setData('account_number', e.target.value)} placeholder="Account / IBAN" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="number" step="0.01" value={data.current_balance} onChange={(e) => setData('current_balance', Number(e.target.value))} placeholder="Opening Balance" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Save Bank Account
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Company Bank Accounts</h2>
                    <div className="space-y-2">
                        {accounts.map((a: any) => (
                            <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
                                <div>
                                    <div className="font-bold">{a.bank_name} — {a.account_title}</div>
                                    <div className="font-mono text-xs text-slate-500">{a.account_number}</div>
                                </div>
                                <Money amount={a.current_balance} className="text-base font-bold text-teal-700" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

