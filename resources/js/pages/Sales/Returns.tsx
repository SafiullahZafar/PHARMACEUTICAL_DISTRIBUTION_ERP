import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function Returns({ returns, invoices }: any) {
    const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>(invoices[0]?.id ? String(invoices[0].id) : '');
    const selectedInvoice = invoices.find((i: any) => String(i.id) === selectedInvoiceId);
    const [selectedLineId, setSelectedLineId] = useState<string>(selectedInvoice?.lines[0]?.id ? String(selectedInvoice.lines[0].id) : '');
    const [qty, setQty] = useState(2);
    const [reason, setReason] = useState('Damaged outer box / customer return');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        router.post('/returns', {
            sales_invoice_id: Number(selectedInvoiceId),
            return_date: '2026-12-26',
            reason,
            lines: [{ invoice_line_id: Number(selectedLineId), qty_returned: qty, is_recoverable: true }],
        });
    };

    return (
        <AppLayout title="Sales Returns & Quarantine">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Authorize Sales Return</h2>
                    <select
                        value={selectedInvoiceId}
                        onChange={(e) => {
                            setSelectedInvoiceId(e.target.value);
                            const inv = invoices.find((i: any) => String(i.id) === e.target.value);
                            setSelectedLineId(inv?.lines[0]?.id ? String(inv.lines[0].id) : '');
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                        {invoices.map((i: any) => (
                            <option key={i.id} value={i.id}>{i.invoice_number} — {i.customer?.name}</option>
                        ))}
                    </select>

                    {selectedInvoice && (
                        <select
                            value={selectedLineId}
                            onChange={(e) => setSelectedLineId(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            {selectedInvoice.lines.map((l: any) => (
                                <option key={l.id} value={l.id}>
                                    {l.product?.name} · Lot {l.lot?.batch_number} (Sold: {Number(l.qty)})
                                </option>
                            ))}
                        </select>
                    )}

                    <input type="number" step="0.01" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Qty Returned" />
                    <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="Reason" />

                    <button type="submit" disabled={!selectedLineId} className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50">
                        Approve Return & Move to Quarantine
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold">Return History</h2>
                    <div className="space-y-2">
                        {returns.data.map((r: any) => (
                            <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                                <div>
                                    <div className="font-semibold">{r.return_number} · {r.customer?.name}</div>
                                    <div className="text-xs text-slate-500">Invoice: {r.invoice?.invoice_number} · {r.reason}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Money amount={r.total_credit} className="font-semibold" />
                                    <StatusBadge status={r.status} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

