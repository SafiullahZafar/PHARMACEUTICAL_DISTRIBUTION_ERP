import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function GeneralLedger({ entries, reconciliation }: any) {
    return (
        <AppLayout title="General Ledger & Trial Balance">
            {/* Trial balance */}
            <div
                className="mb-6 rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Trial Balance</h2>
                    <span
                        className="rounded-full px-3 py-1 text-xs font-semibold"
                        style={
                            reconciliation.gl_balanced
                                ? { background: '#f0fdf4', color: '#14532d', border: '1px solid #bbf7d0' }
                                : { background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' }
                        }
                    >
                        {reconciliation.gl_balanced ? 'Balanced' : 'Unbalanced'}
                    </span>
                </div>
                <table className="w-full text-left text-sm">
                    <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                        <tr>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Code</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Account</th>
                            <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Type</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Debit</th>
                            <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Credit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reconciliation.trial_balance.map((row: any) => (
                            <tr key={row.code} style={rowBorder}>
                                <td className="py-2.5 font-mono text-xs" style={{ color: '#c44420' }}>{row.code}</td>
                                <td className="py-2.5 font-medium" style={{ color: '#111111' }}>{row.name}</td>
                                <td className="py-2.5 text-xs capitalize" style={{ color: '#8c5537' }}>{row.type}</td>
                                <td className="py-2.5 text-right" style={{ color: '#111111' }}><Money amount={row.total_debit} /></td>
                                <td className="py-2.5 text-right" style={{ color: '#111111' }}><Money amount={row.total_credit} /></td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot style={{ borderTop: '2px solid rgba(255,181,153,0.3)', fontWeight: 700 }}>
                        <tr>
                            <td colSpan={3} className="py-2.5" style={{ color: '#111111' }}>Total</td>
                            <td className="py-2.5 text-right" style={{ color: '#111111' }}><Money amount={reconciliation.gl_debits} /></td>
                            <td className="py-2.5 text-right" style={{ color: '#111111' }}><Money amount={reconciliation.gl_credits} /></td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Journal entries */}
            <div className="space-y-3">
                <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Posted Journal Entries</h2>
                {entries.data.map((je: any) => (
                    <div
                        key={je.id}
                        className="rounded-2xl p-4 shadow-sm"
                        style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                    >
                        <div
                            className="flex items-center justify-between pb-2 text-sm"
                            style={{ borderBottom: '1px solid rgba(255,181,153,0.15)' }}
                        >
                            <span className="font-semibold" style={{ color: '#111111' }}>
                                {je.entry_number} — {je.description}
                            </span>
                            <span className="text-xs" style={{ color: '#8c5537' }}>{je.entry_date}</span>
                        </div>
                        <div className="mt-2 space-y-1 text-xs">
                            {je.lines.map((l: any) => (
                                <div key={l.id} className="grid grid-cols-4 gap-2">
                                    <span className="col-span-2" style={{ color: '#3d261a' }}>
                                        {l.account?.code} {l.account?.name}
                                    </span>
                                    <span className="text-right tabular-nums" style={{ color: '#111111' }}>
                                        {Number(l.debit) > 0 ? <Money amount={l.debit} /> : '—'}
                                    </span>
                                    <span className="text-right tabular-nums" style={{ color: '#111111' }}>
                                        {Number(l.credit) > 0 ? <Money amount={l.credit} /> : '—'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </AppLayout>
    );
}
