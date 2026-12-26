import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function RiderCustody({ riders, tills, handovers }: any) {
    const { data, setData, post, processing } = useForm({
        rider_id: riders[0]?.id ?? '',
        till_id: tills[0]?.id ?? '',
        handover_date: '2026-12-26',
        actual_amount: '',
        notes: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/treasury/handovers');
    };

    return (
        <AppLayout title="Rider Cash Custody & Cashier Handover">
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                {tills.map((till: any) => (
                    <div key={till.id} className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="text-xs text-slate-500">{till.name} ({till.code})</div>
                        <div className="mt-1 text-xl font-bold text-teal-700"><Money amount={till.current_balance} /></div>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Verify Rider Cash Handover</h2>
                    <select value={data.rider_id} onChange={(e) => setData('rider_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        {riders.map((r: any) => (
                            <option key={r.id} value={r.id}>{r.name} (Custody: PKR {Number(r.custody_amount).toFixed(2)})</option>
                        ))}
                    </select>
                    <select value={data.till_id} onChange={(e) => setData('till_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        {tills.map((t: any) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                    <input type="number" step="0.01" value={data.actual_amount} onChange={(e) => setData('actual_amount', e.target.value)} placeholder="Actual Cash Received" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.notes} onChange={(e) => setData('notes', e.target.value)} placeholder="Notes (optional)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    <button type="submit" disabled={processing} className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                        Verify & Deposit to Till
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold">Handover & Discrepancy Log</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                                <th className="py-2">Handover #</th>
                                <th className="py-2">Rider</th>
                                <th className="py-2 text-right">Expected</th>
                                <th className="py-2 text-right">Actual</th>
                                <th className="py-2 text-right">Shortage</th>
                                <th className="py-2">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {handovers.data.map((h: any) => (
                                <tr key={h.id}>
                                    <td className="py-2.5 font-medium">{h.handover_number}</td>
                                    <td className="py-2.5">{h.rider?.name}</td>
                                    <td className="py-2.5 text-right"><Money amount={h.expected_amount} /></td>
                                    <td className="py-2.5 text-right"><Money amount={h.actual_amount} /></td>
                                    <td className="py-2.5 text-right text-rose-700"><Money amount={h.discrepancy_amount} /></td>
                                    <td className="py-2.5"><StatusBadge status={h.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

