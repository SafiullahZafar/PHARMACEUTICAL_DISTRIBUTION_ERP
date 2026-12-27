import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.25)' };

export default function LotPassport({ lot, balances, movements, shipments }: any) {
    return (
        <AppLayout title={`Lot Passport — ${lot.batch_number}`}>
            {/* Header card */}
            <div className="mb-6 rounded-2xl p-5 shadow-sm" style={card}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="text-xs" style={{ color: '#8c5537' }}>
                            {lot.product?.sku} · {lot.manufacturer_name}
                        </div>
                        <h2 className="text-lg font-bold" style={{ color: '#111111' }}>
                            {lot.product?.name} — Batch {lot.batch_number}
                        </h2>
                        <div className="mt-1 text-xs" style={{ color: '#8c5537' }}>Expiry: {lot.expiry_date}</div>
                    </div>
                    <StatusBadge status={lot.quality_status} />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Stock by location */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <h3 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Current Stock by Location</h3>
                    <div className="space-y-2 text-sm">
                        {balances.map((b: any) => (
                            <div
                                key={b.id}
                                className="flex items-center justify-between rounded-xl p-2.5"
                                style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                            >
                                <span style={{ color: '#3d261a' }}>{b.warehouse?.name} / {b.bin?.code}</span>
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={b.quality_bucket} />
                                    <span className="font-semibold tabular-nums" style={{ color: '#111111' }}>
                                        {Number(b.qty_on_hand)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Shipments */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <h3 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Trace Forward: Customer Shipments</h3>
                    <div className="space-y-2 text-sm">
                        {shipments.length === 0 ? (
                            <p className="text-xs" style={{ color: '#8c5537' }}>No invoiced shipments for this lot yet.</p>
                        ) : (
                            shipments.map((s: any) => (
                                <div
                                    key={s.id}
                                    className="flex items-center justify-between rounded-xl p-2.5"
                                    style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                                >
                                    <div>
                                        <div className="font-medium" style={{ color: '#111111' }}>{s.invoice?.customer?.name}</div>
                                        <div className="text-xs" style={{ color: '#8c5537' }}>{s.invoice?.invoice_number}</div>
                                    </div>
                                    <span className="font-semibold tabular-nums" style={{ color: '#111111' }}>
                                        {Number(s.qty)} boxes
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Movement history */}
            <div className="mt-6 rounded-2xl p-5 shadow-sm" style={card}>
                <h3 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Movement History</h3>
                <div className="space-y-1.5 text-xs">
                    {movements.map((m: any) => (
                        <div
                            key={m.id}
                            className="flex items-center justify-between py-1.5"
                            style={{ borderBottom: '1px solid rgba(255,181,153,0.1)', color: '#3d261a' }}
                        >
                            <span>
                                {m.occurred_at} · <strong style={{ color: '#111111' }}>{m.movement_type}</strong> ({m.quality_bucket}) — {m.notes}
                            </span>
                            <span
                                className="font-semibold tabular-nums"
                                style={{ color: Number(m.qty_delta) >= 0 ? '#14532d' : '#dc2626' }}
                            >
                                {Number(m.qty_delta) > 0 ? `+${Number(m.qty_delta)}` : Number(m.qty_delta)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
