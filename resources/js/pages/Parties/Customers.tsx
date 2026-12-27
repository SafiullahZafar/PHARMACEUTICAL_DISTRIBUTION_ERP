import { Link } from '@inertiajs/react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Customers({ customers }: any) {
    return (
        <AppLayout title="Wholesale Buyers, Pharmacies & Hospitals">
            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Code</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Name</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Type</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>City</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Credit Limit</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customers.data.map((c: any) => (
                            <tr key={c.id} style={rowBorder}>
                                <td className="py-3 font-mono text-xs" style={{ color: '#c44420' }}>{c.code}</td>
                                <td className="py-3 font-medium" style={{ color: '#111111' }}>{c.name}</td>
                                <td className="py-3 capitalize text-xs" style={{ color: '#3d261a' }}>{c.party_type}</td>
                                <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{c.city}</td>
                                <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={c.credit_limit} /></td>
                                <td className="py-3 text-right">
                                    <Link
                                        href={`/customers/${c.id}/statement`}
                                        className="rounded-lg px-3 py-1 text-xs font-semibold transition"
                                        style={{ background: '#fff5f0', color: '#c44420', border: '1px solid rgba(255,181,153,0.4)' }}
                                    >
                                        Statement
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
