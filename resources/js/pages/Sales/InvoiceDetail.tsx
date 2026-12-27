import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function InvoiceDetail({ invoice }: any) {
    const balance = Number(invoice.grand_total) - Number(invoice.amount_paid) - Number(invoice.amount_credited);

    return (
        <AppLayout title={`Invoice ${invoice.invoice_number}`}>
            <div
                className="mx-auto max-w-3xl rounded-2xl p-6 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                {/* Header */}
                <div
                    className="flex items-start justify-between pb-4"
                    style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}
                >
                    <div>
                        <h2 className="text-lg font-bold" style={{ color: '#111111' }}>{invoice.invoice_number}</h2>
                        <div className="text-sm" style={{ color: '#3d261a' }}>{invoice.customer?.name}</div>
                        <div className="text-xs" style={{ color: '#8c5537' }}>
                            Date: {invoice.invoice_date} · Order: {invoice.sales_order?.order_number}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <StatusBadge status={invoice.status} />
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="no-print rounded-xl px-3 py-1.5 text-xs font-medium transition"
                            style={{ border: '1px solid rgba(255,181,153,0.4)', color: '#3d261a', background: '#fff5f0' }}
                        >
                            Print A4
                        </button>
                    </div>
                </div>

                {/* Lines */}
                <table className="mt-4 w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Product</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Batch / Expiry</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Qty</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Unit Price</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.lines.map((l: any) => (
                            <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,181,153,0.1)' }}>
                                <td className="py-2.5 font-medium" style={{ color: '#111111' }}>{l.product?.name}</td>
                                <td className="py-2.5 text-xs" style={{ color: '#8c5537' }}>
                                    {l.lot?.batch_number} (Exp: {l.lot?.expiry_date})
                                </td>
                                <td className="py-2.5 text-right tabular-nums" style={{ color: '#111111' }}>{Number(l.qty)}</td>
                                <td className="py-2.5 text-right" style={{ color: '#111111' }}><Money amount={l.unit_price} /></td>
                                <td className="py-2.5 text-right font-semibold" style={{ color: '#111111' }}><Money amount={l.line_total} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals */}
                <div
                    className="mt-6 space-y-1 pt-4 text-right text-sm"
                    style={{ borderTop: '1px solid rgba(255,181,153,0.2)' }}
                >
                    <div style={{ color: '#3d261a' }}>
                        Grand Total: <strong className="ml-2" style={{ color: '#111111' }}><Money amount={invoice.grand_total} /></strong>
                    </div>
                    <div style={{ color: '#3d261a' }}>Paid: <span className="ml-2"><Money amount={invoice.amount_paid} /></span></div>
                    <div style={{ color: '#3d261a' }}>Credited: <span className="ml-2"><Money amount={invoice.amount_credited} /></span></div>
                    <div className="text-base font-bold" style={{ color: '#c44420' }}>
                        Outstanding: <Money amount={balance} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
