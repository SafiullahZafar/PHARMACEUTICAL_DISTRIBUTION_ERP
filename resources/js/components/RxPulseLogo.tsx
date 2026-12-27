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
            <div
                className={`${boxSize} flex shrink-0 items-center justify-center rounded-xl shadow-sm`}
                style={{
                    background: 'linear-gradient(135deg, #FFB599 0%, #ff7347 100%)',
                    boxShadow: '0 2px 8px rgba(255,115,71,0.35)',
                }}
            >
                <svg viewBox="0 0 64 64" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path
                        d="M10 34h11l5-14 8 26 6-16 4 4h10"
                        stroke="#ffffff"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <circle cx="51" cy="17" r="4.5" fill="rgba(255,255,255,0.8)" />
                </svg>
            </div>
            {showWordmark && (
                <div className="leading-tight">
                    <div
                        className={`${textSize} font-bold tracking-tight`}
                        style={{ color: dark ? '#FFEBE1' : '#111111' }}
                    >
                        Rx<span style={{ color: '#FFB599' }}>Pulse</span>
                    </div>
                    {subtitle && (
                        <div
                            className="text-[11px] font-medium"
                            style={{ color: dark ? 'rgba(255,181,153,0.6)' : '#8c5537' }}
                        >
                            {subtitle}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
