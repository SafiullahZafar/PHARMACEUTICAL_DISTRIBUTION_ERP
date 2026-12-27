import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import AppLayout from '@/layouts/AppLayout';

export default function Messages({ messages, tenants }: any) {
    const { data, setData, post, processing, reset } = useForm({
        tenant_id: '',
        subject: '',
        body: '',
        severity: 'info',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/messages', { onSuccess: () => reset('subject', 'body') });
    };

    return (
        <AppLayout title="Super Admin Messages & Broadcasts">
            <div className="grid gap-6 lg:grid-cols-3">
                <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-sm font-bold">Send Message to Demo or Owner</h2>
                    <select value={data.tenant_id} onChange={(e) => setData('tenant_id', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        <option value="">All Active Owners & Demos (Broadcast)</option>
                        {tenants.map((t: any) => (
                            <option key={t.id} value={t.id}>
                                {t.is_demo ? `[${t.demo_code}] ` : '[Owner] '}{t.name}
                            </option>
                        ))}
                    </select>
                    <select value={data.severity} onChange={(e) => setData('severity', e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="urgent">Urgent</option>
                    </select>
                    <input value={data.subject} onChange={(e) => setData('subject', e.target.value)} placeholder="Subject" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <textarea value={data.body} onChange={(e) => setData('body', e.target.value)} rows={4} placeholder="Message content..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" required />
                    <button type="submit" disabled={processing} className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                        Send Message
                    </button>
                </form>

                <div className="space-y-3 lg:col-span-2">
                    {messages.data.map((m: any) => (
                        <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900">{m.subject}</span>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium">
                                    {m.tenant?.demo_code ?? m.tenant?.name} · {m.is_read ? 'Read' : 'Unread'}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-600">{m.body}</p>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

