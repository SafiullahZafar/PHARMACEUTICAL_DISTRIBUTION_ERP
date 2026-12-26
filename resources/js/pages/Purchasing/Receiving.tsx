import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Receiving({ receipts, suppliers, products }: any) {
    const { data, setData, post, processing } = useForm({
        supplier_id: suppliers[0]?.id ?? '',
        received_date: '2026-12-26',
        lines: [{ product_id: products[0]?.id ?? '', batch_number: '', expiry_date: '2027-06-30', qty_received: 100, unit_cost: 80 }],
    });

    const addLine = () => {
        setData('lines', [...data.lines, { product_id: products[0]?.id ?? '', batch_number: '', expiry_date: '2027-12-31', qty_received: 50, unit_cost: 90 }]);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/receiving');
    };

    return (
        <AppLayout title="Receiving Dock (GRN)">
            <div className="grid gap-6 lg:grid-cols-5">
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="text-sm font-semibold text-slate-900">Record New Goods Receipt (Quarantine)</h2>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">Supplier</label>
                            <select
                                value={data.supplier_id}
                                onChange={(e) => setData('supplier_id', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                {suppliers.map((s: any) => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">Received Date</label>
                            <input
                                type="date"
                                value={data.received_date}
                                onChange={(e) => setData('received_date', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        {data.lines.map((line, idx) => (
                            <div key={idx} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <select
                                    value={line.product_id}
                                    onChange={(e) => {
                                        const next = [...data.lines];
                                        next[idx].product_id = e.target.value;
                                        setData('lines', next);
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                >
                                    {products.map((p: any) => (
                                        <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>
                                    ))}
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        placeholder="Batch #"
                                        value={line.batch_number}
                                        onChange={(e) => {
                                            const next = [...data.lines];
                                            next[idx].batch_number = e.target.value;
                                            setData('lines', next);
                                        }}
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                        required
                                    />
                                    <input
                                        type="date"
                                        value={line.expiry_date}
                                        onChange={(e) => {
                                            const next = [...data.lines];
                                            next[idx].expiry_date = e.target.value;
                                            setData('lines', next);
                                        }}
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Qty"
                                        value={line.qty_received}
                                        onChange={(e) => {
                                            const next = [...data.lines];
                                            next[idx].qty_received = Number(e.target.value);
                                            setData('lines', next);
                                        }}
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Unit Cost"
                                        value={line.unit_cost}
                                        onChange={(e) => {
                                            const next = [...data.lines];
                                            next[idx].unit_cost = Number(e.target.value);
                                            setData('lines', next);
                                        }}
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                                        required
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <button type="button" onClick={addLine} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-100">
                            + Add Batch Line
                        </button>
                        <button type="submit" disabled={processing} className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                            Receive into Quarantine
                        </button>
                    </div>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900">Recent Goods Receipts</h2>
                    <div className="space-y-3">
                        {receipts.data.map((grn: any) => (
                            <div key={grn.id} className="rounded-lg border border-slate-200 p-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="font-semibold text-slate-900">{grn.grn_number}</span>
                                        <span className="ml-2 text-xs text-slate-500">{grn.supplier?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Money amount={grn.total_cost} className="text-sm font-semibold" />
                                        <StatusBadge status={grn.status} />
                                    </div>
                                </div>
                                <div className="mt-2 space-y-1 text-xs text-slate-600">
                                    {grn.lines?.map((l: any) => (
                                        <div key={l.id} className="flex justify-between">
                                            <span>{l.product?.name} · Batch {l.lot?.batch_number} (Exp: {l.lot?.expiry_date})</span>
                                            <span>{l.qty_received} @ {l.unit_cost}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

