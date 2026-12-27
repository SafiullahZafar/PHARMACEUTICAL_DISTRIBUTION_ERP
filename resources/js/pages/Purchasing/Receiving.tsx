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
    padding: '7px 11px',
    fontSize: 14,
    width: '100%',
    outline: 'none',
};
const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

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
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Record New Goods Receipt (Quarantine)</h2>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label style={labelStyle}>Supplier</label>
                            <select
                                value={data.supplier_id}
                                onChange={(e) => setData('supplier_id', e.target.value)}
                                style={inputStyle}
                            >
                                {suppliers.map((s: any) => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Received Date</label>
                            <input
                                type="date"
                                value={data.received_date}
                                onChange={(e) => setData('received_date', e.target.value)}
                                style={inputStyle}
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        {data.lines.map((line, idx) => (
                            <div
                                key={idx}
                                className="space-y-2 rounded-xl p-3"
                                style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.3)' }}
                            >
                                <select
                                    value={line.product_id}
                                    onChange={(e) => {
                                        const next = [...data.lines];
                                        next[idx].product_id = e.target.value;
                                        setData('lines', next);
                                    }}
                                    style={{ ...inputStyle, background: 'white' }}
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
                                        style={{ ...inputStyle, background: 'white' }}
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
                                        style={{ ...inputStyle, background: 'white' }}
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
                                        style={{ ...inputStyle, background: 'white' }}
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
                                        style={{ ...inputStyle, background: 'white' }}
                                        required
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={addLine}
                            className="rounded-xl px-3 py-2 text-xs font-medium transition"
                            style={{ border: '1px solid rgba(255,181,153,0.4)', color: '#7a260f', background: '#fff5f0' }}
                        >
                            + Add Batch Line
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                        >
                            Receive into Quarantine
                        </button>
                    </div>
                </form>

                {/* GRN list */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-3"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Recent Goods Receipts</h2>
                    <div className="space-y-3">
                        {receipts.data.map((grn: any) => (
                            <div
                                key={grn.id}
                                className="rounded-xl p-3"
                                style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="font-semibold" style={{ color: '#111111' }}>{grn.grn_number}</span>
                                        <span className="ml-2 text-xs" style={{ color: '#8c5537' }}>{grn.supplier?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Money amount={grn.total_cost} className="text-sm font-semibold" />
                                        <StatusBadge status={grn.status} />
                                    </div>
                                </div>
                                <div className="mt-2 space-y-1 text-xs" style={{ color: '#3d261a' }}>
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
