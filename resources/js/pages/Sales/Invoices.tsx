import { Link } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.25)' };
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Invoices({ invoices }: any) {
    return (
        <AppLayout title="Sales Invoices & Receivables">
            <div className="overflow-x-auto rounded-2xl p-5 shadow-sm" style={card}>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Invoice #</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Date</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Customer</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Total</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Paid</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Credited</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.data.map((inv: any) => {
                            const bal = Number(inv.grand_total) - Number(inv.amount_paid) - Number(inv.amount_credited);
                            return (
                                <tr key={inv.id} style={rowBorder}>
                                    <td className="py-3 pr-4 font-semibold">
                                        <Link href={`/sales/invoices/${inv.id}`} style={{ color: '#c44420' }} className="hover:underline">
                                            {inv.invoice_number}
                                        </Link>
                                    </td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{inv.invoice_date}</td>
                                    <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{inv.customer?.name}</td>
                                    <td className="py-3 pr-4"><StatusBadge status={inv.status} /></td>
                                    <td className="py-3 pr-4 text-right" style={{ color: '#111111' }}><Money amount={inv.grand_total} /></td>
                                    <td className="py-3 pr-4 text-right" style={{ color: '#111111' }}><Money amount={inv.amount_paid} /></td>
                                    <td className="py-3 pr-4 text-right" style={{ color: '#111111' }}><Money amount={inv.amount_credited} /></td>
                                    <td className="py-3 text-right font-semibold" style={{ color: '#111111' }}><Money amount={bal} /></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
