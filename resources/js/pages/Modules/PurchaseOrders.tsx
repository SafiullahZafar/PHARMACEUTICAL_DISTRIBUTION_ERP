import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function PurchaseOrders({ orders, suppliers, products }: any) {
    const { data, setData, post, processing } = useForm({ supplier_id: suppliers[0]?.id ?? '', order_date: '2026-12-27', lines: [{ product_id: products[0]?.id ?? '', qty_ordered: 100, unit_cost: 80 }] });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/purchasing/orders');
    };

    return (
        <AppLayout title="Purchase Orders (3-Way Match)">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Create Purchase Order</h2>
                    <div>
                        <label style={lbl}>Supplier</label>
                        <select value={data.supplier_id} onChange={(e) => setData('supplier_id', e.target.value)} style={inp}>
                            {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div><label style={lbl}>Order Date</label><input type="date" value={data.order_date} onChange={(e) => setData('order_date', e.target.value)} style={inp} /></div>
                    <div>
                        <label style={lbl}>Product</label>
                        <select value={data.lines[0].product_id} onChange={(e) => setData('lines', [{ ...data.lines[0], product_id: e.target.value }])} style={inp}>
                            {products.map((p: any) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div><label style={lbl}>Qty</label><input type="number" value={data.lines[0].qty_ordered} onChange={(e) => setData('lines', [{ ...data.lines[0], qty_ordered: Number(e.target.value) }])} style={inp} /></div>
                        <div><label style={lbl}>Unit Cost</label><input type="number" value={data.lines[0].unit_cost} onChange={(e) => setData('lines', [{ ...data.lines[0], unit_cost: Number(e.target.value) }])} style={inp} /></div>
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Create & Approve PO
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Purchase Orders</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>PO #</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Supplier</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.data.map((o: any) => (
                                <tr key={o.id} style={rowB}>
                                    <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{o.po_number}</td>
                                    <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{o.supplier?.name}</td>
                                    <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={o.total_amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
