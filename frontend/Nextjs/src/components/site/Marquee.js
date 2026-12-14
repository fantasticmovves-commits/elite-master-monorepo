"use client";

export default function Marquee({ items = [] }) {
    if (!items.length) return null;
    const row = (ariaHidden) => (
        <div className="flex shrink-0 items-center gap-16 pr-16 md:gap-24 md:pr-24" aria-hidden={ariaHidden || undefined}>
            {items.map((item, i) => (
                <span key={i} className="flex items-center gap-16 md:gap-24">
                    <span className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.28em] text-foreground/70">
                        {item}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-accent/60" aria-hidden="true" />
                </span>
            ))}
        </div>
    );
    return (
        <section className="marquee-paused overflow-hidden border-y border-border py-7" data-testid="brands-marquee">
            <div className="animate-marquee flex w-max">
                {row(false)}
                {row(true)}
            </div>
        </section>
    );
}
