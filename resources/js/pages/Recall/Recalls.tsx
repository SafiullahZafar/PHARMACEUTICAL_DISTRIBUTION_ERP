import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const inputStyle = {
    border: '1px solid rgba(255,181,153,0.5)',
    background: '#fff5f0',
    color: '#111111',
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    width: '100%',
    outline: 'none',
};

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
                {/* Initiate form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid #fecaca' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#7f1d1d' }}>Initiate Immediate Lot Recall</h2>
                    <select value={data.lot_id} onChange={(e) => setData('lot_id', e.target.value)} style={inputStyle} required>
                        <option value="">Select lot…</option>
                        {lots.map((l: any) => (
                            <option key={l.id} value={l.id}>{l.product?.name} — {l.batch_number}</option>
                        ))}
                    </select>
                    <input
                        value={data.reason}
                        onChange={(e) => setData('reason', e.target.value)}
                        style={inputStyle}
                        required
                    />
                    <button
                        type="submit"
                        disabled={processing || !data.lot_id}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold text-white transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' }}
                    >
                        Block Lot & Trace Impact
                    </button>
                </form>

                {/* Recall cards */}
                <div className="space-y-4 lg:col-span-2">
                    {recalls.data.map((r: any) => (
                        <div
                            key={r.id}
                            className="rounded-2xl p-5 shadow-sm"
                            style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-bold" style={{ color: '#111111' }}>
                                        {r.recall_number} — {r.lot?.product?.name} ({r.lot?.batch_number})
                                    </div>
                                    <div className="text-xs" style={{ color: '#8c5537' }}>{r.reason}</div>
                                </div>
                                <StatusBadge status={r.status} />
                            </div>
                            <div
                                className="mt-3 grid grid-cols-3 gap-3 rounded-xl p-3 text-center text-xs"
                                style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.2)' }}
                            >
                                <div>
                                    <div style={{ color: '#8c5537' }}>Company Held</div>
                                    <div className="text-base font-bold" style={{ color: '#111111' }}>{Number(r.company_held_qty)}</div>
                                </div>
                                <div>
                                    <div style={{ color: '#8c5537' }}>At Buyers (Net)</div>
                                    <div className="text-base font-bold" style={{ color: '#dc2626' }}>{Number(r.buyer_outstanding_qty)}</div>
                                </div>
                                <div>
                                    <div style={{ color: '#8c5537' }}>Total Reconciled</div>
                                    <div className="text-base font-bold" style={{ color: '#c44420' }}>
                                        {Number(r.company_held_qty) + Number(r.buyer_outstanding_qty)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
