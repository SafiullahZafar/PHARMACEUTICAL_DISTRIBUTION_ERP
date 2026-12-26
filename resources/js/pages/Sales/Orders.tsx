import { Link, router } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Orders({ orders }: any) {
    return (
        <AppLayout title="Sales Order Book">
            <div className="mb-4 flex justify-end">
                <Link href="/sales/orders/create" className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700">
                    + New Sales Order
                </Link>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Order #</th>
                            <th className="py-2 pr-4">Date</th>
                            <th className="py-2 pr-4">Customer</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2 pr-4 text-right">Total</th>
                            <th className="py-2 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {orders.data.map((o: any) => (
                            <tr key={o.id}>
                                <td className="py-2.5 pr-4 font-semibold">{o.order_number}</td>
                                <td className="py-2.5 pr-4 text-xs text-slate-500">{o.order_date}</td>
                                <td className="py-2.5 pr-4">{o.customer?.name}</td>
                                <td className="py-2.5 pr-4"><StatusBadge status={o.status} /></td>
                                <td className="py-2.5 pr-4 text-right"><Money amount={o.grand_total} /></td>
                                <td className="py-2.5 text-right">
                                    {o.status === 'confirmed' && (
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/sales/orders/${o.id}/cancel`)}
                                            className="text-xs font-medium text-rose-600 hover:underline"
                                        >
                                            Cancel & Release
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

