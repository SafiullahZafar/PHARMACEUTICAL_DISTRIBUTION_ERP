import { router } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function ReleaseQueue({ receipts }: any) {
    return (
        <AppLayout title="QA Release Queue">
            <div
                className="rounded-2xl p-5 shadow-sm"
                style={{ background: 'white', border: '1px solid rgba(255,181,153,0.25)' }}
            >
                <h2 className="mb-4 text-sm font-bold" style={{ color: '#111111' }}>
                    Quarantined & Released Goods Receipts
                </h2>
                <div className="space-y-3">
                    {receipts.data.map((grn: any) => (
                        <div
                            key={grn.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                            style={{ border: '1px solid rgba(255,181,153,0.2)', background: '#fff5f0' }}
                        >
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold" style={{ color: '#111111' }}>{grn.grn_number}</span>
                                    <StatusBadge status={grn.status} />
                                </div>
                                <div className="mt-1 text-xs" style={{ color: '#8c5537' }}>
                                    Supplier: {grn.supplier?.name} · Cost: <Money amount={grn.total_cost} />
                                </div>
                            </div>
                            {grn.status === 'quarantined' && (
                                <button
                                    type="button"
                                    onClick={() => router.post(`/quality/release/${grn.id}`)}
                                    className="rounded-xl px-4 py-2 text-xs font-semibold transition"
                                    style={{ background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)', color: '#111111' }}
                                >
                                    Approve & Release to Saleable
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
