import { Link } from '@inertiajs/react';
import { Building2, KeyRound, Layers, Mail, ScrollText } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function AdminDashboard({ stats, recentLogs }: any) {
    const cards = [
        { label: 'Active Owners',          value: stats.owners_count,    href: '/admin/owners',    icon: Building2  },
        { label: 'Isolated Demos',         value: stats.demos_count,     href: '/admin/demos',     icon: Layers     },
        { label: 'Active Licenses',        value: stats.active_licenses, href: '/admin/licensing', icon: KeyRound   },
        { label: 'Messages Sent',          value: stats.messages_sent,   href: '/admin/messages',  icon: Mail       },
        { label: 'Login Events',           value: stats.recent_logins,   href: '/admin/logs',      icon: ScrollText },
    ];

    return (
        <AppLayout title="Super Admin Overview">
            {/* Stat tiles */}
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <Link
                            key={c.label}
                            href={c.href}
                            className="flex flex-col gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5"
                            style={{
                                ...card,
                                boxShadow: '0 1px 3px rgba(255,115,71,0.06)',
                                borderTop: '3px solid #FFB599',
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: '#8c5537' }}>
                                    {c.label}
                                </span>
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: 'rgba(255,181,153,0.12)', color: '#FFB599' }}>
                                    <Icon className="h-4 w-4" />
                                </span>
                            </div>
                            <div className="text-2xl font-bold" style={{ color: '#111111' }}>{c.value}</div>
                        </Link>
                    );
                })}
            </div>

            {/* Recent activity */}
            <div className="mt-5 rounded-2xl p-5 shadow-sm" style={card}>
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Recent Platform Activity</h2>
                    <Link href="/admin/logs" className="text-xs font-semibold hover:underline" style={{ color: '#FFB599' }}>
                        View all logs
                    </Link>
                </div>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Time</th>
                            <th className="py-2 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Actor</th>
                            <th className="py-2 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Event</th>
                            <th className="py-2 text-xs font-semibold uppercase tracking-wider" style={thStyle}>IP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentLogs.map((log: any) => (
                            <tr key={log.id} style={rowB}>
                                <td className="py-2.5 pr-4 text-xs" style={{ color: '#8c5537' }}>{log.created_at}</td>
                                <td className="py-2.5 pr-4" style={{ color: '#3d261a' }}>{log.actor?.name ?? 'System'} <span style={{ color: '#8c5537' }}>({log.actor?.email})</span></td>
                                <td className="py-2.5 pr-4 font-mono text-xs" style={{ color: '#c44420' }}>{log.event}</td>
                                <td className="py-2.5 text-xs" style={{ color: '#8c5537' }}>{log.ip_address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}
