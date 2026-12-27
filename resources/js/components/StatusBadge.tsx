import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    ShieldAlert,
    Truck,
    XCircle,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; bg: string; text: string; border: string; Icon: any }> = {
    released:               { label: 'Released',          bg: '#f0fdf4', text: '#14532d', border: '#bbf7d0', Icon: CheckCircle2 },
    verified:               { label: 'Verified',          bg: '#f0fdf4', text: '#14532d', border: '#bbf7d0', Icon: CheckCircle2 },
    paid:                   { label: 'Paid',              bg: '#f0fdf4', text: '#14532d', border: '#bbf7d0', Icon: CheckCircle2 },
    delivered:              { label: 'Delivered',         bg: '#f0fdf4', text: '#14532d', border: '#bbf7d0', Icon: CheckCircle2 },
    approved:               { label: 'Approved',          bg: '#f0fdf4', text: '#14532d', border: '#bbf7d0', Icon: CheckCircle2 },
    posted:                 { label: 'Posted',            bg: '#fff5f0', text: '#7a260f', border: '#FFB599', Icon: CheckCircle2 },
    confirmed:              { label: 'Confirmed',         bg: '#fff5f0', text: '#7a260f', border: '#FFB599', Icon: CheckCircle2 },
    matched:                { label: 'Matched',           bg: '#fff5f0', text: '#7a260f', border: '#FFB599', Icon: CheckCircle2 },
    quarantine:             { label: 'Quarantine',        bg: '#fffbeb', text: '#78350f', border: '#fde68a', Icon: Clock },
    quarantined:            { label: 'Quarantined',       bg: '#fffbeb', text: '#78350f', border: '#fde68a', Icon: Clock },
    partially_paid:         { label: 'Partial Paid',      bg: '#fffbeb', text: '#78350f', border: '#fde68a', Icon: Clock },
    partially_handed_over:  { label: 'Partial Handover',  bg: '#fffbeb', text: '#78350f', border: '#fde68a', Icon: Clock },
    partial:                { label: 'Partial Delivery',  bg: '#fffbeb', text: '#78350f', border: '#fde68a', Icon: AlertTriangle },
    dispatched:             { label: 'Dispatched',        bg: '#eff6ff', text: '#1e3a5f', border: '#bfdbfe', Icon: Truck },
    in_transit:             { label: 'In Transit',        bg: '#eff6ff', text: '#1e3a5f', border: '#bfdbfe', Icon: Truck },
    discrepancy_open:       { label: 'Discrepancy Open',  bg: '#fef2f2', text: '#7f1d1d', border: '#fecaca', Icon: AlertTriangle },
    recalled:               { label: 'Recalled',          bg: '#fef2f2', text: '#7f1d1d', border: '#fecaca', Icon: ShieldAlert },
    active:                 { label: 'Active Recall',     bg: '#fef2f2', text: '#7f1d1d', border: '#fecaca', Icon: ShieldAlert },
    cancelled:              { label: 'Cancelled',         bg: '#f8f4f1', text: '#6b5748', border: '#e8d8cc', Icon: XCircle },
    closed:                 { label: 'Closed',            bg: '#f8f4f1', text: '#6b5748', border: '#e8d8cc', Icon: CheckCircle2 },
    saleable:               { label: 'Saleable',          bg: '#fff5f0', text: '#7a260f', border: '#FFB599', Icon: CheckCircle2 },
};

export function StatusBadge({ status }: { status: string }) {
    const cfg = statusConfig[status] ?? {
        label: status.replaceAll('_', ' '),
        bg: '#f8f4f1',
        text: '#6b5748',
        border: '#e8d8cc',
        Icon: Clock,
    };
    const Icon = cfg.Icon;

    return (
        <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{cfg.label}</span>
        </span>
    );
}
