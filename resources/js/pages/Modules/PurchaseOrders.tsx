import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function PurchaseOrders({ orders, suppliers, products }: any) {
    const { data, setData, post, processing } = useForm({
        supplier_id: suppliers[0]?.id ?? '',
        order_date: '2026-12-27',
        lines: [{ product_id: products[0]?.id ?? '', qty_ordered: 100, unit_cost: 80 }],
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/purchasing/orders');
    };

    return (
        <AppLayout title="Purchase Orders (3-Way Match)">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Create Approved Purchase Order</h2>
                    <select value={data.supplier_id} onChange={(e) => setData('supplier_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {suppliers.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <input type="date" value={data.order_date} onChange={(e) => setData('order_date', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    <select value={data.lines[0].product_id} onChange={(e) => setData('lines', [{ ...data.lines[0], product_id: e.target.value }])} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {products.map((p: any) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={data.lines[0].qty_ordered} onChange={(e) => setData('lines', [{ ...data.lines[0], qty_ordered: Number(e.target.value) }])} placeholder="Qty" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                        <input type="number" value={data.lines[0].unit_cost} onChange={(e) => setData('lines', [{ ...data.lines[0], unit_cost: Number(e.target.value) }])} placeholder="Unit Cost" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Create & Approve PO
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Purchase Orders</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr><th className="py-2">PO #</th><th className="py-2">Supplier</th><th className="py-2">Status</th><th className="py-2 text-right">Total</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.data.map((o: any) => (
                                <tr key={o.id}>
                                    <td className="py-2.5 font-semibold">{o.po_number}</td>
                                    <td className="py-2.5">{o.supplier?.name}</td>
                                    <td className="py-2.5"><StatusBadge status={o.status} /></td>
                                    <td className="py-2.5 text-right"><Money amount={o.total_amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

