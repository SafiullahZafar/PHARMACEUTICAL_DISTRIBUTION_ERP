import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function Company({ company }: any) {
    const { data, setData, put, processing } = useForm({
        name: company.name ?? 'Pixora Pharma',
        legal_name: company.legal_name ?? '',
        tax_registration_no: company.tax_registration_no ?? '',
        drug_license_no: company.drug_license_no ?? '',
        base_currency: company.base_currency ?? 'PKR',
        timezone: company.timezone ?? 'Asia/Karachi',
        locale: company.locale ?? 'en',
        fiscal_year_start_month: company.fiscal_year_start_month ?? 7,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        put('/settings/company');
    };

    return (
        <AppLayout title="Company Profile & Localization">
            <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Company Display Name (Branding)</label>
                        <input value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Legal Name</label>
                        <input value={data.legal_name} onChange={(e) => setData('legal_name', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Tax / NTN</label>
                        <input value={data.tax_registration_no} onChange={(e) => setData('tax_registration_no', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Drug Sale License #</label>
                        <input value={data.drug_license_no} onChange={(e) => setData('drug_license_no', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Base Currency</label>
                        <input value={data.base_currency} onChange={(e) => setData('base_currency', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Timezone</label>
                        <input value={data.timezone} onChange={(e) => setData('timezone', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Default Language</label>
                        <select value={data.locale} onChange={(e) => setData('locale', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="en">English (LTR)</option>
                            <option value="ur">Urdu (RTL)</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Fiscal Start Month</label>
                        <input type="number" min={1} max={12} value={data.fiscal_year_start_month} onChange={(e) => setData('fiscal_year_start_month', Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                </div>
                <button type="submit" disabled={processing} className="rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                    Save Settings
                </button>
            </form>
        </AppLayout>
    );
}

