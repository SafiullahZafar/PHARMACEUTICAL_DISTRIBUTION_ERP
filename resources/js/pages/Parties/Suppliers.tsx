import AppLayout from '@/layouts/AppLayout';

export default function Suppliers({ suppliers }: any) {
    return (
        <AppLayout title="Suppliers Directory">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Code</th>
                            <th className="py-2">Name</th>
                            <th className="py-2">Phone</th>
                            <th className="py-2">City</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {suppliers.data.map((s: any) => (
                            <tr key={s.id}>
                                <td className="py-2.5 font-mono text-xs">{s.code}</td>
                                <td className="py-2.5 font-medium">{s.name}</td>
                                <td className="py-2.5 text-xs">{s.phone}</td>
                                <td className="py-2.5 text-xs text-slate-500">{s.city}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

