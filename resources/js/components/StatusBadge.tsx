import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    ShieldAlert,
    Truck,
    XCircle,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; classes: string; Icon: any }> = {
    released: { label: 'Released', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    verified: { label: 'Verified', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    paid: { label: 'Paid', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    delivered: { label: 'Delivered', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    approved: { label: 'Approved', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    posted: { label: 'Posted', classes: 'bg-teal-50 text-teal-700 border-teal-200', Icon: CheckCircle2 },
    confirmed: { label: 'Confirmed', classes: 'bg-teal-50 text-teal-700 border-teal-200', Icon: CheckCircle2 },
    matched: { label: 'Matched', classes: 'bg-teal-50 text-teal-700 border-teal-200', Icon: CheckCircle2 },
    quarantine: { label: 'Quarantine', classes: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock },
    quarantined: { label: 'Quarantined', classes: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock },
    partially_paid: { label: 'Partial Paid', classes: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock },
    partially_handed_over: { label: 'Partial Handover', classes: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock },
    partial: { label: 'Partial Delivery', classes: 'bg-amber-50 text-amber-800 border-amber-200', Icon: AlertTriangle },
    dispatched: { label: 'Dispatched', classes: 'bg-sky-50 text-sky-700 border-sky-200', Icon: Truck },
    in_transit: { label: 'In Transit', classes: 'bg-sky-50 text-sky-700 border-sky-200', Icon: Truck },
    discrepancy_open: { label: 'Discrepancy Open', classes: 'bg-rose-50 text-rose-700 border-rose-200', Icon: AlertTriangle },
    recalled: { label: 'Recalled', classes: 'bg-rose-50 text-rose-700 border-rose-200', Icon: ShieldAlert },
    active: { label: 'Active Recall', classes: 'bg-rose-50 text-rose-700 border-rose-200', Icon: ShieldAlert },
    cancelled: { label: 'Cancelled', classes: 'bg-slate-100 text-slate-600 border-slate-200', Icon: XCircle },
    closed: { label: 'Closed', classes: 'bg-slate-100 text-slate-700 border-slate-200', Icon: CheckCircle2 },
};

export function StatusBadge({ status }: { status: string }) {
    const cfg = statusConfig[status] ?? {
        label: status.replaceAll('_', ' '),
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
        Icon: Clock,
    };
    const Icon = cfg.Icon;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.classes}`}>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{cfg.label}</span>
        </span>
    );
}

