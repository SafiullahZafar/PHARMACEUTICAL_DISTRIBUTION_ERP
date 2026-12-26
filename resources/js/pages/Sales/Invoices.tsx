import { Link } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Invoices({ invoices }: any) {
    return (
        <AppLayout title="Sales Invoices & Receivables">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Invoice #</th>
                            <th className="py-2 pr-4">Date</th>
                            <th className="py-2 pr-4">Customer</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2 pr-4 text-right">Total</th>
                            <th className="py-2 pr-4 text-right">Paid</th>
                            <th className="py-2 pr-4 text-right">Credited</th>
                            <th className="py-2 text-right">Balance</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoices.data.map((inv: any) => {
                            const bal = Number(inv.grand_total) - Number(inv.amount_paid) - Number(inv.amount_credited);
                            return (
                                <tr key={inv.id}>
                                    <td className="py-2.5 pr-4 font-semibold">
                                        <Link href={`/sales/invoices/${inv.id}`} className="text-teal-700 hover:underline">
                                            {inv.invoice_number}
                                        </Link>
                                    </td>
                                    <td className="py-2.5 pr-4 text-xs text-slate-500">{inv.invoice_date}</td>
                                    <td className="py-2.5 pr-4">{inv.customer?.name}</td>
                                    <td className="py-2.5 pr-4"><StatusBadge status={inv.status} /></td>
                                    <td className="py-2.5 pr-4 text-right"><Money amount={inv.grand_total} /></td>
                                    <td className="py-2.5 pr-4 text-right"><Money amount={inv.amount_paid} /></td>
                                    <td className="py-2.5 pr-4 text-right"><Money amount={inv.amount_credited} /></td>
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

