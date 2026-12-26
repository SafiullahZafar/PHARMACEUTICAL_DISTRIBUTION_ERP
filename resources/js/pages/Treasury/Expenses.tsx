import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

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
                <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Post Till / Operating Expense</h2>
                    <input type="date" value={data.expense_date} onChange={(e) => setData('expense_date', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.category} onChange={(e) => setData('category', e.target.value)} placeholder="Category" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.description} onChange={(e) => setData('description', e.target.value)} placeholder="Description" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="number" step="0.01" value={data.amount} onChange={(e) => setData('amount', e.target.value)} placeholder="Amount" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <select value={data.till_id} onChange={(e) => setData('till_id', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        {tills.map((t: any) => (
                            <option key={t.id} value={t.id}>{t.name} (Bal: PKR {t.current_balance})</option>
                        ))}
                    </select>
                    <button type="submit" disabled={processing} className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                        Post Expense
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-semibold">Posted Expenses</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                                <th className="py-2">Expense #</th>
                                <th className="py-2">Category</th>
                                <th className="py-2">Description</th>
                                <th className="py-2 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {expenses.data.map((e: any) => (
                                <tr key={e.id}>
                                    <td className="py-2.5 font-medium">{e.expense_number}</td>
                                    <td className="py-2.5">{e.category}</td>
                                    <td className="py-2.5 text-slate-600">{e.description}</td>
                                    <td className="py-2.5 text-right font-semibold"><Money amount={e.amount} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

