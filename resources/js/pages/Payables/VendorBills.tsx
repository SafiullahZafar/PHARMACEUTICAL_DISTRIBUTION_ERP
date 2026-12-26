import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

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
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold text-slate-900">Match Supplier Bill to GRN</h2>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Unmatched GRN</label>
                        <select
                            value={data.goods_receipt_id}
                            onChange={(e) => setData('goods_receipt_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        >
                            <option value="">Select GRN...</option>
                            {unmatchedGrns.map((g: any) => (
                                <option key={g.id} value={g.id}>
                                    {g.grn_number} — {g.supplier?.name} (PKR {g.total_cost})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Supplier Invoice #</label>
                        <input
                            value={data.supplier_invoice_no}
                            onChange={(e) => setData('supplier_invoice_no', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Bill Date</label>
                        <input
                            type="date"
                            value={data.bill_date}
                            onChange={(e) => setData('bill_date', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        />
                    </div>
                    <button type="submit" disabled={processing || !data.goods_receipt_id} className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                        Post Matched Vendor Bill
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900">Posted Vendor Bills</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                                <th className="py-2">Bill #</th>
                                <th className="py-2">Supplier</th>
                                <th className="py-2">GRN</th>
                                <th className="py-2">Status</th>
                                <th className="py-2 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {bills.data.map((b: any) => (
                                <tr key={b.id}>
                                    <td className="py-2.5 font-medium">{b.bill_number}</td>
                                    <td className="py-2.5">{b.supplier?.name}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{b.goods_receipt?.grn_number}</td>
                                    <td className="py-2.5"><StatusBadge status={b.status} /></td>
                                    <td className="py-2.5 text-right"><Money amount={b.total_amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

