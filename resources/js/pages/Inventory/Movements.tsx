import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Movements({ movements }: any) {
    return (
        <AppLayout title="Append-Only Stock Movement Ledger">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Occurred</th>
                            <th className="py-2 pr-4">Type</th>
                            <th className="py-2 pr-4">Product</th>
                            <th className="py-2 pr-4">Lot</th>
                            <th className="py-2 pr-4">Bucket</th>
                            <th className="py-2 pr-4 text-right">Qty Delta</th>
                            <th className="py-2 text-right">Total Cost</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {movements.data.map((m: any) => (
                            <tr key={m.id}>
                                <td className="py-2 pr-4 text-xs text-slate-500">{m.occurred_at}</td>
                                <td className="py-2 pr-4 font-medium capitalize">{m.movement_type.replaceAll('_', ' ')}</td>
                                <td className="py-2 pr-4">{m.product?.name}</td>
                                <td className="py-2 pr-4">{m.lot?.batch_number}</td>
                                <td className="py-2 pr-4"><StatusBadge status={m.quality_bucket} /></td>
                                <td className={`py-2 pr-4 text-right font-semibold tabular-nums ${Number(m.qty_delta) >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                    {Number(m.qty_delta) > 0 ? `+${Number(m.qty_delta)}` : Number(m.qty_delta)}
                                </td>
                                <td className="py-2 text-right"><Money amount={m.total_cost} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

