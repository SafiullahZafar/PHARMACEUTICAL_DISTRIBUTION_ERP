import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Recalls({ recalls, lots }: any) {
    const { data, setData, post, processing } = useForm({
        lot_id: lots[0]?.id ?? '',
        reason: 'Manufacturer quality recall',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/recalls');
    };

    return (
        <AppLayout title="Lot Recalls & Trace Reconciliation">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-rose-200 bg-white p-5">
                    <h2 className="text-sm font-semibold text-rose-800">Initiate Immediate Lot Recall</h2>
                    <select value={data.lot_id} onChange={(e) => setData('lot_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required>
                        <option value="">Select lot...</option>
                        {lots.map((l: any) => (
                            <option key={l.id} value={l.id}>{l.product?.name} — {l.batch_number}</option>
                        ))}
                    </select>
                    <input value={data.reason} onChange={(e) => setData('reason', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <button type="submit" disabled={processing || !data.lot_id} className="w-full rounded-lg bg-rose-600 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50">
                        Block Lot & Trace Impact
                    </button>
                </form>

                <div className="space-y-4 lg:col-span-2">
                    {recalls.data.map((r: any) => (
                        <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold">{r.recall_number} — {r.lot?.product?.name} ({r.lot?.batch_number})</div>
                                    <div className="text-xs text-slate-500">{r.reason}</div>
                                </div>
                                <StatusBadge status={r.status} />
                            </div>
                            <div className="mt-3 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-center text-xs">
                                <div><div className="text-slate-500">Company Held</div><div className="text-base font-bold">{Number(r.company_held_qty)}</div></div>
                                <div><div className="text-slate-500">At Buyers (Net)</div><div className="text-base font-bold text-rose-700">{Number(r.buyer_outstanding_qty)}</div></div>
                                <div><div className="text-slate-500">Total Reconciled</div><div className="text-base font-bold text-teal-700">{Number(r.company_held_qty) + Number(r.buyer_outstanding_qty)}</div></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

