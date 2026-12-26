import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function InvoiceDetail({ invoice }: any) {
    const balance = Number(invoice.grand_total) - Number(invoice.amount_paid) - Number(invoice.amount_credited);

    return (
        <AppLayout title={`Invoice ${invoice.invoice_number}`}>
            <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                    <div>
                        <h2 className="text-lg font-bold">{invoice.invoice_number}</h2>
                        <div className="text-sm text-slate-600">{invoice.customer?.name}</div>
                        <div className="text-xs text-slate-400">Date: {invoice.invoice_date} · Order: {invoice.sales_order?.order_number}</div>
                    </div>
                    <div className="flex items-center gap-2">
                        <StatusBadge status={invoice.status} />
                        <button type="button" onClick={() => window.print()} className="no-print rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium">
                            Print A4
                        </button>
                    </div>
                </div>

                <table className="mt-4 w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Product</th>
                            <th className="py-2">Batch / Expiry</th>
                            <th className="py-2 text-right">Qty</th>
                            <th className="py-2 text-right">Unit Price</th>
                            <th className="py-2 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoice.lines.map((l: any) => (
                            <tr key={l.id}>
                                <td className="py-2 font-medium">{l.product?.name}</td>
                                <td className="py-2 text-xs text-slate-500">{l.lot?.batch_number} (Exp: {l.lot?.expiry_date})</td>
                                <td className="py-2 text-right tabular-nums">{Number(l.qty)}</td>
                                <td className="py-2 text-right"><Money amount={l.unit_price} /></td>
                                <td className="py-2 text-right font-semibold"><Money amount={l.line_total} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="mt-6 space-y-1 border-t border-slate-200 pt-4 text-right text-sm">
                    <div>Grand Total: <strong className="ml-2"><Money amount={invoice.grand_total} /></strong></div>
                    <div>Paid: <span className="ml-2"><Money amount={invoice.amount_paid} /></span></div>
                    <div>Credited: <span className="ml-2"><Money amount={invoice.amount_credited} /></span></div>
                    <div className="text-base font-bold text-teal-700">Outstanding: <Money amount={balance} /></div>
                </div>
            </div>
        </AppLayout>
    );
}

