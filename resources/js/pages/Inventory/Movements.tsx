import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Movements({ movements }: any) {
    return (
        <AppLayout title="Append-Only Stock Movement Ledger">
            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Occurred</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Type</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Product</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Lot</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Bucket</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Qty Delta</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Total Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        {movements.data.map((m: any) => (
                            <tr key={m.id} style={rowBorder}>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{m.occurred_at}</td>
                                <td className="py-3 pr-4 font-medium capitalize" style={{ color: '#111111' }}>
                                    {m.movement_type.replaceAll('_', ' ')}
                                </td>
                                <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{m.product?.name}</td>
                                <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{m.lot?.batch_number}</td>
                                <td className="py-3 pr-4"><StatusBadge status={m.quality_bucket} /></td>
                                <td
                                    className="py-3 pr-4 text-right font-semibold tabular-nums"
                                    style={{ color: Number(m.qty_delta) >= 0 ? '#14532d' : '#dc2626' }}
                                >
                                    {Number(m.qty_delta) > 0 ? `+${Number(m.qty_delta)}` : Number(m.qty_delta)}
                                </td>
                                <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={m.total_cost} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
