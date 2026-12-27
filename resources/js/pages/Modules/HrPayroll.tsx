import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

export default function HrPayroll({ employees }: any) {
    const { data, setData, post, processing, reset } = useForm({
        employee_code: '',
        full_name: '',
        designation: '',
        basic_salary: 45000,
        allowances: 5000,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/employees', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="HR, Attendance & Payroll">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Add Employee</h2>
                    <input value={data.employee_code} onChange={(e) => setData('employee_code', e.target.value)} placeholder="Employee Code" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} placeholder="Full Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <input value={data.designation} onChange={(e) => setData('designation', e.target.value)} placeholder="Designation" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={data.basic_salary} onChange={(e) => setData('basic_salary', Number(e.target.value))} placeholder="Basic" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                        <input type="number" value={data.allowances} onChange={(e) => setData('allowances', Number(e.target.value))} placeholder="Allowances" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Save Employee
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-3 text-sm font-bold">Employee Directory</h2>
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr><th className="py-2">Code</th><th className="py-2">Name</th><th className="py-2">Designation</th><th className="py-2 text-right">Gross Pay</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {employees.map((e: any) => (
                                <tr key={e.id}>
                                    <td className="py-2.5 font-mono text-xs">{e.employee_code}</td>
                                    <td className="py-2.5 font-semibold">{e.full_name}</td>
                                    <td className="py-2.5 text-xs text-slate-500">{e.designation}</td>
                                    <td className="py-2.5 text-right"><Money amount={Number(e.basic_salary) + Number(e.allowances)} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}

