import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;

export default function PortalsAndAutomation({ recentOrders, lowStock }: any) {
    return (
        <AppLayout title="Portals, Manufacturing & Automation">
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Reorder intelligence */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Reorder Intelligence</h2>
                    {lowStock.length === 0 ? (
                        <div className="rounded-xl p-4 text-center text-xs" style={{ border: '1px dashed rgba(255,181,153,0.35)', color: '#8c5537' }}>
                            All saleable items are above reorder levels ✓
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {lowStock.map((b: any) => (
                                <div key={b.id} className="flex items-center justify-between rounded-xl p-3 text-xs" style={{ border: '1px solid #fde68a', background: '#fffbeb', color: '#78350f' }}>
                                    <span className="font-semibold">{b.product?.name}</span>
                                    <span>On Hand: <strong>{Number(b.qty_on_hand)}</strong> · Reorder: {Number(b.product?.reorder_level)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Portal feed */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Customer & Supplier Portal Feed</h2>
                    <div className="space-y-1.5">
                        {recentOrders.map((o: any) => (
                            <div key={o.id} className="flex items-center justify-between py-2 text-sm" style={{ borderBottom: '1px solid rgba(255,181,153,0.1)' }}>
                                <span className="font-semibold" style={{ color: '#111111' }}>{o.order_number} — {o.customer?.name}</span>
                                <StatusBadge status={o.status} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
