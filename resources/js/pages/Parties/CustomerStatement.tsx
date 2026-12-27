import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function CustomerStatement({ customer, invoices }: any) {
    const totalDue = invoices.reduce(
        (s: number, i: any) => s + (Number(i.grand_total) - Number(i.amount_paid) - Number(i.amount_credited)),
        0,
    );

    return (
        <AppLayout title={`Statement — ${customer.name}`}>
            {/* Customer header */}
            <div
                className="mb-4 flex items-center justify-between rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <div>
                    <h2 className="text-lg font-bold" style={{ color: '#111111' }}>{customer.name}</h2>
                    <div className="text-xs" style={{ color: '#8c5537' }}>
                        {customer.city} · Credit Limit: <Money amount={customer.credit_limit} />
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xs" style={{ color: '#8c5537' }}>Outstanding Receivable</div>
                    <div className="text-xl font-bold" style={{ color: '#dc2626' }}><Money amount={totalDue} /></div>
                </div>
            </div>

            {/* Invoice table */}
            <div
                className="rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Invoice #</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Date</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Billed</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Paid</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Credited</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((i: any) => {
                            const bal = Number(i.grand_total) - Number(i.amount_paid) - Number(i.amount_credited);
                            return (
                                <tr key={i.id} style={rowBorder}>
                                    <td className="py-3 font-medium" style={{ color: '#111111' }}>{i.invoice_number}</td>
                                    <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{i.invoice_date}</td>
                                    <td className="py-3"><StatusBadge status={i.status} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={i.grand_total} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={i.amount_paid} /></td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={i.amount_credited} /></td>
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
