import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Money } from '@/components/Money';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };
const thStyle = { color: '#8c5537' } as const;
const rowB = { borderBottom: '1px solid rgba(255,181,153,0.1)' } as const;

export default function HrPayroll({ employees }: any) {
    const { data, setData, post, processing, reset } = useForm({ employee_code: '', full_name: '', designation: '', basic_salary: 45000, allowances: 5000 });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/hr/employees', { onSuccess: () => reset() });
    };

    return (
        <AppLayout title="HR, Attendance & Payroll">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Add Employee</h2>
                    <div><label style={lbl}>Employee Code</label><input value={data.employee_code} onChange={(e) => setData('employee_code', e.target.value)} placeholder="EMP-001" style={inp} required /></div>
                    <div><label style={lbl}>Full Name</label><input value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} placeholder="Full Name" style={inp} required /></div>
                    <div><label style={lbl}>Designation</label><input value={data.designation} onChange={(e) => setData('designation', e.target.value)} placeholder="Designation" style={inp} required /></div>
                    <div className="grid grid-cols-2 gap-2">
                        <div><label style={lbl}>Basic Salary</label><input type="number" value={data.basic_salary} onChange={(e) => setData('basic_salary', Number(e.target.value))} style={{ ...inp, width: '100%' }} /></div>
                        <div><label style={lbl}>Allowances</label><input type="number" value={data.allowances} onChange={(e) => setData('allowances', Number(e.target.value))} style={{ ...inp, width: '100%' }} /></div>
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Save Employee
                    </button>
                </form>

                <div className="rounded-2xl p-5 shadow-sm lg:col-span-2" style={card}>
                    <h2 className="mb-3 text-sm font-bold" style={{ color: '#111111' }}>Employee Directory</h2>
                    <table className="w-full text-left text-sm">
                        <thead style={{ borderBottom: '1px solid rgba(255,181,153,0.2)' }}>
                            <tr>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Code</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Name</th>
                                <th className="py-2.5 pr-4 text-xs font-semibold uppercase tracking-wider" style={thStyle}>Designation</th>
                                <th className="py-2.5 text-right text-xs font-semibold uppercase tracking-wider" style={thStyle}>Gross Pay</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map((e: any) => (
                                <tr key={e.id} style={rowB}>
                                    <td className="py-3 pr-4 font-mono text-xs" style={{ color: '#c44420' }}>{e.employee_code}</td>
                                    <td className="py-3 pr-4 font-semibold" style={{ color: '#111111' }}>{e.full_name}</td>
                                    <td className="py-3 pr-4 text-xs" style={{ color: '#8c5537' }}>{e.designation}</td>
                                    <td className="py-3 text-right" style={{ color: '#111111' }}><Money amount={Number(e.basic_salary) + Number(e.allowances)} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
