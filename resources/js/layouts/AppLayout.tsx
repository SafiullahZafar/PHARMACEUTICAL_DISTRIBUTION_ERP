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
    Globe,
    LayoutDashboard,
    LogOut,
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
import { t } from '@/i18n/translations';
import { SharedProps } from '@/types';

interface NavItem {
    href: string;
    labelKey: string;
    icon: any;
    permission?: string;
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

export default function AppLayout({ title, children }: PropsWithChildren<{ title?: string }>) {
    const { props, url } = usePage<SharedProps>();
    const [mobileOpen, setMobileOpen] = useState(false);

    const locale = props.context.locale ?? 'en';
    const rtl = props.context.rtl ?? false;
    const company = props.context.company;
    const branch = props.context.branch;
    const user = props.auth.user;

    const handleCompanyChange = (companyId: string) => {
        router.post('/context/company', { company_id: Number(companyId) });
    };

    const handleBranchChange = (branchId: string) => {
        router.post('/context/branch', { branch_id: Number(branchId) });
    };

    const toggleLocale = () => {
        router.post('/context/locale', { locale: locale === 'en' ? 'ur' : 'en' });
    };

    const sidebarContent = (
        <div className="flex h-full flex-col bg-slate-900 text-slate-200">
            <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
                <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold text-white">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white">
                        PX
                    </span>
                    <span className="truncate text-sm tracking-tight">
                        {company?.branding?.display_name ?? company?.name ?? 'Pixora Pharma'}
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md p-1 text-slate-400 hover:text-white lg:hidden"
                    aria-label="Close navigation"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary Navigation">
                {navGroups.map((group) => (
                    <div key={group.title}>
                        <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {group.title}
                        </div>
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = url === item.href || (item.href !== '/dashboard' && url.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                                            active
                                                ? 'bg-teal-600 text-white'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        <span className="truncate">{t(item.labelKey, locale)}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-slate-800 p-3">
                <div className="mb-2 px-2 text-xs text-slate-400">
                    <div className="truncate font-medium text-slate-200">{user?.name}</div>
                    <div className="truncate capitalize">{user?.role?.replaceAll('_', ' ')}</div>
                </div>
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{t('common.sign_out', locale)}</span>
                </button>
            </div>
        </div>
    );

    return (
        <div dir={rtl ? 'rtl' : 'ltr'} className="flex min-h-screen bg-slate-50 text-slate-900">
            {/* Desktop Sidebar */}
            <aside className="no-print hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="no-print fixed inset-0 z-50 flex lg:hidden">
                    <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
                    <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="truncate text-base font-semibold text-slate-900">{title ?? 'Pixora Pharma ERP'}</h1>
                    </div>

                    <div className="flex items-center gap-2">
                        {props.context.available_companies.length > 0 && (
                            <select
                                aria-label="Active Company"
                                value={company?.id ?? ''}
                                onChange={(e) => handleCompanyChange(e.target.value)}
                                className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 sm:block"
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
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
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
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            title="Switch Language (EN / اردو)"
                        >
                            <Globe className="h-3.5 w-3.5 text-teal-600" />
                            <span>{locale === 'en' ? 'EN' : 'اردو'}</span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-6">
                    {props.flash?.success && (
                        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            {props.flash.success}
                        </div>
                    )}
                    {props.flash?.error && (
                        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                            {props.flash.error}
                        </div>
                    )}
                    {Object.keys(props.errors ?? {}).length > 0 && (
                        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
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

