import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function GeneralLedger({ entries, reconciliation }: any) {
    return (
        <AppLayout title="General Ledger & Trial Balance">
            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Trial Balance</h2>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${reconciliation.gl_balanced ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {reconciliation.gl_balanced ? 'Balanced' : 'Unbalanced'}
                    </span>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Code</th>
                            <th className="py-2">Account</th>
                            <th className="py-2">Type</th>
                            <th className="py-2 text-right">Debit</th>
                            <th className="py-2 text-right">Credit</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {reconciliation.trial_balance.map((row: any) => (
                            <tr key={row.code}>
                                <td className="py-2 font-mono text-xs">{row.code}</td>
                                <td className="py-2 font-medium">{row.name}</td>
                                <td className="py-2 text-xs capitalize text-slate-500">{row.type}</td>
                                <td className="py-2 text-right"><Money amount={row.total_debit} /></td>
                                <td className="py-2 text-right"><Money amount={row.total_credit} /></td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t-2 border-slate-200 font-bold">
                        <tr>
                            <td colSpan={3} className="py-2">Total</td>
                            <td className="py-2 text-right"><Money amount={reconciliation.gl_debits} /></td>
                            <td className="py-2 text-right"><Money amount={reconciliation.gl_credits} /></td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div className="space-y-3">
                <h2 className="text-sm font-semibold">Posted Journal Entries</h2>
                {entries.data.map((je: any) => (
                    <div key={je.id} className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm">
                            <span className="font-semibold">{je.entry_number} — {je.description}</span>
                            <span className="text-xs text-slate-500">{je.entry_date}</span>
                        </div>
                        <div className="mt-2 space-y-1 text-xs">
                            {je.lines.map((l: any) => (
                                <div key={l.id} className="grid grid-cols-4 gap-2">
                                    <span className="col-span-2">{l.account?.code} {l.account?.name}</span>
                                    <span className="text-right tabular-nums">{Number(l.debit) > 0 ? <Money amount={l.debit} /> : '—'}</span>
                                    <span className="text-right tabular-nums">{Number(l.credit) > 0 ? <Money amount={l.credit} /> : '—'}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </AppLayout>
    );
}

