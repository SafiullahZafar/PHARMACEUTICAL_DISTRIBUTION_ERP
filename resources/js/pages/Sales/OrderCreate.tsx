import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function OrderCreate({ customers, products }: any) {
    const { data, setData, post, processing } = useForm({
        customer_id: customers[0]?.id ?? '',
        order_date: '2026-12-26',
        allow_backorder: false,
        lines: [{ product_id: products[0]?.id ?? '', qty_ordered: 110, unit_price: products[0]?.default_sale_price ?? 120 }],
    });

    const total = data.lines.reduce((sum, l) => sum + Number(l.qty_ordered) * Number(l.unit_price), 0);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/sales/orders');
    };

    return (
        <AppLayout title="New Sales Order (FEFO Allocation)">
            <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Customer</label>
                        <select
                            value={data.customer_id}
                            onChange={(e) => setData('customer_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            {customers.map((c: any) => (
                                <option key={c.id} value={c.id}>{c.name} (Limit: {c.credit_limit})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Order Date</label>
                        <input
                            type="date"
                            value={data.order_date}
                            onChange={(e) => setData('order_date', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    {data.lines.map((line, idx) => (
                        <div key={idx} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3">
                            <select
                                value={line.product_id}
                                onChange={(e) => {
                                    const next = [...data.lines];
                                    const prod = products.find((p: any) => p.id === Number(e.target.value));
                                    next[idx].product_id = e.target.value;
                                    if (prod) next[idx].unit_price = prod.default_sale_price;
                                    setData('lines', next);
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                            >
                                {products.map((p: any) => (
                                    <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
                                ))}
                            </select>
                            <input
                                type="number"
                                step="0.01"
                                value={line.qty_ordered}
                                onChange={(e) => {
                                    const next = [...data.lines];
                                    next[idx].qty_ordered = Number(e.target.value);
                                    setData('lines', next);
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                                placeholder="Qty"
                            />
                            <input
                                type="number"
                                step="0.01"
                                value={line.unit_price}
                                onChange={(e) => {
                                    const next = [...data.lines];
                                    next[idx].unit_price = Number(e.target.value);
                                    setData('lines', next);
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                                placeholder="Unit Price"
                            />
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                    <div className="text-sm font-semibold">
                        Order Total: <Money amount={total} className="text-lg text-teal-700" />
                    </div>
                    <button type="submit" disabled={processing} className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Confirm & Reserve FEFO Stock
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}

