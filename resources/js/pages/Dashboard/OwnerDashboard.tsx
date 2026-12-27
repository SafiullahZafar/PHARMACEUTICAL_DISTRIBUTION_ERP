import { Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Banknote,
    CheckCircle2,
    Landmark,
    Package,
    Receipt,
    ShieldAlert,
    TrendingUp,
    Truck,
    Wallet,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';
import { SharedProps } from '@/types';

interface Props {
    metrics: {
        net_sales: number;
        gross_sales: number;
        sales_returns: number;
        net_cogs: number;
        gross_profit: number;
        gross_margin_pct: number | null;
        operating_expenses: number;
        net_profit: number;
        cash_in_till: number;
        available_cash: number;
        rider_custody: number;
        accounts_receivable: number;
        inventory_value: number;
        total_assets: number;
        accounts_payable: number;
        total_equity: number;
        gl_balanced: boolean;
        journal_count: number;
        stock_qty: { saleable: number; available: number; held: number; in_transit: number };
    };
    expiringLots: Array<{ id: number; batch_number: string; expiry_date: string; product: { name: string; sku: string } }>;
    pendingQuarantineCount: number;
    openDiscrepancies: Array<{ id: number; handover_number: string; discrepancy_amount: string; rider: { name: string } }>;
    activeRecalls: Array<{ id: number; recall_number: string; company_held_qty: string; buyer_outstanding_qty: string; lot: { batch_number: string; product: { name: string } } }>;
    recentOrders: Array<{ id: number; order_number: string; status: string; grand_total: string; customer: { name: string } }>;
}

// KPI accent colours (top border stripe)
const kpiAccents = [
    '#FFB599', '#ff9470', '#ff7347', '#e85a2d',
    '#c44420', '#9e3317', '#7a260f', '#553422',
];

export default function OwnerDashboard({
    metrics,
    expiringLots,
    pendingQuarantineCount,
    openDiscrepancies,
    activeRecalls,
    recentOrders,
}: Props) {
    const { props } = usePage<SharedProps>();
    const currency = props.context.company?.base_currency ?? 'PKR';

    const chartData = [
        { name: 'Net Sales', amount: metrics.net_sales },
        { name: 'COGS', amount: metrics.net_cogs },
        { name: 'Gross Profit', amount: metrics.gross_profit },
        { name: 'Expenses', amount: metrics.operating_expenses },
        { name: 'Net Profit', amount: metrics.net_profit },
    ];

    const kpis = [
        { label: 'Posted Net Sales',     value: metrics.net_sales,            href: '/sales/invoices',          sub: `Gross ${metrics.gross_sales} · Returns ${metrics.sales_returns}`, icon: Receipt },
        { label: 'Gross Profit',         value: metrics.gross_profit,          href: '/accounting/ledger',       sub: metrics.gross_margin_pct !== null ? `Margin: ${metrics.gross_margin_pct}%` : 'Margin: N/A',          icon: TrendingUp },
        { label: 'Net Profit',           value: metrics.net_profit,            href: '/accounting/ledger',       sub: `Operating Exp: ${metrics.operating_expenses}`, icon: Landmark },
        { label: 'Receivables (AR)',     value: metrics.accounts_receivable,   href: '/sales/invoices',          sub: 'Open customer balances',                       icon: Wallet },
        { label: 'Available Cash (Till)',value: metrics.available_cash,        href: '/treasury/rider-custody',  sub: `Payables (AP): ${metrics.accounts_payable}`,   icon: Banknote },
        { label: 'Rider Cash Custody',   value: metrics.rider_custody,         href: '/treasury/rider-custody',  sub: 'Pending cashier handover',                     icon: Truck },
        { label: 'Inventory Value',      value: metrics.inventory_value,       href: '/inventory',               sub: `Avail: ${metrics.stock_qty.available} · Held: ${metrics.stock_qty.held}`, icon: Package },
        { label: 'Total Assets',         value: metrics.total_assets,          href: '/accounting/ledger',       sub: `Total Equity: ${metrics.total_equity}`,        icon: CheckCircle2 },
    ];

    return (
        <AppLayout title="Owner Command Center">
            {/* Info bar */}
            <div
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.3)' }}
            >
                <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: '#8c5537' }}>
                    <span>Platform: <strong style={{ color: '#111111' }}>RxPulse</strong></span>
                    <span>Currency: <strong style={{ color: '#111111' }}>{currency}</strong></span>
                    <span>Timezone: <strong style={{ color: '#111111' }}>{props.context.company?.timezone}</strong></span>
                </div>
                <div
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                    style={
                        metrics.gl_balanced
                            ? { border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#14532d' }
                            : { border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }
                    }
                >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{metrics.gl_balanced ? `GL Balanced (${metrics.journal_count} journals)` : 'GL Out of Balance'}</span>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((kpi, i) => {
                    const Icon = kpi.icon;
                    return (
                        <Link
                            key={kpi.label}
                            href={kpi.href}
                            className="group rounded-2xl border-t-4 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            style={{
                                background: 'white',
                                border: '1px solid rgba(255,181,153,0.25)',
                                borderTopColor: kpiAccents[i % kpiAccents.length],
                                borderTopWidth: '4px',
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold" style={{ color: '#8c5537' }}>{kpi.label}</span>
                                <span
                                    className="flex h-7 w-7 items-center justify-center rounded-lg transition"
                                    style={{ background: '#fff5f0', color: '#FFB599' }}
                                >
                                    <Icon className="h-4 w-4" />
                                </span>
                            </div>
                            <div className="mt-2.5 flex items-baseline justify-between">
                                <div className="text-xl font-bold tracking-tight" style={{ color: '#111111' }}>
                                    <Money amount={kpi.value} currency={currency} />
                                </div>
                                <ArrowUpRight className="h-4 w-4 transition" style={{ color: 'rgba(255,181,153,0.4)' }} />
                            </div>
                            <div className="mt-1.5 text-[11px]" style={{ color: '#8c5537' }}>{kpi.sub}</div>
                        </Link>
                    );
                })}
            </div>

            {/* Chart + Exceptions */}
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {/* Bar chart */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>
                            Posted Profitability Breakdown ({currency})
                        </h2>
                        <Link href="/accounting/ledger" className="text-xs font-semibold" style={{ color: '#FFB599' }}>
                            Open General Ledger
                        </Link>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,181,153,0.2)" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#8c5537' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: '#8c5537' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,181,153,0.08)' }}
                                    contentStyle={{ borderRadius: 12, border: '1px solid rgba(255,181,153,0.3)', background: 'white', color: '#111111' }}
                                />
                                <Bar dataKey="amount" fill="#FFB599" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Exceptions panel */}
                <div
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Operational Exceptions</h2>

                    {pendingQuarantineCount > 0 && (
                        <Link
                            href="/quality/release"
                            className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition"
                            style={{ border: '1px solid #fde68a', background: '#fffbeb', color: '#78350f' }}
                        >
                            <span>{pendingQuarantineCount} GRN(s) awaiting QA Release</span>
                            <span className="font-semibold underline">Review</span>
                        </Link>
                    )}

                    {openDiscrepancies.map((d) => (
                        <Link
                            key={d.id}
                            href="/treasury/rider-custody"
                            className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition"
                            style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                        >
                            <span className="flex items-center gap-1.5">
                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                {d.rider?.name}: Short <Money amount={d.discrepancy_amount} currency={currency} />
                            </span>
                            <span className="font-semibold underline">Resolve</span>
                        </Link>
                    ))}

                    {activeRecalls.map((r) => (
                        <Link
                            key={r.id}
                            href="/recalls"
                            className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition"
                            style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                        >
                            <span className="flex items-center gap-1.5">
                                <ShieldAlert className="h-4 w-4 shrink-0" />
                                Recall {r.recall_number} ({r.lot?.batch_number})
                            </span>
                            <span className="font-semibold">{r.buyer_outstanding_qty} at buyers</span>
                        </Link>
                    ))}

                    <div>
                        <div className="mb-2 text-xs font-semibold" style={{ color: '#3d261a' }}>
                            Approaching Expiry (Next 150 Days)
                        </div>
                        {expiringLots.length === 0 ? (
                            <p
                                className="rounded-xl p-3 text-center text-xs"
                                style={{ border: '1px dashed rgba(255,181,153,0.4)', color: '#8c5537' }}
                            >
                                No lots approaching expiry.
                            </p>
                        ) : (
                            <ul className="space-y-1.5 text-xs">
                                {expiringLots.map((lot) => (
                                    <li
                                        key={lot.id}
                                        className="flex items-center justify-between rounded-xl px-3 py-2"
                                        style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                                    >
                                        <Link href={`/lots/${lot.id}`} className="font-semibold" style={{ color: '#c44420' }}>
                                            {lot.product?.name} ({lot.batch_number})
                                        </Link>
                                        <span style={{ color: '#8c5537' }}>{lot.expiry_date}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Orders table */}
            <div
                className="mt-6 rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Recent Sales Orders</h2>
                    <Link
                        href="/sales/orders/create"
                        className="rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        + New Order
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Order #</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Customer</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Status</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: '#8c5537' }}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map((o) => (
                                <tr
                                    key={o.id}
                                    className="transition"
                                    style={{ borderBottom: '1px solid rgba(255,181,153,0.1)' }}
                                >
                                    <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{o.order_number}</td>
                                    <td className="py-3 pr-4" style={{ color: '#3d261a' }}>{o.customer?.name}</td>
                                    <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                                    <td className="py-3 text-right font-medium" style={{ color: '#111111' }}>
                                        <Money amount={o.grand_total} currency={currency} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
