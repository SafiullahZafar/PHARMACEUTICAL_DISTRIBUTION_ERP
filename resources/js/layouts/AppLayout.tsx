import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertOctagon,
    Banknote,
    BookOpen,
    Building2,
    CheckSquare,
    ClipboardList,
    Cpu,
    FileText,
    Globe,
    KeyRound,
    Landmark,
    Layers,
    LayoutDashboard,
    LogOut,
    LucideIcon,
    Mail,
    MapPin,
    Menu,
    Package,
    PackageCheck,
    Receipt,
    RotateCcw,
    ScrollText,
    Settings,
    ShieldCheck,
    ShoppingCart,
    Tag,
    Truck,
    UserCheck,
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
    label: string;
    labelKey?: string;
    icon: LucideIcon;
    module?: string;
}

const superAdminNavGroups: Array<{ title: string; items: NavItem[] }> = [
    {
        title: 'Super Admin Control',
        items: [
            { href: '/admin/dashboard', label: 'Platform Overview', icon: LayoutDashboard },
            { href: '/admin/owners', label: 'Owners & Branches', icon: Building2 },
            { href: '/admin/demos', label: 'Isolated Demos (demo_1+)', icon: Layers },
            { href: '/admin/licensing', label: 'Licensing & Plans', icon: KeyRound },
            { href: '/admin/messages', label: 'Messages & Broadcasts', icon: Mail },
            { href: '/admin/logs', label: 'Demo & Owner Logs', icon: ScrollText },
        ],
    },
];

