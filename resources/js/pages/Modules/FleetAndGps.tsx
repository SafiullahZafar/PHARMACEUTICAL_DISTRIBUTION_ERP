import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

export default function FleetAndGps({ vehicles, locations }: any) {
    const { data, setData, post, processing, reset } = useForm({ registration_no: '', vehicle_type: 'van', make_model: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/fleet/vehicles', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Fleet Management & Live GPS">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Register Fleet Vehicle</h2>
                    <div><label style={lbl}>Registration #</label><input value={data.registration_no} onChange={(e) => setData('registration_no', e.target.value)} placeholder="LEB-4410" style={inp} required /></div>
                    <div>
                        <label style={lbl}>Vehicle Type</label>
                        <select value={data.vehicle_type} onChange={(e) => setData('vehicle_type', e.target.value)} style={inp}>
                            <option value="bike">Delivery Bike</option>
                            <option value="van">Distribution Van</option>
                            <option value="cold_van">Cold Chain Van</option>
                            <option value="truck">Truck</option>
                        </select>
                    </div>
                    <div><label style={lbl}>Make & Model</label><input value={data.make_model} onChange={(e) => setData('make_model', e.target.value)} placeholder="Toyota Hiace" style={inp} /></div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Add Vehicle
                    </button>
                </form>

                <div className="space-y-5 lg:col-span-2">
                    {/* Fleet grid */}
                    <div className="rounded-2xl p-5 shadow-sm" style={card}>
                        <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Active Fleet ({vehicles.length})</h2>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {vehicles.map((v: any) => (
                                <div key={v.id} className="rounded-xl p-3" style={{ background: '#FFF8F5', border: '1px solid rgba(255,181,153,0.2)' }}>
                                    <div className="font-bold" style={{ color: '#111111' }}>{v.registration_no}</div>
                                    <div className="text-xs capitalize" style={{ color: '#8c5537' }}>{v.vehicle_type.replaceAll('_', ' ')} · {v.make_model}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* GPS pings */}
                    <div className="rounded-2xl p-5 shadow-sm" style={card}>
                        <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Live Rider GPS Pings</h2>
                        {locations.length === 0 ? (
                            <p className="text-xs" style={{ color: '#8c5537' }}>No live rider pings recorded yet.</p>
                        ) : (
                            <div className="space-y-1.5 text-xs">
                                {locations.map((loc: any) => (
                                    <div key={loc.id} className="flex items-center justify-between py-1.5" style={{ borderBottom: '1px solid rgba(255,181,153,0.1)', color: '#3d261a' }}>
                                        <span className="font-semibold" style={{ color: '#111111' }}>{loc.rider?.name}</span>
                                        <span className="font-mono" style={{ color: '#8c5537' }}>{loc.latitude}, {loc.longitude}</span>
                                        <span style={{ color: '#8c5537' }}>{loc.recorded_at}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
