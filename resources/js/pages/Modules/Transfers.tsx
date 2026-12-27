import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Transfers({ transfers, warehouses }: any) {
    const { data, setData, post, processing } = useForm({
        from_warehouse_id: warehouses[0]?.id ?? '',
        to_warehouse_id: warehouses[1]?.id ?? '',
        transfer_date: '2026-12-27',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/transfers');
    };

    return (
        <AppLayout title="Inter-Branch Stock Transfers">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">New Branch Transfer</h2>
                    <select value={data.from_warehouse_id} onChange={(e) => setData('from_warehouse_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {warehouses.map((w: any) => <option key={w.id} value={w.id}>From: {w.name}</option>)}
                    </select>
                    <select value={data.to_warehouse_id} onChange={(e) => setData('to_warehouse_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        {warehouses.map((w: any) => <option key={w.id} value={w.id}>To: {w.name}</option>)}
                    </select>
                    <input type="date" value={data.transfer_date} onChange={(e) => setData('transfer_date', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    <button type="submit" disabled={processing || warehouses.length < 2} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                        Create Transfer
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Transfers</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr><th className="py-2">Transfer #</th><th className="py-2">Date</th><th className="py-2">Status</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {transfers.map((t: any) => (
                                <tr key={t.id}>
                                    <td className="py-2.5 font-semibold">{t.transfer_number}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{t.transfer_date}</td>
                                    <td className="py-2.5"><StatusBadge status={t.status} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

