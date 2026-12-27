import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function Assets({ assets }: any) {
    const { data, setData, post, processing, reset } = useForm({ asset_tag: '', name: '', category: 'Cold Chain', acquired_at: '2026-12-27', acquisition_cost: 150000, useful_life_months: 60 });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/assets', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Fixed Assets & Depreciation">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Register Fixed Asset</h2>
                    <div><label style={lbl}>Asset Tag</label><input value={data.asset_tag} onChange={(e) => setData('asset_tag', e.target.value)} placeholder="AST-001" style={inp} required /></div>
                    <div><label style={lbl}>Asset Name</label><input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Asset Name" style={inp} required /></div>
                    <div><label style={lbl}>Category</label><input value={data.category} onChange={(e) => setData('category', e.target.value)} placeholder="Category" style={inp} required /></div>
                    <div><label style={lbl}>Acquired Date</label><input type="date" value={data.acquired_at} onChange={(e) => setData('acquired_at', e.target.value)} style={inp} /></div>
                    <div className="grid grid-cols-2 gap-2">
                        <div><label style={lbl}>Cost</label><input type="number" value={data.acquisition_cost} onChange={(e) => setData('acquisition_cost', Number(e.target.value))} style={{ ...inp, width: '100%' }} /></div>
                        <div><label style={lbl}>Life (months)</label><input type="number" value={data.useful_life_months} onChange={(e) => setData('useful_life_months', Number(e.target.value))} style={{ ...inp, width: '100%' }} /></div>
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Add Asset
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Asset Register</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Tag</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Name</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Category</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Cost</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map((a: any) => (
                                <tr key={a.id} style={rowB}>
                                    <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#c44420' }}>{a.asset_tag}</td>
                                    <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{a.name}</td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{a.category}</td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={a.acquisition_cost} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
