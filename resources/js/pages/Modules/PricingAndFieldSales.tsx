import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const inpSm = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 8, padding: '6px 10px', fontSize: 12, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

export default function PricingAndFieldSales({ priceRules, products }: any) {
    const { data, setData, post, processing, reset } = useForm({ name: '', rule_type: 'wholesale_tier', product_id: products[0]?.id ?? '', min_qty: 10, unit_price: 115, discount_percent: 0, bonus_qty: 0 });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/pricing-field/rules', { onSuccess: () => reset('name') });
    };

    return (
        <AppLayout title="Wholesale Pricing, Bonus Schemes & Field Visits">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>New Price / Bonus Rule</h2>
                    <div><label style={lbl}>Scheme Name</label><input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Scheme Name" style={inp} required /></div>
                    <div>
                        <label style={lbl}>Rule Type</label>
                        <select value={data.rule_type} onChange={(e) => setData('rule_type', e.target.value)} style={inp}>
                            <option value="wholesale_tier">Wholesale Tier</option>
                            <option value="contract">Customer Contract</option>
                            <option value="volume_slab">Volume Slab</option>
                            <option value="bonus">Bonus Units (10+1)</option>
                        </select>
                    </div>
                    <div>
                        <label style={lbl}>Product</label>
                        <select value={data.product_id} onChange={(e) => setData('product_id', e.target.value)} style={inp}>
                            {products.map((p: any) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <div><label style={{ ...lbl, fontSize: 10 }}>Min Qty</label><input type="number" value={data.min_qty} onChange={(e) => setData('min_qty', Number(e.target.value))} style={inpSm} /></div>
                        <div><label style={{ ...lbl, fontSize: 10 }}>Price</label><input type="number" value={data.unit_price} onChange={(e) => setData('unit_price', Number(e.target.value))} style={inpSm} /></div>
                        <div><label style={{ ...lbl, fontSize: 10 }}>Bonus</label><input type="number" value={data.bonus_qty} onChange={(e) => setData('bonus_qty', Number(e.target.value))} style={inpSm} /></div>
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Save Pricing Rule
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Active Pricing Schemes</h2>
                    <div className="space-y-2">
                        {priceRules.map((r: any) => (
                            <div key={r.id} className="flex items-center justify-between rounded-xl p-3" style={{ background: '#FFF8F5', border: '1px solid rgba(255,181,153,0.2)' }}>
                                <div>
                                    <div className="font-bold" style={{ color: '#111111' }}>{r.name}</div>
                                    <div className="text-xs capitalize" style={{ color: '#8c5537' }}>{r.rule_type.replaceAll('_', ' ')} · Min Qty: {r.min_qty}</div>
                                </div>
                                <div className="text-right text-xs font-semibold" style={{ color: '#c44420' }}>
                                    <div>Price: {r.unit_price ?? 'Base'}</div>
                                    <div>Bonus: {r.bonus_qty}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
