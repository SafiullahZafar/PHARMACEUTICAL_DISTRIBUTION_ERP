import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function Products({ products }: any) {
    const { data, setData, post, processing, reset } = useForm({
        sku: '',
        name: '',
        generic_name: '',
        manufacturer_name: '',
        base_unit: 'box',
        min_remaining_shelf_life_days: 30,
        default_sale_price: 100,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/catalog/products', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="Medicine Catalog">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-semibold">Add Medicine</h2>
                    <input value={data.sku} onChange={(e) => setData('sku', e.target.value)} placeholder="SKU" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Product Name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.generic_name} onChange={(e) => setData('generic_name', e.target.value)} placeholder="Generic Name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    <input value={data.manufacturer_name} onChange={(e) => setData('manufacturer_name', e.target.value)} placeholder="Manufacturer" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    <div className="grid grid-cols-2 gap-2">
                        <input value={data.base_unit} onChange={(e) => setData('base_unit', e.target.value)} placeholder="Base Unit" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                        <input type="number" step="0.01" value={data.default_sale_price} onChange={(e) => setData('default_sale_price', Number(e.target.value))} placeholder="Sale Price" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                        Save Product
                    </button>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                                <th className="py-2">SKU</th>
                                <th className="py-2">Name</th>
                                <th className="py-2">Unit</th>
                                <th className="py-2 text-right">Default Price</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.data.map((p: any) => (
                                <tr key={p.id}>
                                    <td className="py-2.5 font-mono text-xs">{p.sku}</td>
                                    <td className="py-2.5 font-medium">{p.name}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{p.base_unit}</td>
                                    <td className="py-2.5 text-right"><Money amount={p.default_sale_price} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

