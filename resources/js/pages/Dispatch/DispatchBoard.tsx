import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const inputStyle = {
    border: '1px solid rgba(255,181,153,0.5)',
    background: '#fff5f0',
    color: '#111111',
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    width: '100%',
    outline: 'none',
};
const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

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
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Assign Order to Rider</h2>

                    <div>
                        <label style={labelStyle}>Confirmed Order</label>
                        <select
                            value={data.sales_order_id}
                            onChange={(e) => setData('sales_order_id', e.target.value)}
                            style={inputStyle}
                            required
                        >
                            <option value="">Select ready order…</option>
                            {readyOrders.map((o: any) => (
                                <option key={o.id} value={o.id}>{o.order_number} — {o.customer?.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Rider</label>
                        <select
                            value={data.rider_id}
                            onChange={(e) => setData('rider_id', e.target.value)}
                            style={inputStyle}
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
                            style={inputStyle}
                        />
                        <input
                            value={data.vehicle_no}
                            onChange={(e) => setData('vehicle_no', e.target.value)}
                            placeholder="Vehicle #"
                            style={inputStyle}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing || !data.sales_order_id}
                        className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Dispatch to Rider Custody
                    </button>
                </form>

                {/* Shipments */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Shipments</h2>
                    <div className="space-y-3">
                        {shipments.data.map((s: any) => (
                            <div
                                key={s.id}
                                className="flex items-center justify-between rounded-xl p-3"
                                style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                            >
                                <div>
                                    <div className="font-semibold" style={{ color: '#111111' }}>
                                        {s.shipment_number} · {s.vehicle_no}
                                    </div>
                                    <div className="text-xs" style={{ color: '#8c5537' }}>Rider: {s.rider?.name}</div>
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
