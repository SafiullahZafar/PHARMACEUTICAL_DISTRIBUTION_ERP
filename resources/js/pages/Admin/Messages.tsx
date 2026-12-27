import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

const card = { background: 'white', border: '1px solid rgba(255,181,153,0.2)' } as const;
const inp = { border: '1px solid rgba(255,181,153,0.5)', background: '#fff5f0', color: '#111111', borderRadius: 10, padding: '8px 12px', fontSize: 14, width: '100%', outline: 'none' } as const;
const lbl = { display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600 as const, color: '#3d261a' };

const severityStyle: Record<string, { background: string; color: string; border: string }> = {
    info:    { background: '#eff6ff', color: '#1e3a5f', border: '1px solid #bfdbfe' },
    warning: { background: '#fffbeb', color: '#78350f', border: '1px solid #fde68a' },
    urgent:  { background: '#fef2f2', color: '#7f1d1d', border: '1px solid #fecaca' },
};

export default function Messages({ messages, tenants }: any) {
    const { data, setData, post, processing, reset } = useForm({ tenant_id: '', subject: '', body: '', severity: 'info' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/messages', { onSuccess: () => reset('subject', 'body') });
    };

    return (
        <AppLayout title="Super Admin Messages & Broadcasts">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={card}>
                    <h2 className="text-sm font-bold" style={{ color: '#111111' }}>Send Message</h2>
                    <div>
                        <label style={lbl}>Recipient</label>
                        <select value={data.tenant_id} onChange={(e) => setData('tenant_id', e.target.value)} style={inp}>
                            <option value="">All Active Owners & Demos (Broadcast)</option>
                            {tenants.map((t: any) => (
                                <option key={t.id} value={t.id}>{t.is_demo ? `[${t.demo_code}] ` : '[Owner] '}{t.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={lbl}>Severity</label>
                        <select value={data.severity} onChange={(e) => setData('severity', e.target.value)} style={inp}>
                            <option value="info">Info</option>
                            <option value="warning">Warning</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>
                    <div>
                        <label style={lbl}>Subject</label>
                        <input value={data.subject} onChange={(e) => setData('subject', e.target.value)} placeholder="Subject" style={inp} required />
                    </div>
                    <div>
                        <label style={lbl}>Message</label>
                        <textarea value={data.body} onChange={(e) => setData('body', e.target.value)} rows={4} placeholder="Message content…" style={{ ...inp, resize: 'vertical' }} required />
                    </div>
                    <button type="submit" disabled={processing} className="w-full rounded-xl py-2.5 text-sm font-semibold transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#FFB599 0%,#ff7347 100%)', color: '#111111' }}>
                        Send Message
                    </button>
                </form>

                <div className="space-y-3 lg:col-span-2">
                    {messages.data.map((m: any) => {
                        const sev = severityStyle[m.severity] ?? severityStyle.info;
                        return (
                            <div key={m.id} className="rounded-2xl p-4 shadow-sm" style={card}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold" style={{ color: '#111111' }}>{m.subject}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={sev}>{m.severity}</span>
                                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ background: '#FFF8F5', color: '#8c5537', border: '1px solid rgba(255,181,153,0.3)' }}>
                                            {m.tenant?.demo_code ?? m.tenant?.name} · {m.is_read ? 'Read' : 'Unread'}
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-1.5 text-sm" style={{ color: '#3d261a' }}>{m.body}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
