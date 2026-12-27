import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function Transfers({ transfers, warehouses }: any) {
    const { data, setData, post, processing } = useForm({ from_warehouse_id: warehouses[0]?.id ?? '', to_warehouse_id: warehouses[1]?.id ?? '', transfer_date: '2026-12-27' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/transfers');
    };

    return (
        <AppLayout title="Inter-Branch Stock Transfers">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>New Branch Transfer</h2>
                    <div>
                        <label style={lbl}>From Warehouse</label>
                        <select value={data.from_warehouse_id} onChange={(e) => setData('from_warehouse_id', e.target.value)} style={inp}>
                            {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={lbl}>To Warehouse</label>
                        <select value={data.to_warehouse_id} onChange={(e) => setData('to_warehouse_id', e.target.value)} style={inp}>
                            {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                    <div><label style={lbl}>Transfer Date</label><input type="date" value={data.transfer_date} onChange={(e) => setData('transfer_date', e.target.value)} style={inp} /></div>
                    <button type="submit" disabled={processing || warehouses.length < 2} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Create Transfer
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Transfers</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Transfer #</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Date</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transfers.map((t: any) => (
                                <tr key={t.id} style={rowB}>
                                    <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{t.transfer_number}</td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{t.transfer_date}</td>
                                    <td className="py-3"><StatusBadge status={t.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
