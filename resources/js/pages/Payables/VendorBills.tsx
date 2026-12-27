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
    padding: '8px 12px',
    fontSize: 14,
    width: '100%',
    outline: 'none',
};
const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function VendorBills({ bills, unmatchedGrns }: any) {
    const { data, setData, post, processing } = useForm({
        goods_receipt_id: unmatchedGrns[0]?.id ?? '',
        supplier_invoice_no: '',
        bill_date: '2026-12-26',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/payables/bills');
    };

    return (
        <AppLayout title="Vendor Bills & 3-Way Match">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Match Supplier Bill to GRN</h2>

                    <div>
                        <label style={labelStyle}>Unmatched GRN</label>
                        <select
                            value={data.goods_receipt_id}
                            onChange={(e) => setData('goods_receipt_id', e.target.value)}
                            style={inputStyle}
                            required
                        >
                            <option value="">Select GRN…</option>
                            {unmatchedGrns.map((g: any) => (
                                <option key={g.id} value={g.id}>
                                    {g.grn_number} — {g.supplier?.name} (PKR {g.total_cost})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Supplier Invoice #</label>
                        <input
                            value={data.supplier_invoice_no}
                            onChange={(e) => setData('supplier_invoice_no', e.target.value)}
                            style={inputStyle}
                            required
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Bill Date</label>
                        <input
                            type="date"
                            value={data.bill_date}
                            onChange={(e) => setData('bill_date', e.target.value)}
                            style={inputStyle}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing || !data.goods_receipt_id}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Post Matched Vendor Bill
                    </button>
                </form>

                {/* Bills table */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Posted Vendor Bills</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Bill #</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Supplier</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>GRN</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bills.data.map((b: any) => (
                                <tr key={b.id} style={rowBorder}>
                                    <td className="py-3 font-medium" style={{ color: '#111111' }}>{b.bill_number}</td>
                                    <td className="py-3" style={{ color: '#3d261a' }}>{b.supplier?.name}</td>
                                    <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{b.goods_receipt?.grn_number}</td>
                                    <td className="py-3"><StatusBadge status={b.status} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={b.total_amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
