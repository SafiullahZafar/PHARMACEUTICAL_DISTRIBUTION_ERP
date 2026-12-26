interface RxPulseLogoProps {
    size?: 'sm' | 'md' | 'lg';
    showWordmark?: boolean;
    subtitle?: string;
    dark?: boolean;
}

export function RxPulseLogo({ size = 'md', showWordmark = true, subtitle, dark = true }: RxPulseLogoProps) {
    const boxSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
    const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

    return (
        <div className="inline-flex items-center gap-2.5">
            <div className={`${boxSize} flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 shadow-sm ring-1 ring-white/15`}>
                <svg viewBox="0 0 64 64" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path
                        d="M10 34h11l5-14 8 26 6-16 4 4h10"
                        stroke="#ffffff"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <circle cx="51" cy="17" r="4.5" fill="#99f6e4" />
                </svg>
            </div>
            {showWordmark && (
                <div className="leading-tight">
                    <div className={`${textSize} font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
                        Rx<span className="text-teal-400">Pulse</span>
                    </div>
                    {subtitle && (
                        <div className={`text-[11px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {subtitle}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

