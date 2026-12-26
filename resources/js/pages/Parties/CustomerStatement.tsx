import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function CustomerStatement({ customer, invoices }: any) {
    const totalDue = invoices.reduce((s: number, i: any) => s + (Number(i.grand_total) - Number(i.amount_paid) - Number(i.amount_credited)), 0);

    return (
        <AppLayout title={`Statement — ${customer.name}`}>
            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5">
                <div>
                    <h2 className="text-lg font-bold">{customer.name}</h2>
                    <div className="text-xs text-slate-500">{customer.city} · Credit Limit: <Money amount={customer.credit_limit} /></div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-slate-500">Outstanding Receivable</div>
                    <div className="text-xl font-bold text-rose-700"><Money amount={totalDue} /></div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Invoice #</th>
                            <th className="py-2">Date</th>
                            <th className="py-2">Status</th>
                            <th className="py-2 text-right">Billed</th>
                            <th className="py-2 text-right">Paid</th>
                            <th className="py-2 text-right">Credited</th>
                            <th className="py-2 text-right">Balance</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoices.map((i: any) => {
                            const bal = Number(i.grand_total) - Number(i.amount_paid) - Number(i.amount_credited);
                            return (
                                <tr key={i.id}>
                                    <td className="py-2.5 font-medium">{i.invoice_number}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{i.invoice_date}</td>
                                    <td className="py-2.5"><StatusBadge status={i.status} /></td>
                                    <td className="py-2.5 text-right"><Money amount={i.grand_total} /></td>
                                    <td className="py-2.5 text-right"><Money amount={i.amount_paid} /></td>
                                    <td className="py-2.5 text-right"><Money amount={i.amount_credited} /></td>
                                    <td className="py-2.5 text-right font-semibold"><Money amount={bal} /></td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

