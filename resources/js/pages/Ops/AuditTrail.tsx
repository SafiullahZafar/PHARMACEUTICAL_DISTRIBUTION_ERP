import AppLayout from '@/layouts/AppLayout';

export default function AuditTrail({ logs }: any) {
    return (
        <AppLayout title="Immutable Audit Trail">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Timestamp</th>
                            <th className="py-2 pr-4">Actor</th>
                            <th className="py-2 pr-4">Event</th>
                            <th className="py-2 pr-4">Correlation ID</th>
                            <th className="py-2">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.data.map((log: any) => (
                            <tr key={log.id}>
                                <td className="py-2 pr-4 text-xs text-slate-500">{log.created_at}</td>
                                <td className="py-2 pr-4">{log.actor?.name ?? 'System'}</td>
                                <td className="py-2 pr-4 font-mono text-xs">{log.event}</td>
                                <td className="py-2 pr-4 font-mono text-xs text-slate-400">{log.correlation_id}</td>
                                <td className="py-2 text-xs text-slate-500">{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

