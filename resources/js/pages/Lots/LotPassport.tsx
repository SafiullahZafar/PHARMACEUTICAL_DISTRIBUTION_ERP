import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function LotPassport({ lot, balances, movements, shipments }: any) {
    return (
        <AppLayout title={`Lot Passport — ${lot.batch_number}`}>
            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="text-xs text-slate-500">{lot.product?.sku} · {lot.manufacturer_name}</div>
                        <h2 className="text-lg font-bold text-slate-900">{lot.product?.name} — Batch {lot.batch_number}</h2>
                        <div className="mt-1 text-xs text-slate-500">Expiry: {lot.expiry_date}</div>
                    </div>
                    <StatusBadge status={lot.quality_status} />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h3 className="mb-3 text-sm font-semibold">Current Stock by Location</h3>
                    <div className="space-y-2 text-sm">
                        {balances.map((b: any) => (
                            <div key={b.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                                <span>{b.warehouse?.name} / {b.bin?.code}</span>
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={b.quality_bucket} />
                                    <span className="font-semibold tabular-nums">{Number(b.qty_on_hand)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h3 className="mb-3 text-sm font-semibold">Trace Forward: Customer Shipments</h3>
                    <div className="space-y-2 text-sm">
                        {shipments.length === 0 ? (
                            <p className="text-xs text-slate-400">No invoiced shipments for this lot yet.</p>
                        ) : (
                            shipments.map((s: any) => (
                                <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                                    <div>
                                        <div className="font-medium">{s.invoice?.customer?.name}</div>
                                        <div className="text-xs text-slate-500">{s.invoice?.invoice_number}</div>
                                    </div>
                                    <span className="font-semibold tabular-nums">{Number(s.qty)} boxes</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="mb-3 text-sm font-semibold">Movement History</h3>
                <div className="space-y-1.5 text-xs">
                    {movements.map((m: any) => (
                        <div key={m.id} className="flex items-center justify-between border-b border-slate-100 py-1.5">
                            <span>{m.occurred_at} · <strong>{m.movement_type}</strong> ({m.quality_bucket}) — {m.notes}</span>
                            <span className="font-semibold tabular-nums">{Number(m.qty_delta) > 0 ? `+${Number(m.qty_delta)}` : Number(m.qty_delta)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

