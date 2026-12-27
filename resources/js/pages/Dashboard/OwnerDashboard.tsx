import { Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowUpRight,
    Banknote,
    CheckCircle2,
    ClipboardList,
    Landmark,
    Package,
    Receipt,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Truck,
    TrendingUp,
    Wallet,
    Activity,
    Scale,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Money, formatMoney } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';
import { SharedProps } from '@/types';

/* ─── Types ─────────────────────────────────────────────── */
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
        bank_cash: number;
        available_cash: number;
        rider_custody: number;
        accounts_receivable: number;
        inventory_value: number;
        inventory_saleable_value: number;
        inventory_quarantine_value: number;
        inventory_transit_value: number;
        total_assets: number;
        accounts_payable: number;
        grni: number;
        total_liabilities: number;
        total_equity: number;
        gl_balanced: boolean;
        journal_count: number;
        stock_qty: { saleable: number; available: number; held: number; in_transit: number };
    };
    expiringLots: Array<{
        id: number;
        batch_number: string;
        expiry_date: string;
        product: { name: string; sku: string };
    }>;
    pendingQuarantineCount: number;
    openDiscrepancies: Array<{
        id: number;
        handover_number: string;
        discrepancy_amount: string;
        rider: { name: string };
    }>;
    activeRecalls: Array<{
        id: number;
        recall_number: string;
        company_held_qty: string;
        buyer_outstanding_qty: string;
        lot: { batch_number: string; product: { name: string } };
    }>;
    recentOrders: Array<{
        id: number;
        order_number: string;
        status: string;
        grand_total: string;
        customer: { name: string };
    }>;
    overdueInvoices: Array<{
        id: number;
        invoice_number: string;
        invoice_date: string;
        status: string;
        grand_total: string;
        amount_paid: string;
        amount_credited: string;
        customer: { name: string };
    }>;
}

/* ─── Shared style tokens ────────────────────────────────── */
const card = {
    background: 'white',
    border: '1px solid rgba(255,181,153,0.25)',
} as const;

const th = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

/* ─── Stat tile ─────────────────────────────────────────── */
function StatTile({
    label, value, sub, href, icon: Icon, accent, currency,
}: {
    label: string;
    value: number;
    sub: string;
    href: string;
    icon: React.ElementType;
    accent: string;
    currency: string;
}) {
    return (
        <Link
            href={href}
            className="group flex flex-col justify-between rounded-2xl p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            style={{ ...card, borderTop: `4px solid ${accent}` }}
        >
            <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: '#8c5537' }}>
                    {label}
                </span>
                <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg"
                    style={{ background: '#fff5f0', color: accent }}
                >
                    <Icon className="h-4 w-4" />
                </span>
            </div>
            <div className="mt-3">
                <div className="text-xl font-bold tracking-tight" style={{ color: '#111111' }}>
                    <Money amount={value} currency={currency} />
                </div>
                <div className="mt-1 flex items-center justify-between">
                    <span className="text-[11px]" style={{ color: '#8c5537' }}>{sub}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'rgba(255,181,153,0.5)' }} />
                </div>
            </div>
        </Link>
    );
}

/* ─── Section header ─────────────────────────────────────── */
function SectionHead({ title, linkHref, linkLabel }: { title: string; linkHref?: string; linkLabel?: string }) {
    return (
        <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold" style={{ color: '#111111' }}>{title}</h2>
            {linkHref && (
                <Link href={linkHref} className="text-xs font-semibold transition hover:underline" style={{ color: '#FFB599' }}>
                    {linkLabel ?? 'View all'}
                </Link>
            )}
        </div>
    );
}

/* ─── Custom donut label ─────────────────────────────────── */
function DonutLabel({ cx, cy, label, value }: any) {
    return (
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" style={{ fontSize: 11, fill: '#3d261a', fontWeight: 600 }}>
            <tspan x={cx} dy="-0.4em">{label}</tspan>
            <tspan x={cx} dy="1.4em" style={{ fontSize: 13, fill: '#111111' }}>{value}</tspan>
        </text>
    );
}

