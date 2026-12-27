import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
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
            <form
                onSubmit={submit}
                className="mx-auto max-w-2xl space-y-4 rounded-2xl p-6 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <h2 className="text-base font-bold" style={{ color: '#111111' }}>Company Settings</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label style={labelStyle}>Company Display Name</label>
                        <input value={data.name} onChange={(e) => setData('name', e.target.value)} style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Legal Name</label>
                        <input value={data.legal_name} onChange={(e) => setData('legal_name', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>Tax / NTN</label>
                        <input value={data.tax_registration_no} onChange={(e) => setData('tax_registration_no', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>Drug Sale License #</label>
                        <input value={data.drug_license_no} onChange={(e) => setData('drug_license_no', e.target.value)} style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>Base Currency</label>
                        <input value={data.base_currency} onChange={(e) => setData('base_currency', e.target.value)} style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Timezone</label>
                        <input value={data.timezone} onChange={(e) => setData('timezone', e.target.value)} style={inputStyle} required />
                    </div>
                    <div>
                        <label style={labelStyle}>Default Language</label>
                        <select value={data.locale} onChange={(e) => setData('locale', e.target.value)} style={inputStyle}>
                            <option value="en">English (LTR)</option>
                            <option value="ur">Urdu (RTL)</option>
                        </select>
                    </div>
                    <div>
                        <label style={labelStyle}>Fiscal Start Month</label>
                        <input
                            type="number"
                            min={1}
                            max={12}
                            value={data.fiscal_year_start_month}
                            onChange={(e) => setData('fiscal_year_start_month', Number(e.target.value))}
                            style={inputStyle}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                >
                    Save Settings
                </button>
            </form>
        </AppLayout>
    );
}
