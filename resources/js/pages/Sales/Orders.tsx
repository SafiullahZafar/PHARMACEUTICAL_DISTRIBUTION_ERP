import { Link, router } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.25)' };
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Orders({ orders }: any) {
    return (
        <AppLayout title="Sales Order Book">
            <div className="mb-4 flex justify-end">
                <Link
                    href="/sales/orders/create"
                    className="rounded-xl px-4 py-2 text-xs font-semibold transition"
                    style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                >
                    + New Sales Order
                </Link>
            </div>

            <div className="overflow-x-auto rounded-2xl p-5 shadow-sm" style={card}>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Order #</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Date</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Customer</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Status</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Total</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.data.map((o: any) => (
                            <tr key={o.id} style={rowBorder}>
                                <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{o.order_number}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{o.order_date}</td>
                                <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{o.customer?.name}</td>
                                <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                                <td className="py-3 pr-4 text-right" style={{ color: '#111111' }}><Money amount={o.grand_total} /></td>
                                <td className="py-3 text-right">
                                    {o.status === 'confirmed' && (
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/sales/orders/${o.id}/cancel`)}
                                            className="rounded-lg px-3 py-1 text-xs font-semibold transition"
                                            style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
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
