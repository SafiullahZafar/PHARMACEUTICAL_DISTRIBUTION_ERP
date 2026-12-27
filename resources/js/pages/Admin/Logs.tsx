import AppLayout from '@/layouts/AppLayout';

export default function Logs({ logs, tenants }: any) {
    return (
        <AppLayout title="All Demo & Owner Login / Activity Logs">
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2 pr-4">Timestamp</th>
                            <th className="py-2 pr-4">Tenant / Demo</th>
                            <th className="py-2 pr-4">User</th>
                            <th className="py-2 pr-4">Event</th>
                            <th className="py-2">IP Address</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.data.map((log: any) => (
                            <tr key={log.id}>
                                <td className="py-2 pr-4 text-xs text-slate-500">{log.created_at}</td>
                                <td className="py-2 pr-4 text-xs font-semibold">{tenants[log.tenant_id] ?? 'Platform'}</td>
                                <td className="py-2 pr-4">{log.actor?.name ?? 'System'} ({log.actor?.email})</td>
                                <td className="py-2 pr-4 font-mono text-xs">{log.event}</td>
                                <td className="py-2 text-xs text-slate-500">{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

