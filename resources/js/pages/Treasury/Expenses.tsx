import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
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
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

export default function Expenses({ expenses, tills }: any) {
    const { data, setData, post, processing } = useForm({
        expense_date: '2026-12-26',
        category: 'Delivery',
        description: '',
        amount: '',
        till_id: tills[0]?.id ?? '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/expenses');
    };

    return (
        <AppLayout title="Expenses & Petty Cash">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Post Till / Operating Expense</h2>

                    <div>
                        <label style={labelStyle}>Date</label>
                        <input type="date" value={data.expense_date} onChange={(e) => setData('expense_date', e.target.value)} style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Category</label>
                        <input value={data.category} onChange={(e) => setData('category', e.target.value)} placeholder="Category" style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Description</label>
                        <input value={data.description} onChange={(e) => setData('description', e.target.value)} placeholder="Description" style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Amount</label>
                        <input type="number" step="0.01" value={data.amount} onChange={(e) => setData('amount', e.target.value)} placeholder="Amount" style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Till</label>
                        <select value={data.till_id} onChange={(e) => setData('till_id', e.target.value)} style={inputStyle}>
                            {tills.map((t: any) => (
                                <option key={t.id} value={t.id}>{t.name} (Bal: PKR {t.current_balance})</option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Post Expense
                    </button>
                </form>

                {/* Expenses table */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Posted Expenses</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Expense #</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Category</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Description</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.data.map((e: any) => (
                                <tr key={e.id} style={rowBorder}>
                                    <td className="py-3 font-medium" style={{ color: '#111111' }}>{e.expense_number}</td>
                                    <td className="py-3" style={{ color: '#3d261a' }}>{e.category}</td>
                                    <td className="py-3" style={{ color: '#3d261a' }}>{e.description}</td>
                                    <td className="py-3 text-right font-semibold" style={{ color: '#111111' }}><Money amount={e.amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
