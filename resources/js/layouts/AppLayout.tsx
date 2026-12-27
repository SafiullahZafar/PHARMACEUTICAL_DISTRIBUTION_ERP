import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertOctagon,
    Banknote,
    BookOpen,
    Building2,
    CheckSquare,
    ClipboardList,
    FileText,
    LayoutDashboard,
    LogOut,
    LucideIcon,
    Menu,
    Package,
    PackageCheck,
    Receipt,
    RotateCcw,
    Settings,
    ShieldCheck,
    ShoppingCart,
    Truck,
    Users,
    Warehouse,
    X,
} from 'lucide-react';
import { PropsWithChildren, useState } from 'react';
import { RxPulseLogo } from '@/components/RxPulseLogo';
import { t } from '@/i18n/translations';
import { SharedProps } from '@/types';

interface NavItem {
    href: string;
    labelKey: string;
    icon: LucideIcon;
}

const navGroups: Array<{ title: string; items: NavItem[] }> = [
    {
        title: 'Command',
        items: [
            { href: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
        ],
    },
    {
        title: 'Purchasing & QA',
        items: [
            { href: '/receiving', labelKey: 'nav.receiving', icon: PackageCheck },
            { href: '/quality/release', labelKey: 'nav.qa_release', icon: ShieldCheck },
            { href: '/payables/bills', labelKey: 'nav.bills', icon: FileText },
        ],
    },
    {
        title: 'Inventory & Traceability',
        items: [
            { href: '/inventory', labelKey: 'nav.inventory', icon: Warehouse },
            { href: '/lots', labelKey: 'nav.lots', icon: Activity },
            { href: '/recalls', labelKey: 'nav.recalls', icon: AlertOctagon },
        ],
    },
    {
        title: 'Sales & Delivery',
        items: [
            { href: '/sales/orders', labelKey: 'nav.orders', icon: ShoppingCart },
            { href: '/dispatch', labelKey: 'nav.dispatch', icon: Truck },
            { href: '/rider/stops', labelKey: 'nav.rider_stops', icon: CheckSquare },
            { href: '/sales/invoices', labelKey: 'nav.invoices', icon: Receipt },
            { href: '/returns', labelKey: 'nav.returns', icon: RotateCcw },
        ],
    },
    {
        title: 'Treasury & Finance',
        items: [
            { href: '/treasury/rider-custody', labelKey: 'nav.custody', icon: Banknote },
            { href: '/expenses', labelKey: 'nav.expenses', icon: ClipboardList },
            { href: '/accounting/ledger', labelKey: 'nav.ledger', icon: BookOpen },
        ],
    },
    {
        title: 'Masters & Admin',
        items: [
            { href: '/catalog/products', labelKey: 'nav.products', icon: Package },
            { href: '/customers', labelKey: 'nav.customers', icon: Users },
            { href: '/suppliers', labelKey: 'nav.suppliers', icon: Building2 },
            { href: '/settings/company', labelKey: 'nav.settings', icon: Settings },
            { href: '/ops/audit-trail', labelKey: 'nav.audit', icon: Activity },
        ],
    },
];

interface SidebarProps {
    url: string;
    locale: 'en' | 'ur';
    companyName: string;
    user: SharedProps['auth']['user'];
    onClose?: () => void;
}

function SidebarContent({ url, locale, companyName, user, onClose }: SidebarProps) {
    return (
        <div
            className="flex h-full flex-col"
            style={{ background: 'linear-gradient(180deg, #2a1a10 0%, #3d261a 100%)' }}
        >
            {/* ── Logo header ─────────────────────────────── */}
            <div
                className="flex h-16 shrink-0 items-center justify-between px-4"
                style={{ borderBottom: '1px solid rgba(255,181,153,0.15)' }}
            >
                <Link href="/dashboard" className="min-w-0">
                    <RxPulseLogo size="sm" subtitle={companyName} dark />
                </Link>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 transition lg:hidden"
                        style={{ color: '#FFB599' }}
                        aria-label="Close navigation"
                    >
                        <X className="h-5 w-5" />
                    </button>
                )}
            </div>

            {/* ── Scrollable nav ───────────────────────────
                  min-h-0 is required so the flex child can
                  shrink below its content height and scroll. */}
            <nav
                className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4"
                aria-label="Primary Navigation"
                style={{
                    /* Sidebar-specific scrollbar: thin coral on transparent */
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(255,181,153,0.45) transparent',
                }}
            >
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <div
                            className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest"
                            style={{ color: 'rgba(255,181,153,0.45)' }}
                        >
                            {group.title}
                        </div>
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active =
                                    url === item.href ||
                                    (item.href !== '/dashboard' && url.startsWith(item.href));

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={onClose}
                                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all ${
                                            active ? 'shadow-sm' : ''
                                        }`}
                                        style={
                                            active
                                                ? {
                                                      background:
                                                          'linear-gradient(135deg, #FFB599 0%, #ff9470 100%)',
                                                      color: '#111111',
                                                  }
                                                : { color: 'rgba(255,255,255,0.82)' }
                                        }
                                        onMouseEnter={e => {
                                            if (!active) {
                                                (e.currentTarget as HTMLAnchorElement).style.color = '#ffffff';
                                                (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.08)';
                                            }
                                        }}
                                        onMouseLeave={e => {
                                            if (!active) {
                                                (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.82)';
                                                (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                                            }
                                        }}
                                    >
                                        <Icon
                                            className="h-4 w-4 shrink-0"
                                            style={{
                                                color: active
                                                    ? '#111111'
                                                    : 'rgba(255,181,153,0.75)',
                                            }}
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">{t(item.labelKey, locale)}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* ── User info ────────────────────────────────── */}
            <div
                className="shrink-0 px-3 py-3"
                style={{ borderTop: '1px solid rgba(255,181,153,0.15)' }}
            >
                <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
                    <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{
                            background: 'rgba(255,181,153,0.2)',
                            color: '#FFB599',
                            outline: '1px solid rgba(255,181,153,0.3)',
                        }}
                    >
                        {user?.name?.charAt(0) ?? 'U'}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                        <div className="truncate font-semibold" style={{ color: 'rgba(255,255,255,0.9)' }}>
                            {user?.name}
                        </div>
                        <div className="truncate capitalize" style={{ color: 'rgba(255,181,153,0.6)' }}>
                            {user?.role?.replaceAll('_', ' ')}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Sign-out — its own solid block ───────────── */}
            <div
                className="shrink-0 px-3 pb-3"
            >
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition"
                    style={{
                        background: 'rgba(255,181,153,0.12)',
                        border: '1px solid rgba(255,181,153,0.25)',
                        color: 'rgba(255,255,255,0.85)',
                    }}
                    onMouseEnter={e => {
                        const btn = e.currentTarget as HTMLButtonElement;
                        btn.style.background = 'rgba(220,38,38,0.85)';
                        btn.style.border = '1px solid rgba(220,38,38,0.6)';
                        btn.style.color = '#ffffff';
                    }}
                    onMouseLeave={e => {
                        const btn = e.currentTarget as HTMLButtonElement;
                        btn.style.background = 'rgba(255,181,153,0.12)';
                        btn.style.border = '1px solid rgba(255,181,153,0.25)';
                        btn.style.color = 'rgba(255,255,255,0.85)';
                    }}
                >
                    <LogOut className="h-3.5 w-3.5" style={{ color: 'inherit' }} aria-hidden="true" />
                    <span>{t('common.sign_out', locale)}</span>
                </button>
            </div>
        </div>
    );
}

export default function AppLayout({ title, children }: PropsWithChildren<{ title?: string }>) {
    const { props, url } = usePage<SharedProps>();
    const [mobileOpen, setMobileOpen] = useState(false);

    const locale = props.context.locale ?? 'en';
    const rtl = props.context.rtl ?? false;
    const company = props.context.company;
    const branch = props.context.branch;
    const user = props.auth.user;
    const companyName = company?.branding?.display_name ?? company?.name ?? 'Distribution ERP';

    const handleCompanyChange = (companyId: string) => {
        router.post('/context/company', { company_id: Number(companyId) });
    };

    const handleBranchChange = (branchId: string) => {
        router.post('/context/branch', { branch_id: Number(branchId) });
    };

    const toggleLocale = () => {
        router.post('/context/locale', { locale: locale === 'en' ? 'ur' : 'en' });
    };

    return (
        <div dir={rtl ? 'rtl' : 'ltr'} className="flex min-h-screen" style={{ background: '#FFF8F5', color: '#111111' }}>
            {/* Desktop Sidebar */}
            <aside
                className="no-print hidden w-64 shrink-0 lg:flex lg:flex-col"
                style={{ borderRight: '1px solid rgba(255,181,153,0.3)', height: '100vh', position: 'sticky', top: 0 }}
            >
                <SidebarContent url={url} locale={locale} companyName={companyName} user={user} />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileOpen && (
                <div className="no-print fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 backdrop-blur-sm"
                        style={{ background: 'rgba(42,26,16,0.6)' }}
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 w-72 max-w-[85vw]">
                        <SidebarContent
                            url={url}
                            locale={locale}
                            companyName={companyName}
                            user={user}
                            onClose={() => setMobileOpen(false)}
                        />
                    </div>
                </div>
            )}

            {/* Main content */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* ── Top Header ──────────────────────────────────────── */}
                <header
                    className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 px-4 lg:px-6"
                    style={{
                        background: 'rgba(255,252,250,0.95)',
                        borderBottom: '1px solid rgba(255,181,153,0.2)',
                        backdropFilter: 'blur(12px)',
                        WebkitBackdropFilter: 'blur(12px)',
                        boxShadow: '0 1px 0 rgba(255,181,153,0.12)',
                    }}
                >
                    {/* Left — mobile menu + page title */}
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="shrink-0 rounded-xl p-2 transition lg:hidden"
                            style={{ border: '1px solid rgba(255,181,153,0.35)', color: '#7a260f', background: 'white' }}
                            aria-label="Open navigation"
                        >
                            <Menu className="h-4 w-4" />
                        </button>

                        {/* Divider */}
                        <div className="hidden h-6 w-px lg:block" style={{ background: 'rgba(255,181,153,0.3)' }} />

                        {/* Page title breadcrumb */}
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs" style={{ color: '#8c5537' }}>
                                <span className="font-medium" style={{ color: '#FFB599' }}>RxPulse</span>
                                <span style={{ color: 'rgba(255,181,153,0.5)' }}>›</span>
                                <span className="truncate font-semibold" style={{ color: '#111111' }}>
                                    {title ?? 'Dashboard'}
                                </span>
                            </div>
                            <div className="mt-0.5 text-[10px] font-medium" style={{ color: '#8c5537' }}>
                                {company?.name}
                                {branch?.name ? <span style={{ color: 'rgba(255,181,153,0.6)' }}> · {branch.name}</span> : null}
                            </div>
                        </div>
                    </div>

                    {/* Right — selectors + user */}
                    <div className="flex shrink-0 items-center gap-2">
                        {props.context.available_companies.length > 0 && (
                            <select
                                aria-label="Active Company"
                                value={company?.id ?? ''}
                                onChange={(e) => handleCompanyChange(e.target.value)}
                                className="hidden rounded-xl px-3 py-1.5 text-xs font-medium sm:block"
                                style={{
                                    border: '1px solid rgba(255,181,153,0.3)',
                                    background: 'white',
                                    color: '#3d261a',
                                    outline: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                {props.context.available_companies.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                                ))}
                            </select>
                        )}

                        {props.context.available_branches.length > 0 && (
                            <select
                                aria-label="Active Branch"
                                value={branch?.id ?? ''}
                                onChange={(e) => handleBranchChange(e.target.value)}
                                className="hidden rounded-xl px-3 py-1.5 text-xs font-medium sm:block"
                                style={{
                                    border: '1px solid rgba(255,181,153,0.3)',
                                    background: 'white',
                                    color: '#3d261a',
                                    outline: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                {props.context.available_branches.map((b) => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        )}

                        {/* Divider */}
                        <div className="h-6 w-px" style={{ background: 'rgba(255,181,153,0.25)' }} />

                        {/* User chip */}
                        <div
                            className="flex items-center gap-2 rounded-xl px-2.5 py-1.5"
                            style={{
                                background: 'white',
                                border: '1px solid rgba(255,181,153,0.3)',
                            }}
                        >
                            <div
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                                style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#fff' }}
                            >
                                {user?.name?.charAt(0) ?? 'U'}
                            </div>
                            <div className="hidden sm:block">
                                <div className="text-xs font-semibold leading-none" style={{ color: '#111111' }}>
                                    {user?.name}
                                </div>
                                <div className="mt-0.5 text-[10px] capitalize leading-none" style={{ color: '#8c5537' }}>
                                    {user?.role?.replaceAll('_', ' ')}
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-4 lg:p-6">
                    {props.flash?.success && (
                        <div
                            className="mb-4 rounded-xl px-4 py-3 text-sm font-medium shadow-sm"
                            style={{ border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#14532d' }}
                        >
                            {props.flash.success}
                        </div>
                    )}
                    {props.flash?.error && (
                        <div
                            className="mb-4 rounded-xl px-4 py-3 text-sm font-medium shadow-sm"
                            style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                        >
                            {props.flash.error}
                        </div>
                    )}
                    {Object.keys(props.errors ?? {}).length > 0 && (
                        <div
                            className="mb-4 rounded-xl px-4 py-3 text-sm shadow-sm"
                            style={{ border: '1px solid #fecaca', background: '#fef2f2', color: '#7f1d1d' }}
                        >
                            <ul className="list-disc pl-5">
                                {Object.values(props.errors).map((err, i) => (
                                    <li key={i}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
