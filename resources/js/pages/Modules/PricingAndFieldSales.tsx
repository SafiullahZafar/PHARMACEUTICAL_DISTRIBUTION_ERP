import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function PricingAndFieldSales({ priceRules, products }: any) {
    const { data, setData, post, processing, reset } = useForm({
        name: '',
        rule_type: 'wholesale_tier',
        product_id: products[0]?.id ?? '',
        min_qty: 10,
        unit_price: 115,
        discount_percent: 0,
        bonus_qty: 0,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/pricing-field/rules', { onSuccess: () => reset('name') });
    };

    return (
        <AppLayout title="Wholesale Pricing, Bonus Schemes & Field Visits">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">New Price / Bonus Rule</h2>
                    <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Scheme Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <select value={data.rule_type} onChange={(e) => setData('rule_type', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        <option value="wholesale_tier">Wholesale Tier</option>
                        <option value="contract">Customer Contract</option>
                        <option value="volume_slab">Volume Slab</option>
                        <option value="bonus">Bonus Units (e.g. 10+1)</option>
                    </select>
                    <select value={data.product_id} onChange={(e) => setData('product_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {products.map((p: any) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
                    </select>
                    <div className="grid grid-cols-3 gap-2">
                        <input type="number" value={data.min_qty} onChange={(e) => setData('min_qty', Number(e.target.value))} placeholder="Min Qty" className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                        <input type="number" value={data.unit_price} onChange={(e) => setData('unit_price', Number(e.target.value))} placeholder="Price" className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                        <input type="number" value={data.bonus_qty} onChange={(e) => setData('bonus_qty', Number(e.target.value))} placeholder="Bonus" className="rounded-xl border border-slate-300 px-2 py-2 text-xs" />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Save Pricing Rule
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Active Pricing Schemes</h2>
                    <div className="space-y-2">
                        {priceRules.map((r: any) => (
                            <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm">
                                <div>
                                    <div className="font-bold">{r.name}</div>
                                    <div className="text-xs capitalize text-slate-500">{r.rule_type.replaceAll('_', ' ')} · Min Qty: {r.min_qty}</div>
                                </div>
                                <div className="text-xs font-semibold text-teal-700">
                                    Price: {r.unit_price ?? 'Base'} · Bonus: {r.bonus_qty}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