/* ─── Main component ─────────────────────────────────────── */
export default function OwnerDashboard({
    metrics,
    expiringLots,
    pendingQuarantineCount,
    openDiscrepancies,
    activeRecalls,
    recentOrders,
    overdueInvoices,
}: Props) {
    const { props } = usePage<SharedProps>();
    const currency = props.context.company?.base_currency ?? 'PKR';

    /* ---- KPI rows ---- */
    const financialKpis = [
        { label: 'Net Sales',       value: metrics.net_sales,          href: '/sales/invoices',         sub: `Returns ${metrics.sales_returns}`,                               icon: Receipt,     accent: '#FFB599' },
        { label: 'Gross Profit',    value: metrics.gross_profit,       href: '/accounting/ledger',      sub: metrics.gross_margin_pct != null ? `Margin ${metrics.gross_margin_pct}%` : 'No margin data', icon: TrendingUp,  accent: '#ff9470' },
        { label: 'Net Profit',      value: metrics.net_profit,         href: '/accounting/ledger',      sub: `Expenses: ${formatMoney(metrics.operating_expenses, currency)}`,  icon: Landmark,    accent: '#ff7347' },
        { label: 'Receivables (AR)',value: metrics.accounts_receivable,href: '/sales/invoices',         sub: 'Open customer balances',                                         icon: Wallet,      accent: '#e85a2d' },
    ];

    const cashKpis = [
        { label: 'Cash in Till',    value: metrics.cash_in_till,       href: '/treasury/rider-custody', sub: `Bank: ${formatMoney(metrics.bank_cash, currency)}`,               icon: Banknote,    accent: '#c44420' },
        { label: 'Rider Custody',   value: metrics.rider_custody,      href: '/treasury/rider-custody', sub: 'Pending handover',                                               icon: Truck,       accent: '#9e3317' },
        { label: 'Payables (AP)',   value: metrics.accounts_payable,   href: '/payables/bills',         sub: `GRNI: ${formatMoney(metrics.grni, currency)}`,                   icon: ClipboardList,accent: '#7a260f' },
        { label: 'Total Equity',    value: metrics.total_equity,       href: '/accounting/ledger',      sub: `Liabilities: ${formatMoney(metrics.total_liabilities, currency)}`,icon: Scale,      accent: '#553422' },
    ];

    /* ---- Profitability bar chart ---- */
    const profitData = [
        { name: 'Gross Sales', v: metrics.gross_sales },
        { name: 'Net Sales',   v: metrics.net_sales },
        { name: 'COGS',        v: metrics.net_cogs },
        { name: 'Gross Profit',v: metrics.gross_profit },
        { name: 'Expenses',    v: metrics.operating_expenses },
        { name: 'Net Profit',  v: metrics.net_profit },
    ];
    const barColors = ['#FFB599', '#ff9470', '#e85a2d', '#c44420', '#7a260f', '#3d261a'];

    /* ---- Stock donut ---- */
    const stockPie = [
        { name: 'Saleable',   value: metrics.stock_qty.saleable,   color: '#FFB599' },
        { name: 'Available',  value: metrics.stock_qty.available,  color: '#ff7347' },
        { name: 'Held/QA',    value: metrics.stock_qty.held,       color: '#fde68a' },
        { name: 'In Transit', value: metrics.stock_qty.in_transit, color: '#93c5fd' },
    ].filter(d => d.value > 0);

    const totalStockQty =
        metrics.stock_qty.saleable + metrics.stock_qty.held + metrics.stock_qty.in_transit;

    /* ---- Exception count badge ---- */
    const exceptionCount = pendingQuarantineCount + openDiscrepancies.length + activeRecalls.length;

    return (
        <AppLayout title="Owner Command Center">

            {/* ══ SYSTEM STATUS BAR ══════════════════════════════════ */}
            <div
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.3)' }}
            >
                <div className="flex flex-wrap items-center gap-5 text-xs" style={{ color: '#8c5537' }}>
                    <span>Platform: <strong style={{ color: '#111111' }}>RxPulse</strong></span>
                    <span>Currency: <strong style={{ color: '#111111' }}>{currency}</strong></span>
                    <span>Timezone: <strong style={{ color: '#111111' }}>{props.context.company?.timezone}</strong></span>
                    <span>
                        Total Assets:{' '}
                        <strong style={{ color: '#111111' }}>
                            <Money amount={metrics.total_assets} currency={currency} />
                        </strong>
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {exceptionCount > 0 && (
                        <span
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                            style={{ background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' }}
                        >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {exceptionCount} exception{exceptionCount !== 1 ? 's' : ''} need attention
                        </span>
                    )}
                    <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                        style={
                            metrics.gl_balanced
                                ? { background: '#f0fdf4', color: '#14532d', border: '1px solid #bbf7d0' }
                                : { background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' }
                        }
                    >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {metrics.gl_balanced
                            ? `GL Balanced · ${metrics.journal_count} journals`
                            : 'GL Out of Balance'}
                    </span>
                </div>
            </div>

            {/* ══ ROW 1 — FINANCIAL KPIs ══════════════════════════════ */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {financialKpis.map(k => (
                    <StatTile key={k.label} {...k} currency={currency} />
                ))}
            </div>

            {/* ══ ROW 2 — CASH / BALANCE SHEET KPIs ══════════════════ */}
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {cashKpis.map(k => (
                    <StatTile key={k.label} {...k} currency={currency} />
                ))}
            </div>

            {/* ══ ROW 3 — CHARTS ══════════════════════════════════════ */}
            <div className="mt-5 grid gap-5 lg:grid-cols-3">

                {/* Profitability bar */}
                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <SectionHead title={`Profitability Breakdown (${currency})`} linkHref="/accounting/ledger" linkLabel="Open Ledger" />
                    <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={profitData} barCategoryGap="30%">
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,181,153,0.15)" vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 10, fill: '#8c5537' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 10, fill: '#8c5537' }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,181,153,0.07)' }}
                                    contentStyle={{
                                        borderRadius: 12,
                                        border: '1px solid rgba(255,181,153,0.3)',
                                        background: 'white',
                                        color: '#111111',
                                        fontSize: 12,
                                    }}
                                    formatter={(v: number) => [formatMoney(v, currency), 'Amount']}
                                />
                                <Bar dataKey="v" radius={[6, 6, 0, 0]}>
                                    {profitData.map((_, i) => (
                                        <Cell key={i} fill={barColors[i % barColors.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Stock donut */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <SectionHead title="Stock Position (Units)" linkHref="/inventory" linkLabel="Inventory" />
                    <div className="relative h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stockPie}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={52}
                                    outerRadius={76}
                                    dataKey="value"
                                    paddingAngle={3}
                                >
                                    {stockPie.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: 10,
                                        border: '1px solid rgba(255,181,153,0.3)',
                                        background: 'white',
                                        fontSize: 11,
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Centre label */}
                        <div
                            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
                            style={{ color: '#111111' }}
                        >
                            <span className="text-xl font-bold">{totalStockQty.toLocaleString()}</span>
                            <span className="text-[10px]" style={{ color: '#8c5537' }}>total units</span>
                        </div>
                    </div>
                    {/* Legend */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                        {stockPie.map(d => (
                            <div key={d.name} className="flex items-center gap-1.5 text-xs" style={{ color: '#3d261a' }}>
                                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
                                <span className="truncate">{d.name}</span>
                                <span className="ml-auto font-semibold tabular-nums" style={{ color: '#111111' }}>
                                    {d.value.toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                    {/* Inventory value sub-row */}
                    <div
                        className="mt-3 grid grid-cols-3 gap-1 rounded-xl p-2.5 text-center text-[10px]"
                        style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.2)' }}
                    >
                        <div>
                            <div style={{ color: '#8c5537' }}>Saleable</div>
                            <div className="font-bold" style={{ color: '#c44420' }}>
                                <Money amount={metrics.inventory_saleable_value} currency={currency} />
                            </div>
                        </div>
                        <div>
                            <div style={{ color: '#8c5537' }}>QA Hold</div>
                            <div className="font-bold" style={{ color: '#78350f' }}>
                                <Money amount={metrics.inventory_quarantine_value} currency={currency} />
                            </div>
                        </div>
                        <div>
                            <div style={{ color: '#8c5537' }}>Transit</div>
                            <div className="font-bold" style={{ color: '#1e3a5f' }}>
                                <Money amount={metrics.inventory_transit_value} currency={currency} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ══ ROW 4 — ORDERS + OVERDUE INVOICES ═══════════════════ */}
            <div className="mt-5 grid gap-5 lg:grid-cols-2">

                {/* Recent orders */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Recent Sales Orders</h2>
                        <Link
                            href="/sales/orders/create"
                            className="rounded-xl px-3 py-1.5 text-xs font-semibold transition"
                            style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}
                        >
                            + New Order
                        </Link>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Order #</th>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Customer</th>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Status</th>
                                <th className="py-2 text-right text-xs font-semibold uppercase tracking-wider" style={th}>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map(o => (
                                <tr key={o.id} style={rowB}>
                                    <td className="py-2.5 pr-3 font-semibold" style={{ color: '#111111' }}>{o.order_number}</td>
                                    <td className="py-2.5 pr-3 text-xs" style={{ color: '#3d261a' }}>{o.customer?.name}</td>
                                    <td className="py-2.5 pr-3"><StatusBadge status={o.status} /></td>
                                    <td className="py-2.5 text-right tabular-nums" style={{ color: '#111111' }}>
                                        <Money amount={o.grand_total} currency={currency} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <Link
                        href="/sales/orders"
                        className="mt-3 block text-center text-xs font-semibold transition hover:underline"
                        style={{ color: '#FFB599' }}
                    >
                        View all orders →
                    </Link>
                </div>

                {/* Overdue / open invoices */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <SectionHead title="Open & Overdue Invoices" linkHref="/sales/invoices" linkLabel="All invoices" />
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Invoice #</th>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Customer</th>
                                <th className="py-2 pr-3 text-xs font-semibold uppercase tracking-wider" style={th}>Status</th>
                                <th className="py-2 text-right text-xs font-semibold uppercase tracking-wider" style={th}>Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {overdueInvoices.map(inv => {
                                const bal =
                                    Number(inv.grand_total) -
                                    Number(inv.amount_paid) -
                                    Number(inv.amount_credited);
                                return (
                                    <tr key={inv.id} style={rowB}>
                                        <td className="py-2.5 pr-3 font-semibold">
                                            <Link
                                                href={`/sales/invoices/${inv.id}`}
                                                className="hover:underline"
                                                style={{ color: '#c44420' }}
                                            >
                                                {inv.invoice_number}
                                            </Link>
                                        </td>
                                        <td className="py-2.5 pr-3 text-xs" style={{ color: '#3d261a' }}>{inv.customer?.name}</td>
                                        <td className="py-2.5 pr-3"><StatusBadge status={inv.status} /></td>
                                        <td className="py-2.5 text-right font-semibold tabular-nums" style={{ color: '#dc2626' }}>
                                            <Money amount={bal} currency={currency} />
                                        </td>
                                    </tr>
                                );
                            })}
                            {overdueInvoices.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="py-6 text-center text-xs"
                                        style={{ color: '#8c5537' }}
                                    >
                                        No open invoices 🎉
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ══ ROW 5 — EXCEPTIONS + EXPIRY ═════════════════════════ */}
            <div className="mt-5 grid gap-5 lg:grid-cols-3">

                {/* Operational exceptions */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <div className="mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4" style={{ color: '#FFB599' }} />
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Operational Exceptions</h2>
                        {exceptionCount > 0 && (
                            <span
                                className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold"
                                style={{ background: '#fef2f2', color: '#dc2626' }}
                            >
                                {exceptionCount}
                            </span>
                        )}
                    </div>

                    <div className="space-y-2">
                        {pendingQuarantineCount > 0 && (
                            <Link
                                href="/quality/release"
                                className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition hover:opacity-90"
                                style={{ border: '1px solid #fde68a', background: '#fffbeb', color: '#78350f' }}
                            >
                                <span className="flex items-center gap-1.5">
                                    <ShieldCheck className="h-4 w-4 shrink-0" />
                                    {pendingQuarantineCount} GRN(s) in QA Queue
                                </span>
                                <span className="font-semibold underline">Review</span>
                            </Link>
                        )}

                        {openDiscrepancies.map(d => (
                            <Link
                                key={d.id}
                                href="/treasury/rider-custody"
                                className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition hover:opacity-90"
                                style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                            >
                                <span className="flex items-center gap-1.5">
                                    <AlertTriangle className="h-4 w-4 shrink-0" />
                                    {d.rider?.name}: short{' '}
                                    <Money amount={d.discrepancy_amount} currency={currency} />
                                </span>
                                <span className="font-semibold underline">Resolve</span>
                            </Link>
                        ))}

                        {activeRecalls.map(r => (
                            <Link
                                key={r.id}
                                href="/recalls"
                                className="flex items-center justify-between rounded-xl p-3 text-xs font-medium transition hover:opacity-90"
                                style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                            >
                                <span className="flex items-center gap-1.5">
                                    <ShieldAlert className="h-4 w-4 shrink-0" />
                                    Recall {r.recall_number}
                                </span>
                                <span className="font-semibold">{r.buyer_outstanding_qty} at buyers</span>
                            </Link>
                        ))}

                        {exceptionCount === 0 && (
                            <div
                                className="rounded-xl p-4 text-center text-xs"
                                style={{ border: '1px dashed rgba(255,181,153,0.35)', color: '#8c5537' }}
                            >
                                All clear — no open exceptions ✓
                            </div>
                        )}
                    </div>
                </div>

                {/* Expiring lots */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <SectionHead title="Expiring Lots (Next 150 Days)" linkHref="/lots" linkLabel="All lots" />
                    {expiringLots.length === 0 ? (
                        <div
                            className="rounded-xl p-4 text-center text-xs"
                            style={{ border: '1px dashed rgba(255,181,153,0.35)', color: '#8c5537' }}
                        >
                            No lots approaching expiry ✓
                        </div>
                    ) : (
                        <div className="space-y-1.5">
                            {expiringLots.map(lot => (
                                <div
                                    key={lot.id}
                                    className="flex items-center justify-between rounded-xl px-3 py-2 text-xs"
                                    style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.2)' }}
                                >
                                    <div>
                                        <Link
                                            href={`/lots/${lot.id}`}
                                            className="font-semibold hover:underline"
                                            style={{ color: '#c44420' }}
                                        >
                                            {lot.product?.name}
                                        </Link>
                                        <div style={{ color: '#8c5537' }}>Batch: {lot.batch_number}</div>
                                    </div>
                                    <div
                                        className="rounded-lg px-2 py-1 text-[10px] font-bold tabular-nums"
                                        style={{ background: 'rgba(255,181,153,0.2)', color: '#7a260f' }}
                                    >
                                        {lot.expiry_date}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick links / system summary */}
                <div className="rounded-2xl p-5 shadow-sm" style={card}>
                    <div className="mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4" style={{ color: '#FFB599' }} />
                        <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Quick Actions</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {[
                            { label: 'New Order',      href: '/sales/orders/create',    icon: Receipt },
                            { label: 'Receive GRN',    href: '/receiving',              icon: Package },
                            { label: 'QA Release',     href: '/quality/release',        icon: ShieldCheck },
                            { label: 'Dispatch',       href: '/dispatch',               icon: Truck },
                            { label: 'Handover',       href: '/treasury/rider-custody', icon: Banknote },
                            { label: 'Post Expense',   href: '/expenses',               icon: ClipboardList },
                            { label: 'Lot Register',   href: '/lots',                   icon: Activity },
                            { label: 'Audit Trail',    href: '/ops/audit-trail',        icon: RotateCcw },
                        ].map(({ label, href, icon: Icon }) => (
                            <Link
                                key={label}
                                href={href}
                                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition hover:opacity-90"
                                style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.3)', color: '#3d261a' }}
                            >
                                <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: '#FFB599' }} />
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* Recall summary strip */}
                    {activeRecalls.length > 0 && (
                        <div
                            className="mt-3 rounded-xl p-3 text-xs"
                            style={{ background: '#fef2f2', border: '1px solid #fecaca' }}
                        >
                            <div className="mb-1.5 flex items-center gap-1.5 font-bold" style={{ color: '#7f1d1d' }}>
                                <ShieldAlert className="h-3.5 w-3.5" /> Active Recalls
                            </div>
                            {activeRecalls.map(r => (
                                <div key={r.id} className="flex justify-between" style={{ color: '#7f1d1d' }}>
                                    <span>{r.lot?.product?.name} · {r.lot?.batch_number}</span>
                                    <span className="font-semibold">{r.buyer_outstanding_qty} out</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </AppLayout>
    );
}
