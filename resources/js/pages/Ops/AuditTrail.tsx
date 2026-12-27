import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function AuditTrail({ logs }: any) {
    return (
        <AppLayout title="Immutable Audit Trail">
            <div
                className="overflow-x-auto rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Timestamp</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Actor</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Event</th>
                            <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Correlation ID</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>IP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.data.map((log: any) => (
                            <tr key={log.id} style={rowBorder}>
                                <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{log.created_at}</td>
                                <td className="py-3 pr-4 font-medium" style={{ color: '#111111' }}>{log.actor?.name ?? 'System'}</td>
                                <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#c44420' }}>{log.event}</td>
                                <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#8c5537' }}>{log.correlation_id}</td>
                                <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
