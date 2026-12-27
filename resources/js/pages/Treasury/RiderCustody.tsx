import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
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
const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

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
            {/* Till balance cards */}
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                {tills.map((till: any) => (
                    <div
                        key={till.id}
                        className="rounded-2xl p-4 shadow-sm"
                        style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)', borderTop: '4px solid #FFB599' }}
                    >
                        <div className="text-xs" style={{ color: '#8c5537' }}>{till.name} ({till.code})</div>
                        <div className="mt-1 text-xl font-bold" style={{ color: '#c44420' }}>
                            <Money amount={till.current_balance} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Verify Rider Cash Handover</h2>

                    <div>
                        <label style={labelStyle}>Rider</label>
                        <select value={data.rider_id} onChange={(e) => setData('rider_id', e.target.value)} style={inputStyle}>
                            {riders.map((r: any) => (
                                <option key={r.id} value={r.id}>
                                    {r.name} (Custody: PKR {Number(r.custody_amount).toFixed(2)})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Till</label>
                        <select value={data.till_id} onChange={(e) => setData('till_id', e.target.value)} style={inputStyle}>
                            {tills.map((t: any) => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Actual Cash Received</label>
                        <input
                            type="number"
                            step="0.01"
                            value={data.actual_amount}
                            onChange={(e) => setData('actual_amount', e.target.value)}
                            placeholder="Actual Cash Received"
                            style={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Notes (optional)</label>
                        <input
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Notes"
                            style={inputStyle}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Verify & Deposit to Till
                    </button>
                </form>

                {/* Handover log */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Handover & Discrepancy Log</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Handover #</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Rider</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Expected</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Actual</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Shortage</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {handovers.data.map((h: any) => (
                                <tr key={h.id} style={rowBorder}>
                                    <td className="py-3 font-medium" style={{ color: '#111111' }}>{h.handover_number}</td>
                                    <td className="py-3" style={{ color: '#3d261a' }}>{h.rider?.name}</td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={h.expected_amount} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={h.actual_amount} /></td>
                                    <td className="py-3 text-right font-semibold" style={{ color: '#dc2626' }}><Money amount={h.discrepancy_amount} /></td>
                                    <td className="py-3"><StatusBadge status={h.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
