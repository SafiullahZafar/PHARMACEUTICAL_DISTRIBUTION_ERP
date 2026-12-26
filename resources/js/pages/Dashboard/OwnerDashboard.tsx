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
        { label: 'Posted Net Sales', value: metrics.net_sales, href: '/sales/invoices', sub: `Gross ${metrics.gross_sales} · Returns ${metrics.sales_returns}`, icon: Receipt, accent: 'border-t-teal-500' },
        { label: 'Gross Profit', value: metrics.gross_profit, href: '/accounting/ledger', sub: metrics.gross_margin_pct !== null ? `Margin: ${metrics.gross_margin_pct}%` : 'Margin: N/A', icon: TrendingUp, accent: 'border-t-emerald-500' },
        { label: 'Net Profit', value: metrics.net_profit, href: '/accounting/ledger', sub: `Operating Exp: ${metrics.operating_expenses}`, icon: Landmark, accent: 'border-t-sky-500' },
        { label: 'Receivables (AR)', value: metrics.accounts_receivable, href: '/sales/invoices', sub: 'Open customer balances', icon: Wallet, accent: 'border-t-amber-500' },
        { label: 'Available Cash (Till)', value: metrics.available_cash, href: '/treasury/rider-custody', sub: `Payables (AP): ${metrics.accounts_payable}`, icon: Banknote, accent: 'border-t-teal-600' },
        { label: 'Rider Cash Custody', value: metrics.rider_custody, href: '/treasury/rider-custody', sub: 'Pending cashier handover', icon: Truck, accent: 'border-t-indigo-500' },
        { label: 'Inventory Value', value: metrics.inventory_value, href: '/inventory', sub: `Avail: ${metrics.stock_qty.available} · Held: ${metrics.stock_qty.held}`, icon: Package, accent: 'border-t-cyan-500' },
        { label: 'Total Assets', value: metrics.total_assets, href: '/accounting/ledger', sub: `Total Equity: ${metrics.total_equity}`, icon: CheckCircle2, accent: 'border-t-slate-700' },
    ];

    return (
        <AppLayout title="Owner Command Center">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-2xs">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                            <span>
                                Platform: <strong className="text-slate-900">RxPulse</strong>
                            </span>
                            <span>
                                Currency: <strong className="text-slate-900">{currency}</strong>
                            </span>
                            <span>
                                Timezone: <strong className="text-slate-900">{props.context.company?.timezone}</strong>
                            </span>
                        </div>
                            <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${metrics.gl_balanced
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                                }`}>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{metrics.gl_balanced ? `GL Balanced (${metrics.journal_count} journals)` : 'GL Out of Balance'}</span>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {kpis.map((kpi) => {
                                const Icon = kpi.icon;
                                return (
                                    <Link
                                        key={kpi.label}
                                        href={kpi.href}
                                        className={`group rounded-2xl border border-slate-200/80 border-t-4 ${kpi.accent} bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-teal-50 group-hover:text-teal-700">
                                                <Icon className="h-4 w-4" />
                                            </span>
                                        </div>
                                        <div className="mt-2.5 flex items-baseline justify-between">
                                            <div className="text-xl font-bold tracking-tight text-slate-900">
                                                <Money amount={kpi.value} currency={currency} />
                                            </div>
                                            <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-teal-600" />
                                        </div>
                                        <div className="mt-1.5 text-[11px] text-slate-500">{kpi.sub}</div>
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="mt-6 grid gap-6 lg:grid-cols-3">
                                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs lg:col-span-2">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="text-sm font-bold text-slate-900">Posted Profitability Breakdown ({currency})</h2>
                                        <Link href="/accounting/ledger" className="text-xs font-semibold text-teal-700 hover:underline">
                                            Open General Ledger
                                        </Link>
                                    </div>
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                                                <Bar dataKey="amount" fill="#0d9488" radius={[8, 8, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                                        <h2 className="text-sm font-bold text-slate-900">Operational Exceptions</h2>

                                        {pendingQuarantineCount > 0 && (
                                                <Link href="/quality/release" className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900 transition hover:bg-amber-100/70">
                                                    <span>{pendingQuarantineCount} GRN(s) awaiting QA Release</span>
                                                    <span className="font-semibold underline">Review</span>
                                                </Link>
                    )}

                                                {openDiscrepancies.map((d) => (
                                                        <Link key={d.id} href="/treasury/rider-custody" className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900 transition hover:bg-rose-100/70">
                                                            <span className="flex items-center gap-1.5">
                                                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                                                {d.rider?.name}: Short <Money amount={d.discrepancy_amount} currency={currency} />
                                                            </span>
                                                            <span className="font-semibold underline">Resolve</span>
                                                        </Link>
                    ))}

                                                        {activeRecalls.map((r) => (
                                                                <Link key={r.id} href="/recalls" className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900 transition hover:bg-rose-100/70">
                                                                    <span className="flex items-center gap-1.5">
                                                                        <ShieldAlert className="h-4 w-4 shrink-0" />
                                                                        Recall {r.recall_number} ({r.lot?.batch_number})
                                                                    </span>
                                                                    <span className="font-semibold">{r.buyer_outstanding_qty} at buyers</span>
                                                                </Link>
                    ))}

                                                                <div>
                                                                    <div className="mb-2 text-xs font-semibold text-slate-600">Approaching Expiry (Next 150 Days)</div>
                                                                    {expiringLots.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400">
                                No lots approaching expiry.
                            </p>
                                                                    ) : (
                                                                        <ul className="space-y-1.5 text-xs">
                                                                            {expiringLots.map((lot) => (
                                                                                        <li key={lot.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2">
                                                                                            <Link href={`/lots/${lot.id}`} className="font-semibold text-teal-700 hover:underline">
                                                                                                {lot.product?.name} ({lot.batch_number})
                                                                                            </Link>
                                                                                            <span className="text-slate-500">{lot.expiry_date}</span>
                                                                                        </li>
                                ))}
                                                                                    </ul>
                        )}
                                                                                </div>
                </div>
            </div>

                                                                            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                                                                                <div className="mb-4 flex items-center justify-between">
                                                                                    <h2 className="text-sm font-bold text-slate-900">Recent Sales Orders</h2>
                                                                                    <Link href="/sales/orders/create" className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-teal-700">
                                                                                        + New Order
                                                                                    </Link>
                                                                                </div>
                                                                                <div className="overflow-x-auto">
                                                                                    <table className="w-full text-left text-sm">
                                                                                            <thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                                                                                                <tr>
                                                                                                    <th className="py-2.5 pr-4">Order #</th>
                                                                                                    <th className="py-2.5 pr-4">Customer</th>
                                                                                                    <th className="py-2.5 pr-4">Status</th>
                                                                                                    <th className="py-2.5 text-right">Total</th>
                                                                                                </tr>
                                                                                            </thead>
                                                                                            <tbody className="divide-y divide-slate-100">
                                                                                                {recentOrders.map((o) => (
                                                                                                        <tr key={o.id} className="hover:bg-slate-50/80">
                                                                                                            <td className="py-3 pr-4 font-semibold text-slate-900">{o.order_number}</td>
                                                                                                            <td className="py-3 pr-4 text-slate-700">{o.customer?.name}</td>
                                                                                                            <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                                                                                                            <td className="py-3 text-right font-medium"><Money amount={o.grand_total} currency={currency} /></td>
                                                                                                        </tr>
                            ))}
                                                                                                    </tbody>
                    </table>
                                                                                        </div>
                                                                                </div>
                                                                            </AppLayout>
                                                                            );
}
