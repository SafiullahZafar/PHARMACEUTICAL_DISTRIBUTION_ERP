import { router, useForm } from '@inertiajs/react';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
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
const labelStyle = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

export default function RiderStops({ stops, openInvoices, riderCustody }: any) {
    const [activeStop, setActiveStop] = useState<any>(stops.find((s: any) => s.status === 'in_transit') ?? null);
    const [lineState, setLineState] = useState<Record<number, { accepted: number; declined: number; reason: string }>>(() => {
        const init: Record<number, { accepted: number; declined: number; reason: string }> = {};
        if (activeStop) {
            for (const l of activeStop.lines) {
                init[l.id] = { accepted: Number(l.qty_dispatched), declined: 0, reason: '' };
            }
        }
        return init;
    });
    const [recipientName, setRecipientName] = useState('Store Receiver');

    const codForm = useForm({
        sales_invoice_id: openInvoices[0]?.id ?? '',
        collection_date: '2026-12-26',
        amount: '',
        payment_method: 'cash',
        client_operation_id: crypto.randomUUID(),
    });

    const selectStop = (s: any) => {
        setActiveStop(s);
        const init: Record<number, { accepted: number; declined: number; reason: string }> = {};
        for (const l of s.lines) {
            init[l.id] = { accepted: Number(l.qty_dispatched), declined: 0, reason: '' };
        }
        setLineState(init);
    };

    const submitDelivery = (e: FormEvent) => {
        e.preventDefault();
        if (!activeStop) return;
        const lines = activeStop.lines.map((l: any) => ({
            stop_line_id: l.id,
            qty_accepted: lineState[l.id]?.accepted ?? Number(l.qty_dispatched),
            qty_declined: lineState[l.id]?.declined ?? 0,
            decline_reason: lineState[l.id]?.reason ?? '',
        }));
        router.post(`/rider/stops/${activeStop.id}/deliver`, {
            delivery_date: '2026-12-26',
            recipient_name: recipientName,
            close_remainder: true,
            lines,
        });
    };

    const submitCod = (e: FormEvent) => {
        e.preventDefault();
        codForm.post('/rider/collections', {
            onSuccess: () => codForm.setData('client_operation_id', crypto.randomUUID()),
        });
    };

    return (
        <AppLayout title="Rider Mobile — Today's Stops & COD">
            {/* Custody banner */}
            <div
                className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                style={{ background: 'linear-gradient(135deg, #2a1a10 0%, #553422 100%)', color: 'white' }}
            >
                <div>
                    <div className="text-xs" style={{ color: 'rgba(255,181,153,0.6)' }}>
                        Cash in Your Custody (Pending Cashier Handover)
                    </div>
                    <div className="text-2xl font-bold" style={{ color: '#FFB599' }}>
                        <Money amount={riderCustody} />
                    </div>
                </div>
                <span
                    className="rounded-full px-3 py-1 text-xs"
                    style={{ background: 'rgba(255,181,153,0.15)', color: '#FFB599', border: '1px solid rgba(255,181,153,0.3)' }}
                >
                    {stops.length} Total Stop(s)
                </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Stops list */}
                <div className="space-y-4">
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Assigned Delivery Stops</h2>
                    {stops.map((s: any) => (
                        <div
                            key={s.id}
                            className="rounded-2xl p-4"
                            style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-semibold" style={{ color: '#111111' }}>{s.customer?.name}</div>
                                    <div className="mt-1 flex items-center gap-2 text-xs" style={{ color: '#8c5537' }}>
                                        <MapPin className="h-3.5 w-3.5" /> {s.customer?.city} · {s.sales_order?.order_number}
                                    </div>
                                    {s.customer?.phone && (
                                        <a
                                            href={`tel:${s.customer.phone}`}
                                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium"
                                            style={{ color: '#c44420' }}
                                        >
                                            <Phone className="h-3.5 w-3.5" /> {s.customer.phone}
                                        </a>
                                    )}
                                </div>
                                <StatusBadge status={s.status} />
                            </div>
                            {s.status === 'in_transit' && (
                                <button
                                    type="button"
                                    onClick={() => selectStop(s)}
                                    className="mt-3 w-full rounded-xl py-3 text-sm font-semibold transition"
                                    style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                                >
                                    Record Delivery Proof
                                </button>
                            )}
                        </div>
                    ))}

                    {activeStop && activeStop.status === 'in_transit' && (
                        <form
                            onSubmit={submitDelivery}
                            className="space-y-4 rounded-2xl p-4"
                            style={{ background: 'white', border: '2px solid #FFB599' }}
                        >
                            <h3 className="text-sm font-bold" style={{ color: '#111111' }}>
                                Proof of Delivery: {activeStop.customer?.name}
                            </h3>
                            <input
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                placeholder="Recipient Name"
                                style={inputStyle}
                                required
                            />
                            {activeStop.lines.map((l: any) => (
                                <div
                                    key={l.id}
                                    className="space-y-2 rounded-xl p-3 text-xs"
                                    style={{ background: '#fff5f0', border: '1px solid rgba(255,181,153,0.2)' }}
                                >
                                    <div className="font-semibold" style={{ color: '#111111' }}>
                                        {l.product?.name} · Batch {l.lot?.batch_number} (Dispatched: {Number(l.qty_dispatched)})
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label style={labelStyle}>Accepted</label>
                                            <input
                                                type="number"
                                                value={lineState[l.id]?.accepted ?? Number(l.qty_dispatched)}
                                                onChange={(e) => {
                                                    const acc = Number(e.target.value);
                                                    const dec = Math.max(0, Number(l.qty_dispatched) - acc);
                                                    setLineState({ ...lineState, [l.id]: { ...lineState[l.id], accepted: acc, declined: dec } });
                                                }}
                                                style={{ ...inputStyle, background: 'white', fontSize: 13 }}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Declined (Quarantine)</label>
                                            <input
                                                type="number"
                                                value={lineState[l.id]?.declined ?? 0}
                                                readOnly
                                                style={{ ...inputStyle, background: 'rgba(255,181,153,0.1)', fontSize: 13 }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition"
                                style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                            >
                                <CheckCircle2 className="h-4 w-4" /> Confirm Delivery & Post Invoice
                            </button>
                        </form>
                    )}
                </div>

                {/* COD form */}
                <form
                    onSubmit={submitCod}
                    className="h-fit space-y-4 rounded-2xl p-5"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Collect COD / Issue Numbered Receipt</h2>

                    <div>
                        <label style={labelStyle}>Open Invoice</label>
                        <select
                            value={codForm.data.sales_invoice_id}
                            onChange={(e) => codForm.setData('sales_invoice_id', e.target.value)}
                            style={inputStyle}
                            required
                        >
                            <option value="">Select invoice…</option>
                            {openInvoices.map((inv: any) => {
                                const bal = Number(inv.grand_total) - Number(inv.amount_paid) - Number(inv.amount_credited);
                                return (
                                    <option key={inv.id} value={inv.id}>
                                        {inv.invoice_number} — {inv.customer?.name} (Due: PKR {bal.toFixed(2)})
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label style={labelStyle}>Amount Collected</label>
                            <input
                                type="number"
                                step="0.01"
                                value={codForm.data.amount}
                                onChange={(e) => codForm.setData('amount', e.target.value)}
                                style={inputStyle}
                                required
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Method</label>
                            <select
                                value={codForm.data.payment_method}
                                onChange={(e) => codForm.setData('payment_method', e.target.value)}
                                style={inputStyle}
                            >
                                <option value="cash">Cash</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="cheque">Cheque</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={codForm.processing || !codForm.data.sales_invoice_id}
                        className="w-full rounded-xl py-3 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #2a1a10 0%, #553422 100%)', color: 'white' }}
                    >
                        Issue Numbered COD Receipt
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}
