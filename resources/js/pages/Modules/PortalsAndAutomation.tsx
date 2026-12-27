import AppLayout from '@/layouts/AppLayout';

export default function PortalsAndAutomation({ recentOrders, lowStock }: any) {
    return (
        <AppLayout title="Portals, Manufacturing & Automation">
            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-3 text-sm font-bold">Reorder Intelligence (Automation)</h2>
                    {lowStock.length === 0 ? (
                        <p className="text-xs text-slate-400">All saleable items are above reorder levels.</p>
                    ) : (
                        <div className="space-y-2">
                            {lowStock.map((b: any) => (
                                <div key={b.id} className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
                                    <span className="font-semibold">{b.product?.name}</span>
                                    <span>On Hand: {Number(b.qty_on_hand)} (Reorder: {Number(b.product?.reorder_level)})</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-3 text-sm font-bold">Customer & Supplier Portal Feed</h2>
                    <div className="space-y-2 text-xs">
                        {recentOrders.map((o: any) => (
                            <div key={o.id} className="flex items-center justify-between border-b border-slate-100 py-2">
                                <span className="font-semibold">{o.order_number} — {o.customer?.name}</span>
                                <span className="capitalize text-slate-500">{o.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

