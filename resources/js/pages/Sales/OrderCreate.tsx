import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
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

const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600, color: '#3d261a', textTransform: 'uppercase' as const, letterSpacing: '0.05em' };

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
            <form
                onSubmit={submit}
                className="mx-auto max-w-3xl space-y-5 rounded-2xl p-6 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <h2 className="text-base font-bold" style={{ color: '#111111' }}>New Sales Order</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label style={labelStyle}>Customer</label>
                        <select
                            value={data.customer_id}
                            onChange={(e) => setData('customer_id', e.target.value)}
                            style={inputStyle}
                        >
                            {customers.map((c: any) => (
                                <option key={c.id} value={c.id}>{c.name} (Limit: {c.credit_limit})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={labelStyle}>Order Date</label>
                        <input
                            type="date"
                            value={data.order_date}
                            onChange={(e) => setData('order_date', e.target.value)}
                            style={inputStyle}
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    {data.lines.map((line, idx) => (
                        <div
                            key={idx}
                            className="grid gap-3 rounded-xl p-3 sm:grid-cols-3"
                            style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.3)' }}
                        >
                            <select
                                value={line.product_id}
                                onChange={(e) => {
                                    const next = [...data.lines];
                                    const prod = products.find((p: any) => p.id === Number(e.target.value));
                                    next[idx].product_id = e.target.value;
                                    if (prod) next[idx].unit_price = prod.default_sale_price;
                                    setData('lines', next);
                                }}
                                style={{ ...inputStyle, background: 'white' }}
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
                                style={{ ...inputStyle, background: 'white' }}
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
                                style={{ ...inputStyle, background: 'white' }}
                                placeholder="Unit Price"
                            />
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={() => setData('lines', [...data.lines, { product_id: products[0]?.id ?? '', qty_ordered: 1, unit_price: products[0]?.default_sale_price ?? 0 }])}
                        className="rounded-xl px-3 py-2 text-xs font-medium transition"
                        style={{ border: '1px solid rgba(255,181,153,0.4)', color: '#7a260f', background: '#fff5f0' }}
                    >
                        + Add Line
                    </button>
                </div>

                <div
                    className="flex items-center justify-between pt-4"
                    style={{ borderTop: '1px solid rgba(255,181,153,0.2)' }}
                >
                    <div className="text-sm font-semibold" style={{ color: '#3d261a' }}>
                        Order Total:{' '}
                        <span className="text-lg" style={{ color: '#c44420' }}>
                            <Money amount={total} />
                        </span>
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Confirm & Reserve FEFO Stock
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
