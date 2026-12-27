import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function LotRegister({ lots }: any) {
    return (
        <AppLayout title="Lots & Batch Register">
            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Batch #</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Product</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Manufacturer</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Expiry</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Quality Status</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lots.data.map((lot: any) => (
                            <tr key={lot.id} style={rowBorder}>
                                <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{lot.batch_number}</td>
                                <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{lot.product?.name}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{lot.manufacturer_name}</td>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{lot.expiry_date}</td>
                                <td className="py-3 pr-4"><StatusBadge status={lot.quality_status} /></td>
                                <td className="py-3 text-right">
                                    <Link
                                        href={`/lots/${lot.id}`}
                                        className="rounded-lg px-3 py-1 text-xs font-semibold transition"
                                        style={{ background: '#fff5f0', color: '#c44420', border: '1px solid rgba(255,181,153,0.4)' }}
                                    >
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
