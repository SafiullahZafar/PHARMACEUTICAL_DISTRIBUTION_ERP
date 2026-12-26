import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function LotRegister({ lots }: any) {
    return (
        <AppLayout title="Lots & Batch Register">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Batch #</th>
                            <th className="py-2 pr-4">Product</th>
                            <th className="py-2 pr-4">Manufacturer</th>
                            <th className="py-2 pr-4">Expiry</th>
                            <th className="py-2 pr-4">Quality Status</th>
                            <th className="py-2 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {lots.data.map((lot: any) => (
                            <tr key={lot.id}>
                                <td className="py-2.5 pr-4 font-semibold">{lot.batch_number}</td>
                                <td className="py-2.5 pr-4">{lot.product?.name}</td>
                                <td className="py-2.5 pr-4 text-xs text-slate-500">{lot.manufacturer_name}</td>
                                <td className="py-2.5 pr-4 text-xs">{lot.expiry_date}</td>
                                <td className="py-2.5 pr-4"><StatusBadge status={lot.quality_status} /></td>
                                <td className="py-2.5 text-right">
                                    <Link href={`/lots/${lot.id}`} className="text-xs font-semibold text-teal-700 hover:underline">
                                        Open Passport
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

