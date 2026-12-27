import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

const inputStyle = {
    border: '1px solid rgba(255,181,153,0.5)',
    background: '#fff5f0',
    color: '#111111',
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    width: '100%',
    outline: 'none',
};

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
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Authorize Sales Return</h2>

                    <select
                        value={selectedInvoiceId}
                        onChange={(e) => {
                            setSelectedInvoiceId(e.target.value);
                            const inv = invoices.find((i: any) => String(i.id) === e.target.value);
                            setSelectedLineId(inv?.lines[0]?.id ? String(inv.lines[0].id) : '');
                        }}
                        style={inputStyle}
                    >
                        {invoices.map((i: any) => (
                            <option key={i.id} value={i.id}>{i.invoice_number} — {i.customer?.name}</option>
                        ))}
                    </select>

                    {selectedInvoice && (
                        <select
                            value={selectedLineId}
                            onChange={(e) => setSelectedLineId(e.target.value)}
                            style={inputStyle}
                        >
                            {selectedInvoice.lines.map((l: any) => (
                                <option key={l.id} value={l.id}>
                                    {l.product?.name} · Lot {l.lot?.batch_number} (Sold: {Number(l.qty)})
                                </option>
                            ))}
                        </select>
                    )}

                    <input
                        type="number"
                        step="0.01"
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value))}
                        style={inputStyle}
                        placeholder="Qty Returned"
                    />
                    <input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        style={inputStyle}
                        placeholder="Reason"
                    />

                    <button
                        type="submit"
                        disabled={!selectedLineId}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Approve Return & Move to Quarantine
                    </button>
                </form>

                {/* History */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Return History</h2>
                    <div className="space-y-2">
                        {returns.data.map((r: any) => (
                            <div
                                key={r.id}
                                className="flex items-center justify-between rounded-xl p-3"
                                style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                            >
                                <div>
                                    <div className="font-semibold" style={{ color: '#111111' }}>
                                        {r.return_number} · {r.customer?.name}
                                    </div>
                                    <div className="text-xs" style={{ color: '#8c5537' }}>
                                        Invoice: {r.invoice?.invoice_number} · {r.reason}
                                    </div>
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
