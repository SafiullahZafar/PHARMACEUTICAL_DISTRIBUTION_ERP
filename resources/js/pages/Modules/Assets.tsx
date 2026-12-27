import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function Assets({ assets }: any) {
    const { data, setData, post, processing, reset } = useForm({
        asset_tag: '',
        name: '',
        category: 'Cold Chain',
        acquired_at: '2026-12-27',
        acquisition_cost: 150000,
        useful_life_months: 60,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/assets', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Fixed Assets & Depreciation">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Register Fixed Asset</h2>
                    <input value={data.asset_tag} onChange={(e) => setData('asset_tag', e.target.value)} placeholder="Asset Tag (e.g. AST-001)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Asset Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.category} onChange={(e) => setData('category', e.target.value)} placeholder="Category" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input type="date" value={data.acquired_at} onChange={(e) => setData('acquired_at', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={data.acquisition_cost} onChange={(e) => setData('acquisition_cost', Number(e.target.value))} placeholder="Cost" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                        <input type="number" value={data.useful_life_months} onChange={(e) => setData('useful_life_months', Number(e.target.value))} placeholder="Months" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Add Asset
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Asset Register</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr><th className="py-2">Tag</th><th className="py-2">Name</th><th className="py-2">Category</th><th className="py-2 text-right">Cost</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {assets.map((a: any) => (
                                <tr key={a.id}>
                                    <td className="py-2.5 font-mono text-xs">{a.asset_tag}</td>
                                    <td className="py-2.5 font-semibold">{a.name}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{a.category}</td>
                                    <td className="py-2.5 text-right"><Money amount={a.acquisition_cost} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