const navGroups: Array<{ title: string; items: NavItem[] }> = [
    {
        title: 'Command',
        items: [
            { href: '/dashboard', label: 'Owner Dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
        ],
    },
    {
        title: 'Purchasing & QA',
        items: [
            { href: '/purchasing/orders', label: 'Purchase Orders (3-Way)', icon: FileText, module: 'po_three_way_match' },
            { href: '/receiving', label: 'Receiving (GRN)', labelKey: 'nav.receiving', icon: PackageCheck },
            { href: '/quality/release', label: 'QA Release Queue', labelKey: 'nav.qa_release', icon: ShieldCheck },
            { href: '/payables/bills', label: 'Vendor Bills', labelKey: 'nav.bills', icon: FileText },
        ],
    },
    {
        title: 'Inventory & Traceability',
        items: [
            { href: '/inventory', label: 'Stock & FEFO', labelKey: 'nav.inventory', icon: Warehouse },
            { href: '/transfers', label: 'Branch Transfers', icon: Truck, module: 'transfers' },
            { href: '/lots', label: 'Lots & Traceability', labelKey: 'nav.lots', icon: Activity },
            { href: '/recalls', label: 'Lot Recalls', labelKey: 'nav.recalls', icon: AlertOctagon },
        ],
    },
    {
        title: 'Sales & Delivery',
        items: [
            { href: '/sales/orders', label: 'Sales Orders', labelKey: 'nav.orders', icon: ShoppingCart },
            { href: '/pricing-field', label: 'Pricing & Field Visits', icon: Tag, module: 'pricing' },
            { href: '/dispatch', label: 'Dispatch Board', labelKey: 'nav.dispatch', icon: Truck },
            { href: '/fleet', label: 'Fleet & Live GPS', icon: MapPin, module: 'dispatch_gps' },
            { href: '/rider/stops', label: 'Rider Stops & COD', labelKey: 'nav.rider_stops', icon: CheckSquare },
            { href: '/sales/invoices', label: 'Sales Invoices', labelKey: 'nav.invoices', icon: Receipt },
            { href: '/returns', label: 'Sales Returns', labelKey: 'nav.returns', icon: RotateCcw },
        ],
    },
    {
        title: 'Treasury & Finance',
        items: [
            { href: '/treasury/rider-custody', label: 'Rider Custody & Till', labelKey: 'nav.custody', icon: Banknote },
            { href: '/banking', label: 'Banking & Reconcile', icon: Landmark, module: 'banking' },
            { href: '/expenses', label: 'Expenses', labelKey: 'nav.expenses', icon: ClipboardList },
            { href: '/accounting/ledger', label: 'General Ledger', labelKey: 'nav.ledger', icon: BookOpen },
        ],
    },
    {
        title: 'HR, Assets & Portals',
        items: [
            { href: '/hr', label: 'HR & Payroll', icon: UserCheck, module: 'hr_payroll' },
            { href: '/assets', label: 'Fixed Assets', icon: Building2, module: 'assets' },
            { href: '/portals-automation', label: 'Portals, Mfg & AI', icon: Cpu, module: 'portals' },
        ],
    },
    {
        title: 'Masters & Admin',
        items: [
            { href: '/catalog/products', label: 'Medicine Catalog', labelKey: 'nav.products', icon: Package },
            { href: '/customers', label: 'Wholesale & Clients', labelKey: 'nav.customers', icon: Users },
            { href: '/suppliers', label: 'Suppliers', labelKey: 'nav.suppliers', icon: Building2 },
            { href: '/access/roles', label: 'Roles & Permissions', icon: ShieldCheck },
            { href: '/settings/company', label: 'Company Settings', labelKey: 'nav.settings', icon: Settings },
            { href: '/ops/audit-trail', label: 'Audit Trail', labelKey: 'nav.audit', icon: Activity },
        ],
    },
];

interface SidebarProps {
    url: string;
    locale: 'en' | 'ur';
    companyName: string;
    user: SharedProps['auth']['user'];
    enabledModules: string[];
    onClose?: () => void;
}

function SidebarContent({ url, locale, companyName, user, enabledModules, onClose }: SidebarProps) {
    const groups = user?.is_super_admin ? superAdminNavGroups : navGroups;

    return (
        <div className="flex h-full flex-col" style={{ background: 'linear-gradient(180deg, #2a1a10 0%, #3d261a 100%)' }}>

            {/* ── Logo header ─────────────────────────────── */}
            <div className="flex h-16 shrink-0 items-center justify-between px-4" style={{ borderBottom: '1px solid rgba(255,181,153,0.15)' }}>
                <Link href={user?.is_super_admin ? '/admin/dashboard' : '/dashboard'} className="min-w-0">
                    <RxPulseLogo size="sm" subtitle={user?.is_super_admin ? 'Super Admin Console' : companyName} dark />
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

            {/* ── Scrollable nav ─────────────────────────── */}
            <nav
                className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4"
                aria-label="Primary Navigation"
                style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,181,153,0.4) transparent' }}
            >
                {groups.map((group) => {
                    const visibleItems = group.items.filter(
                        (item) => !item.module || enabledModules.includes(item.module)
                    );
                    if (visibleItems.length === 0) return null;

                    return (
                        <div key={group.title}>
                            <div
                                className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest"
                                style={{ color: 'rgba(255,181,153,0.45)' }}
                            >
                                {group.title}
                            </div>
                            <div className="space-y-0.5">
                                {visibleItems.map((item) => {
                                    const Icon = item.icon;
                                    const active =
                                        url === item.href ||
                                        (item.href !== '/dashboard' && item.href !== '/admin/dashboard' && url.startsWith(item.href));

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={onClose}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all"
                                            style={
                                                active
                                                    ? { background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }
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
                                                style={{ color: active ? '#111111' : 'rgba(255,181,153,0.75)' }}
                                                aria-hidden="true"
                                            />
                                            <span className="truncate">
                                                {item.labelKey ? t(item.labelKey, locale) : item.label}
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </nav>

            {/* ── User info ───────────────────────────────── */}
            <div className="shrink-0 px-3 py-3" style={{ borderTop: '1px solid rgba(255,181,153,0.15)' }}>
                <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
                    <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#fff' }}
                    >
                        {user?.name?.charAt(0) ?? 'U'}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                        <div className="truncate font-semibold" style={{ color: 'rgba(255,255,255,0.9)' }}>{user?.name}</div>
                        <div className="truncate capitalize" style={{ color: 'rgba(255,181,153,0.6)' }}>
                            {user?.role?.replaceAll('_', ' ')}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Sign-out ────────────────────────────────── */}
            <div className="shrink-0 px-3 pb-3">
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition"
                    style={{ background: 'rgba(255,181,153,0.12)', border: '1px solid rgba(255,181,153,0.25)', color: 'rgba(255,255,255,0.85)' }}
                    onMouseEnter={e => {
                        const b = e.currentTarget as HTMLButtonElement;
                        b.style.background = 'rgba(220,38,38,0.85)';
                        b.style.border = '1px solid rgba(220,38,38,0.6)';
                        b.style.color = '#ffffff';
                    }}
                    onMouseLeave={e => {
                        const b = e.currentTarget as HTMLButtonElement;
                        b.style.background = 'rgba(255,181,153,0.12)';
                        b.style.border = '1px solid rgba(255,181,153,0.25)';
                        b.style.color = 'rgba(255,255,255,0.85)';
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
    const enabledModules = props.context.tenant?.enabled_modules ?? [];
    const platformMessages = props.platformMessages ?? [];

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
        <div dir={rtl ? 'rtl' : 'ltr'} className="flex min-h-screen bg-slate-100/70 text-slate-900">
            <aside className="no-print hidden w-64 shrink-0 border-r border-slate-800 lg:block">
                <SidebarContent url={url} locale={locale} companyName={companyName} user={user} enabledModules={enabledModules} />
            </aside>

            {mobileOpen && (
                <div className="no-print fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 w-72 max-w-[85vw]">
                        <SidebarContent
                            url={url}
                            locale={locale}
                            companyName={companyName}
                            user={user}
                            enabledModules={enabledModules}
                            onClose={() => setMobileOpen(false)}
                        />
                    </div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md lg:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="truncate text-base font-bold tracking-tight text-slate-900">
                                {title ?? 'RxPulse'}
                            </h1>
                            <div className="hidden text-[11px] text-slate-400 sm:block">
                                RxPulse {company ? `· ${company.name}` : '· Platform Control'}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {props.context.available_companies.length > 0 && (
                            <select
                                aria-label="Active Company"
                                value={company?.id ?? ''}
                                onChange={(e) => handleCompanyChange(e.target.value)}
                                className="hidden rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 sm:block"
                            >
                                {props.context.available_companies.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.code})
                                    </option>
                                ))}
                            </select>
                        )}

                        {props.context.available_branches.length > 0 && (
                            <select
                                aria-label="Active Branch"
                                value={branch?.id ?? ''}
                                onChange={(e) => handleBranchChange(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300"
                            >
                                {props.context.available_branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        <button
                            type="button"
                            onClick={toggleLocale}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                            title="Switch Language (EN / اردو)"
                        >
                            <Globe className="h-3.5 w-3.5 text-teal-600" />
                            <span>{locale === 'en' ? 'EN' : 'اردو'}</span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-6">
                    {platformMessages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`mb-4 flex items-start justify-between gap-4 rounded-xl border px-4 py-3 text-sm shadow-2xs ${
                                msg.severity === 'urgent'
                                    ? 'border-rose-300 bg-rose-50 text-rose-900'
                                    : msg.severity === 'warning'
                                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                                      : 'border-sky-300 bg-sky-50 text-sky-900'
                            }`}
                        >
                            <div>
                                <div className="font-bold">RxPulse Super Admin: {msg.subject}</div>
                                <div className="mt-0.5 text-xs">{msg.body}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => router.post(`/messages/${msg.id}/read`)}
                                className="shrink-0 rounded-lg border border-current/20 px-2.5 py-1 text-xs font-semibold hover:bg-white/50"
                            >
                                Dismiss
                            </button>
                        </div>
                    ))}
                    {props.flash?.success && (
                        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-2xs">
                            {props.flash.success}
                        </div>
                    )}
                    {props.flash?.error && (
                        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 shadow-2xs">
                            {props.flash.error}
                        </div>
                    )}
                    {Object.keys(props.errors ?? {}).length > 0 && (
                        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-2xs">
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
