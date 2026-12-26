export function formatMoney(amount: number | string | null | undefined, currency = 'PKR'): string {
    const num = Number(amount ?? 0);
    return `${currency} ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function Money({ amount, currency = 'PKR', className = '' }: { amount: number | string | null | undefined; currency?: string; className?: string }) {
    return <span className={`tabular-nums ${className}`}>{formatMoney(amount, currency)}</span>;
}

