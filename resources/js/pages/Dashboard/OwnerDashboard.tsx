import { Link, usePage } from '@inertiajs/react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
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
        { label: 'Posted Net Sales', value: metrics.net_sales, href: '/sales/invoices', sub: `Gross: ${metrics.gross_sales} | Returns: ${metrics.sales_returns}` },
        { label: 'Gross Profit', value: metrics.gross_profit, href: '/accounting/ledger', sub: metrics.gross_margin_pct !== null ? `Margin: ${metrics.gross_margin_pct}%` : 'Margin: N/A' },
        { label: 'Net Profit', value: metrics.net_profit, href: '/accounting/ledger', sub: `Expenses: ${metrics.operating_expenses}` },
        { label: 'Receivables (AR)', value: metrics.accounts_receivable, href: '/sales/invoices', sub: 'Open customer invoices' },
        { label: 'Available Cash (Till)', value: metrics.available_cash, href: '/treasury/rider-custody', sub: `Payables: ${metrics.accounts_payable}` },
        { label: 'Rider Cash Custody', value: metrics.rider_custody, href: '/treasury/rider-custody', sub: 'Pending cashier handover' },
        { label: 'Inventory Value', value: metrics.inventory_value, href: '/inventory', sub: `Avail: ${metrics.stock_qty.available} | Held: ${metrics.stock_qty.held}` },
        { label: 'Total Assets', value: metrics.total_assets, href: '/accounting/ledger', sub: `Equity: ${metrics.total_equity}` },
    ];

    return (
        <AppLayout title="Owner Command Center">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                    Reporting Currency: <span className="font-semibold text-slate-800">{currency}</span> · Timezone:{' '}
                    <span className="font-semibold text-slate-800">{props.context.company?.timezone}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{metrics.gl_balanced ? `GL Balanced (${metrics.journal_count} journals)` : 'GL Out of Balance'}</span>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {kpis.map((kpi) => (
                    <Link
                        key={kpi.label}
                        href={kpi.href}
                        className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-teal-500"
                    >
                        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                            <span>{kpi.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-600" />
                        </div>
                        <div className="mt-2 text-xl font-bold text-slate-900">
                            <Money amount={kpi.value} currency={currency} />
                        </div>
                        <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
                    </Link>
                ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {/* Profit & Margin Chart */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900">Posted Profitability Breakdown ({currency})</h2>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="amount" fill="#0d9488" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Exceptions & Alerts */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                    <h2 className="text-sm font-semibold text-slate-900">Operational Exceptions</h2>

                    {pendingQuarantineCount > 0 && (
                        <Link href="/quality/release" className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                            <span>{pendingQuarantineCount} GRN(s) awaiting QA Release</span>
                            <span className="font-semibold underline">Review</span>
                        </Link>
                    )}

                    {openDiscrepancies.map((d) => (
                        <Link key={d.id} href="/treasury/rider-custody" className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                            <span className="flex items-center gap-1.5">
                                <AlertTriangle className="h-4 w-4" />
                                {d.rider?.name}: Short <Money amount={d.discrepancy_amount} currency={currency} />
                            </span>
                            <span className="font-semibold underline">Resolve</span>
                        </Link>
                    ))}

                    {activeRecalls.map((r) => (
                        <Link key={r.id} href="/recalls" className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                            <span className="flex items-center gap-1.5">
                                <ShieldAlert className="h-4 w-4" />
                                Recall {r.recall_number} ({r.lot?.batch_number})
                            </span>
                            <span className="font-semibold">{r.buyer_outstanding_qty} at buyers</span>
                        </Link>
                    ))}

                    <div>
                        <div className="mb-2 text-xs font-semibold text-slate-600">Approaching Expiry (Next 150 Days)</div>
                        {expiringLots.length === 0 ? (
                            <p className="text-xs text-slate-400">No lots approaching expiry.</p>
                        ) : (
                            <ul className="space-y-1.5 text-xs">
                                {expiringLots.map((lot) => (
                                    <li key={lot.id} className="flex items-center justify-between rounded border border-slate-100 px-2.5 py-1.5">
                                        <Link href={`/lots/${lot.id}`} className="font-medium text-teal-700 hover:underline">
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

            {/* Recent Orders */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">Recent Sales Orders</h2>
                    <Link href="/sales/orders/create" className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700">
                        + New Order
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                                <th className="py-2 pr-4">Order #</th>
                                <th className="py-2 pr-4">Customer</th>
                                <th className="py-2 pr-4">Status</th>
                                <th className="py-2 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentOrders.map((o) => (
                                <tr key={o.id}>
                                    <td className="py-2.5 pr-4 font-medium">{o.order_number}</td>
                                    <td className="py-2.5 pr-4">{o.customer?.name}</td>
                                    <td className="py-2.5 pr-4"><StatusBadge status={o.status} /></td>
                                    <td className="py-2.5 text-right"><Money amount={o.grand_total} currency={currency} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

