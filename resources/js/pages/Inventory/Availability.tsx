import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Availability({ balances }: any) {
    return (
        <AppLayout title="Inventory Availability & Buckets">
            <div className="mb-4 flex justify-end">
                <Link href="/inventory/movements" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    View Append-Only Movement Ledger
                </Link>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Product</th>
                            <th className="py-2 pr-4">Batch / Lot</th>
                            <th className="py-2 pr-4">Expiry</th>
                            <th className="py-2 pr-4">Bucket</th>
                            <th className="py-2 pr-4">Bin</th>
                            <th className="py-2 pr-4 text-right">On Hand</th>
                            <th className="py-2 pr-4 text-right">Reserved</th>
                            <th className="py-2 text-right">Available</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {balances.data.map((b: any) => {
                            const available = b.quality_bucket === 'saleable' && !b.lot?.is_recalled
                                ? Number(b.qty_on_hand) - Number(b.qty_reserved)
                                : 0;
                            return (
                                <tr key={b.id}>
                                    <td className="py-2.5 pr-4 font-medium">{b.product?.name}</td>
                                    <td className="py-2.5 pr-4">
                                        <Link href={`/lots/${b.lot_id}`} className="text-teal-700 hover:underline">
                                            {b.lot?.batch_number}
                                        </Link>
                                    </td>
                                    <td className="py-2.5 pr-4 text-xs text-slate-500">{b.lot?.expiry_date}</td>
                                    <td className="py-2.5 pr-4"><StatusBadge status={b.quality_bucket} /></td>
                                    <td className="py-2.5 pr-4 text-xs text-slate-500">{b.bin?.code}</td>
                                    <td className="py-2.5 pr-4 text-right tabular-nums">{Number(b.qty_on_hand)}</td>
                                    <td className="py-2.5 pr-4 text-right tabular-nums">{Number(b.qty_reserved)}</td>
                                    <td className="py-2.5 text-right font-semibold tabular-nums">{available}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

