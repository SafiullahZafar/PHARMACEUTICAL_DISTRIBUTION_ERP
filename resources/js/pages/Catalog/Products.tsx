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
const thStyle = { color: '#8c5537' };
const rowBorder = { borderBottom: '1px solid rgba(255,181,153,0.1)' };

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
                {/* Form */}
                <form
                    onSubmit={submit}
                    className="space-y-3 rounded-2xl p-5 shadow-sm"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Add Medicine</h2>
                    <input value={data.sku} onChange={(e) => setData('sku', e.target.value)} placeholder="SKU" style={inputStyle} required />
                    <input value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Product Name" style={inputStyle} required />
                    <input value={data.generic_name} onChange={(e) => setData('generic_name', e.target.value)} placeholder="Generic Name" style={inputStyle} />
                    <input value={data.manufacturer_name} onChange={(e) => setData('manufacturer_name', e.target.value)} placeholder="Manufacturer" style={inputStyle} />
                    <div className="grid grid-cols-2 gap-2">
                        <input value={data.base_unit} onChange={(e) => setData('base_unit', e.target.value)} placeholder="Base Unit" style={inputStyle} required />
                        <input
                            type="number"
                            step="0.01"
                            value={data.default_sale_price}
                            onChange={(e) => setData('default_sale_price', Number(e.target.value))}
                            placeholder="Sale Price"
                            style={inputStyle}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                    >
                        Save Product
                    </button>
                </form>

                {/* Products table */}
                <div
                    className="rounded-2xl p-5 shadow-sm lg:col-span-2"
                    style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
                >
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>SKU</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Name</th>
                                <th className="py-2.5 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Unit</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Default Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.data.map((p: any) => (
                                <tr key={p.id} style={rowBorder}>
                                    <td className="py-3 font-mono text-xs" style={{ color: '#c44420' }}>{p.sku}</td>
                                    <td className="py-3 font-medium" style={{ color: '#111111' }}>{p.name}</td>
                                    <td className="py-3 text-xs" style={{ color: '#8c5537' }}>{p.base_unit}</td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={p.default_sale_price} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
