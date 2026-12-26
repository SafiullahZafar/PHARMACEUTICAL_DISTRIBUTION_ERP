import { router, useForm } from '@inertiajs/react';
import { CheckCircle2, MapPin, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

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
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 p-4 text-white">
                <div>
                    <div className="text-xs text-slate-400">Cash in Your Custody (Pending Cashier Handover)</div>
                    <div className="text-2xl font-bold text-teal-400"><Money amount={riderCustody} /></div>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">{stops.length} Total Stop(s)</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Stops List & Proof Capture */}
                <div className="space-y-4">
                    <h2 className="text-sm font-semibold">Assigned Delivery Stops</h2>
                    {stops.map((s: any) => (
                        <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <div className="font-semibold text-slate-900">{s.customer?.name}</div>
                                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                        <MapPin className="h-3.5 w-3.5" /> {s.customer?.city} · {s.sales_order?.order_number}
                                    </div>
                                    {s.customer?.phone && (
                                        <a href={`tel:${s.customer.phone}`} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-700">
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
                                    className="mt-3 w-full rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700"
                                >
                                    Record Delivery Proof
                                </button>
                            )}
                        </div>
                    ))}

                    {activeStop && activeStop.status === 'in_transit' && (
                        <form onSubmit={submitDelivery} className="space-y-4 rounded-xl border-2 border-teal-600 bg-white p-4">
                            <h3 className="text-sm font-semibold">Proof of Delivery: {activeStop.customer?.name}</h3>
                            <input
                                value={recipientName}
                                onChange={(e) => setRecipientName(e.target.value)}
                                placeholder="Recipient Name"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                            {activeStop.lines.map((l: any) => (
                                <div key={l.id} className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs">
                                    <div className="font-semibold">
                                        {l.product?.name} · Batch {l.lot?.batch_number} (Dispatched: {Number(l.qty_dispatched)})
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-slate-600">Accepted</label>
                                            <input
                                                type="number"
                                                value={lineState[l.id]?.accepted ?? Number(l.qty_dispatched)}
                                                onChange={(e) => {
                                                    const acc = Number(e.target.value);
                                                    const dec = Math.max(0, Number(l.qty_dispatched) - acc);
                                                    setLineState({ ...lineState, [l.id]: { ...lineState[l.id], accepted: acc, declined: dec } });
                                                }}
                                                className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-slate-600">Declined (to Quarantine)</label>
                                            <input
                                                type="number"
                                                value={lineState[l.id]?.declined ?? 0}
                                                readOnly
                                                className="w-full rounded border border-slate-200 bg-slate-100 px-2 py-1.5 text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white hover:bg-teal-700">
                                <CheckCircle2 className="h-4 w-4" /> Confirm Delivery & Post Invoice
                            </button>
                        </form>
                    )}
                </div>

                {/* COD Receipt Capture */}
                <form onSubmit={submitCod} className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Collect COD / Issue Numbered Receipt</h2>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Open Invoice</label>
                        <select
                            value={codForm.data.sales_invoice_id}
                            onChange={(e) => codForm.setData('sales_invoice_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            required
                        >
                            <option value="">Select invoice...</option>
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
                            <label className="mb-1 block text-xs font-medium text-slate-600">Amount Collected</label>
                            <input
                                type="number"
                                step="0.01"
                                value={codForm.data.amount}
                                onChange={(e) => codForm.setData('amount', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">Method</label>
                            <select
                                value={codForm.data.payment_method}
                                onChange={(e) => codForm.setData('payment_method', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="cash">Cash</option>
                                <option value="bank_transfer">Bank Transfer</option>
                                <option value="cheque">Cheque</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" disabled={codForm.processing || !codForm.data.sales_invoice_id} className="w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
                        Issue Numbered COD Receipt
                    </button>
                </form>
            </div>
        </AppLayout>
    );
}

