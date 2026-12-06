import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Clock, Eye, Globe, Monitor, Smartphone, Tablet, Users } from "lucide-react";
import api from "@/api";

function fmtDuration(sec) {
    if (!sec) return "0 хв";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s} с`;
    return `${m} хв ${s > 0 ? `${s} с` : ""}`.trim();
}

function fmtTime(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("uk-UA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function isOnline(lastSeen) {
    return lastSeen && Date.now() - new Date(lastSeen).getTime() < 3 * 60 * 1000;
}

const DEVICE_ICONS = { mobile: Smartphone, tablet: Tablet, desktop: Monitor };

function StatCard({ icon: Icon, label, value, testid }) {
    return (
        <div className="admin-card p-5" data-testid={testid}>
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                {label}
            </div>
            <p className="mt-2 font-serif text-3xl font-medium">{value}</p>
        </div>
    );
}

function VisitorRow({ v }) {
    const [open, setOpen] = useState(false);
    const Icon = DEVICE_ICONS[v.device?.type] || Monitor;
    const online = isOnline(v.last_seen);
    const pages = v.pages || [];
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex w-full flex-wrap items-center gap-3 border-b border-border/60 px-5 py-4 text-left transition-colors hover:bg-[#F9F8F6]"
                data-testid={`visitor-row-${v.id}`}
            >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {online ? (
                        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" data-testid={`visitor-online-${v.id}`} aria-label="онлайн" />
                    ) : null}
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-mono text-[14px] font-semibold" data-testid="visitor-ip">{v.ip}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                        {v.device?.os} · {v.device?.browser}
                        {v.lang ? ` · ${v.lang.toUpperCase()}` : ""}
                    </p>
                </div>
                <div className="text-right text-[12.5px] text-muted-foreground">
                    <p>{fmtTime(v.started_at)}</p>
                    <p className="mt-0.5 font-semibold text-foreground/80" data-testid="visitor-duration">{fmtDuration(v.duration_sec)}</p>
                </div>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-[12px] font-bold text-accent" data-testid="visitor-pages-count">
                    {v.pages_count} стор.
                </span>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {open ? (
                <div className="border-b border-border/60 bg-[#F9F8F6] px-5 py-4" data-testid={`visitor-pages-${v.id}`}>
                    <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Переглянуті сторінки</p>
                    <ol className="space-y-1.5">
                        {pages.map((p, i) => (
                            <li key={i} className="flex items-center justify-between gap-3 text-[13px]">
                                <span className="font-mono text-foreground/80">{p.path}</span>
                                <span className="shrink-0 text-[12px] text-muted-foreground">{fmtTime(p.at)}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            ) : null}
        </>
    );
}

export default function AnalyticsAdmin() {
    const { data: overview } = useQuery({
        queryKey: ["analytics-overview"],
        queryFn: async () => (await api.get("/admin/analytics/overview")).data,
        refetchInterval: 30000,
    });
    const { data: visitors = [] } = useQuery({
        queryKey: ["analytics-visitors"],
        queryFn: async () => (await api.get("/admin/analytics/visitors")).data,
        refetchInterval: 30000,
    });

    return (
        <div data-testid="admin-analytics-page">
            <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
            <h1 className="font-serif text-3xl font-medium tracking-tight">Відвідувачі сайту</h1>
            <p className="mt-1 text-[13.5px] text-muted-foreground">Хто заходить на сайт: IP-адреса, пристрій, час на сайті та переглянуті сторінки. Оновлюється автоматично.</p>

            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard icon={Users} label="Зараз на сайті" value={overview?.online ?? 0} testid="analytics-online" />
                <StatCard icon={Eye} label="Сьогодні" value={overview?.today ?? 0} testid="analytics-today" />
                <StatCard icon={Globe} label="За 7 днів" value={overview?.week ?? 0} testid="analytics-week" />
                <StatCard icon={Clock} label="Середній час" value={fmtDuration(overview?.avg_duration ?? 0)} testid="analytics-avg" />
            </div>

            {overview?.top_pages?.length ? (
                <div className="mt-6 admin-card p-5" data-testid="analytics-top-pages">
                    <p className="text-[14px] font-semibold">Популярні сторінки (30 днів)</p>
                    <div className="mt-3 space-y-2">
                        {overview.top_pages.map((p) => (
                            <div key={p.path} className="flex items-center gap-3 text-[13px]">
                                <span className="min-w-0 flex-1 truncate font-mono text-foreground/80">{p.path === "/" ? "/ (головна)" : p.path}</span>
                                <div className="h-1.5 rounded-full bg-accent/80" style={{ width: `${Math.max(8, (p.count / overview.top_pages[0].count) * 160)}px` }} />
                                <span className="w-8 shrink-0 text-right font-semibold">{p.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            <div className="mt-6 overflow-hidden admin-card" data-testid="visitors-table">
                {visitors.length === 0 ? (
                    <p className="p-12 text-center text-[14px] text-muted-foreground">Відвідувачів поки не зафіксовано. Як тільки хтось зайде на сайт — тут з'являться його IP, пристрій, час і переглянуті сторінки.</p>
                ) : (
                    visitors.map((v) => <VisitorRow key={v.id} v={v} />)
                )}
            </div>
        </div>
    );
}
