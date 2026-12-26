import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function DispatchBoard({ readyOrders, shipments, riders }: any) {
    const { data, setData, post, processing } = useForm({
        sales_order_id: readyOrders[0]?.id ?? '',
        rider_id: riders[0]?.id ?? '',
        dispatch_date: '2026-12-26',
        vehicle_no: 'LEB-2026',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/dispatch');
    };

    return (
        <AppLayout title="Dispatch Board & Rider Assignment">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Assign Order to Rider</h2>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Confirmed Order</label>
                        <select
                            value={data.sales_order_id}
                            onChange={(e) => setData('sales_order_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        >
                            <option value="">Select ready order...</option>
                            {readyOrders.map((o: any) => (
                                <option key={o.id} value={o.id}>{o.order_number} — {o.customer?.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Rider</label>
                        <select
                            value={data.rider_id}
                            onChange={(e) => setData('rider_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        >
                            {riders.map((r: any) => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="date"
                            value={data.dispatch_date}
                            onChange={(e) => setData('dispatch_date', e.target.value)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <input
                            value={data.vehicle_no}
                            onChange={(e) => setData('vehicle_no', e.target.value)}
                            placeholder="Vehicle #"
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <button type="submit" disabled={processing || !data.sales_order_id} className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                        Dispatch to Rider Custody
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold">Shipments</h2>
                    <div className="space-y-3">
                        {shipments.data.map((s: any) => (
                            <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                                <div>
                                    <div className="font-semibold">{s.shipment_number} · {s.vehicle_no}</div>
                                    <div className="text-xs text-slate-500">Rider: {s.rider?.name}</div>
                                </div>
                                <StatusBadge status={s.status} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

