"use client";

export function LogoMark({ className = "h-9 w-9" }) {
    return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true" data-testid="logo-mark">
            <rect width="32" height="32" rx="9" fill="var(--accent)" />
            <path
                d="M9 20.5 16 13l7 7.5"
                stroke="#fff"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M12 24.5h8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
    );
}

export default function Logo({ light = false }) {
    return (
        <span className="flex items-center gap-3" data-testid="logo">
            <LogoMark />
            <span className="leading-none">
                <span className={`font-serif text-[22px] font-semibold tracking-tight ${light ? "text-white" : "text-foreground"}`}>
                    Elite Master
                </span>
                <span className={`mt-1 block text-[9.5px] font-medium uppercase tracking-[0.22em] whitespace-nowrap ${light ? "text-white/60" : "text-muted-foreground"}`}>
                    сервіс побутової техніки
                </span>
            </span>
        </span>
    );
}
