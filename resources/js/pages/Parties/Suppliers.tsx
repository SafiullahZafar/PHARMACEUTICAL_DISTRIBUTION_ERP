import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Suppliers({ suppliers }: any) {
    return (
        <AppLayout title="Suppliers Directory">
            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Code</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Name</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Phone</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>City</th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.data.map((s: any) => (
                            <tr key={s.id} style={rowBorder}>
                                <td className="py-3 font-mono text-xs" style={{ color: '#c44420' }}>{s.code}</td>
                                <td className="py-3 font-medium" style={{ color: '#111111' }}>{s.name}</td>
                                <td className="py-3 text-xs" style={{ color: '#3d261a' }}>{s.phone}</td>
                                <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{s.city}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
