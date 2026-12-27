import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function Logs({ logs, tenants }: any) {
    return (
        <AppLayout title="Demo & Owner Activity Logs">
            <div className="overflow-x-auto rounded-2xl p-5 shadow-sm" style={card}>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Timestamp</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Tenant / Demo</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>User</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Event</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>IP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.data.map((log: any) => (
                            <tr key={log.id} style={rowB}>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{log.created_at}</td>
                                <td className="py-3 pr-4 text-xs font-semibold" style={{ color: '#c44420' }}>{tenants[log.tenant_id] ?? 'Platform'}</td>
                                <td className="py-3 pr-4" style={{ color: '#3d261a' }}>
                                    {log.actor?.name ?? 'System'}{' '}
                                    <span className="text-xs" style={{ color: '#8c5537' }}>({log.actor?.email})</span>
                                </td>
                                <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#c44420' }}>{log.event}</td>
                                <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
