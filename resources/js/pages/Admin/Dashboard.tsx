import { Link } from '@inertiajs/react';
import { Building2, KeyRound, Layers, Mail, ScrollText } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';

export default function AdminDashboard({ stats, recentLogs }: any) {
    const cards = [
        { label: 'Active Owners', value: stats.owners_count, href: '/admin/owners', icon: Building2 },
        { label: 'Isolated Demos (demo_1+)', value: stats.demos_count, href: '/admin/demos', icon: Layers },
        { label: 'Active Licenses', value: stats.active_licenses, href: '/admin/licensing', icon: KeyRound },
        { label: 'Messages Sent', value: stats.messages_sent, href: '/admin/messages', icon: Mail },
        { label: 'Login Events', value: stats.recent_logins, href: '/admin/logs', icon: ScrollText },
    ];

    return (
        <AppLayout title="RxPulse Super Admin Overview">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <Link key={c.label} href={c.href} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-teal-500">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                                <span>{c.label}</span>
                                <Icon className="h-4 w-4 text-teal-600" />
                            </div>
                            <div className="mt-2 text-2xl font-bold text-slate-900">{c.value}</div>
                        </Link>
                    );
                })}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-bold">Recent Platform Activity & Logins</h2>
                    <Link href="/admin/logs" className="text-xs font-semibold text-teal-700 hover:underline">
                        View All Logs
                    </Link>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Time</th>
                            <th className="py-2">Actor</th>
                            <th className="py-2">Event</th>
                            <th className="py-2">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {recentLogs.map((log: any) => (
                            <tr key={log.id}>
                                <td className="py-2 text-xs text-slate-500">{log.created_at}</td>
                                <td className="py-2">{log.actor?.name ?? 'System'} ({log.actor?.email})</td>
                                <td className="py-2 font-mono text-xs">{log.event}</td>
                                <td className="py-2 text-xs text-slate-500">{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

