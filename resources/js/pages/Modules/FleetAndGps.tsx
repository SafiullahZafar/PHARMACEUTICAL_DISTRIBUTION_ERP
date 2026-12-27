import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function FleetAndGps({ vehicles, locations }: any) {
    const { data, setData, post, processing, reset } = useForm({
        registration_no: '',
        vehicle_type: 'van',
        make_model: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/fleet/vehicles', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Fleet Management & Live GPS Rider Tracking">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Register Fleet Vehicle</h2>
                    <input value={data.registration_no} onChange={(e) => setData('registration_no', e.target.value)} placeholder="Registration # (e.g. LEB-4410)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <select value={data.vehicle_type} onChange={(e) => setData('vehicle_type', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        <option value="bike">Delivery Bike</option>
                        <option value="van">Distribution Van</option>
                        <option value="cold_van">Cold Chain Van</option>
                        <option value="truck">Truck</option>
                    </select>
                    <input value={data.make_model} onChange={(e) => setData('make_model', e.target.value)} placeholder="Make & Model" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Add Vehicle
                    </button>
                </form>

                <div className="space-y-6 lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="mb-3 text-sm font-bold">Active Fleet ({vehicles.length})</h2>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {vehicles.map((v: any) => (
                                <div key={v.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-sm">
                                    <div className="font-bold">{v.registration_no}</div>
                                    <div className="text-xs capitalize text-slate-500">{v.vehicle_type.replaceAll('_', ' ')} · {v.make_model}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <h2 className="mb-3 text-sm font-bold">Recent Rider GPS Pings (Sanctum /api/v1/rider/location)</h2>
                        <div className="space-y-2 text-xs">
                            {locations.length === 0 ? (
                                <p className="text-slate-400">No live rider pings recorded yet.</p>
                            ) : (
                                locations.map((loc: any) => (
                                    <div key={loc.id} className="flex items-center justify-between border-b border-slate-100 py-1.5">
                                        <span className="font-semibold">{loc.rider?.name}</span>
                                        <span className="font-mono">{loc.latitude}, {loc.longitude}</span>
                                        <span className="text-slate-500">{loc.recorded_at}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

