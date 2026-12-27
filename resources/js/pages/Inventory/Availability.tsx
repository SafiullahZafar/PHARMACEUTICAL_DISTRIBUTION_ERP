import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Availability({ balances }: any) {
    return (
        <AppLayout title="Inventory Availability & Buckets">
            <div className="mb-4 flex justify-end">
                <Link
                    href="/inventory/movements"
                    className="rounded-xl px-3 py-1.5 text-xs font-medium transition"
                    style={{ border: '1px solid rgba(255,181,153,0.4)', background: 'white', color: '#7a260f' }}
                >
                    View Movement Ledger
                </Link>
            </div>

            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Product</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Batch / Lot</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Expiry</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Bucket</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Bin</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>On Hand</th>
                            <th className="py-2.5 pr-4 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Reserved</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Available</th>
                        </tr>
                    </thead>
                    <tbody>
                        {balances.data.map((b: any) => {
                            const available = b.quality_bucket === 'saleable' && !b.lot?.is_recalled
                                ? Number(b.qty_on_hand) - Number(b.qty_reserved)
                                : 0;
                            return (
                                <tr key={b.id} style={rowBorder}>
                                    <td className="py-3 pr-4 font-medium" style={{ color: '#111111' }}>{b.product?.name}</td>
                                    <td className="py-3 pr-4">
                                        <Link href={`/lots/${b.lot_id}`} className="font-medium hover:underline" style={{ color: '#c44420' }}>
                                            {b.lot?.batch_number}
                                        </Link>
                                    </td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{b.lot?.expiry_date}</td>
                                    <td className="py-3 pr-4"><StatusBadge status={b.quality_bucket} /></td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{b.bin?.code}</td>
                                    <td className="py-3 pr-4 text-right tabular-nums" style={{ color: '#111111' }}>{Number(b.qty_on_hand)}</td>
                                    <td className="py-3 pr-4 text-right tabular-nums" style={{ color: '#111111' }}>{Number(b.qty_reserved)}</td>
                                    <td className="py-3 text-right font-semibold tabular-nums" style={{ color: '#111111' }}>{available}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
