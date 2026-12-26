import { Link } from '@inertiajs/react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function Customers({ customers }: any) {
    return (
        <AppLayout title="Wholesale Buyers, Pharmacies & Hospitals">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                            <th className="py-2">Code</th>
                            <th className="py-2">Name</th>
                            <th className="py-2">Type</th>
                            <th className="py-2">City</th>
                            <th className="py-2 text-right">Credit Limit</th>
                            <th className="py-2 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {customers.data.map((c: any) => (
                            <tr key={c.id}>
                                <td className="py-2.5 font-mono text-xs">{c.code}</td>
                                <td className="py-2.5 font-medium">{c.name}</td>
                                <td className="py-2.5 capitalize text-xs">{c.party_type}</td>
                                <td className="py-2.5 text-xs text-slate-500">{c.city}</td>
                                <td className="py-2.5 text-right"><Money amount={c.credit_limit} /></td>
                                <td className="py-2.5 text-right">
                                    <Link href={`/customers/${c.id}/statement`} className="text-xs font-semibold text-teal-700 hover:underline">
                                        Statement
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}

