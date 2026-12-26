import { router } from '@inertiajs/react';
import { Money } from '@/components/Money';
import { StatusBadge } from '@/components/StatusBadge';
import AppLayout from '@/layouts/AppLayout';

export default function ReleaseQueue({ receipts }: any) {
    return (
        <AppLayout title="QA Release Queue">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="mb-4 text-sm font-semibold text-slate-900">Quarantined & Released Goods Receipts</h2>
                <div className="space-y-3">
                    {receipts.data.map((grn: any) => (
                        <div key={grn.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 p-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">{grn.grn_number}</span>
                                    <StatusBadge status={grn.status} />
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    Supplier: {grn.supplier?.name} · Cost: <Money amount={grn.total_cost} />
                                </div>
                            </div>
                            {grn.status === 'quarantined' && (
                                <button
                                    type="button"
                                    onClick={() => router.post(`/quality/release/${grn.id}`)}
                                    className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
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

