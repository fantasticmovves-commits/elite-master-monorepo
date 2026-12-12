import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Activity,
    ChevronDown,
    Clock,
    Eye,
    Globe,
    Monitor,
    Smartphone,
    Sparkles,
    Tablet,
    TrendingUp,
    Users,
} from "lucide-react";
import api from "@/api";

function fmtDuration(sec) {
    if (!sec) return "0 с";
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    if (m === 0) return `${s} с`;
    return `${m} хв${s ? ` ${s} с` : ""}`;
}

function fmtTime(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("uk-UA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function isOnline(lastSeen) {
    return lastSeen && Date.now() - new Date(lastSeen).getTime() < 3 * 60 * 1000;
}

const DEVICE_ICONS = { mobile: Smartphone, tablet: Tablet, desktop: Monitor };

function Tile({ children, className = "", delay = 0 }) {
    return (
        <div
            className={`em-an-tile relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_16px_48px_rgba(15,23,42,0.09)] ${className}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-transparent to-sky-50/70" />
            <div className="relative">{children}</div>
        </div>
    );
}

function Metric({ icon: Icon, label, value, hint, accent = "#0ea5e9", delay = 0, testid }) {
    return (
        <Tile className="p-4" delay={delay} data-testid={testid}>
            <div className="flex items-start justify-between gap-3" data-testid={testid}>
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
                    <p className="mt-2 text-[1.55rem] font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
                    {hint ? <p className="mt-1 text-[12px] text-slate-500">{hint}</p> : null}
                </div>
                <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${accent}, ${accent}bb)`, boxShadow: `0 12px 28px ${accent}33` }}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </Tile>
    );
}

/** Simple area+line chart for last 14 days sessions */
function SessionsChart({ series }) {
    const w = 560;
    const h = 180;
    const pad = { t: 16, r: 12, b: 28, l: 36 };
    const max = Math.max(1, ...series.map((d) => d.count));
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const pts = series.map((d, i) => {
        const x = pad.l + (series.length <= 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
        const y = pad.t + innerH - (d.count / max) * innerH;
        return { x, y, ...d };
    });
    const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const area = pts.length
        ? `${line} L ${pts[pts.length - 1].x} ${pad.t + innerH} L ${pts[0].x} ${pad.t + innerH} Z`
        : "";

    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="h-[200px] w-full" role="img" aria-label="Сесії за 14 днів">
            <defs>
                <linearGradient id="anArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                </linearGradient>
            </defs>
            {[0, 0.5, 1].map((t) => {
                const y = pad.t + innerH * (1 - t);
                return (
                    <g key={t}>
                        <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                        <text x={pad.l - 8} y={y + 3} textAnchor="end" className="fill-slate-400" fontSize="10">
                            {Math.round(max * t)}
                        </text>
                    </g>
                );
            })}
            {area ? <path d={area} fill="url(#anArea)" /> : null}
            {line ? <path d={line} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /> : null}
            {pts.map((p, i) => (
                <g key={i}>
                    <circle cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke="#0ea5e9" strokeWidth="2" />
                    {(i === 0 || i === pts.length - 1 || i % 2 === 0) && (
                        <text x={p.x} y={h - 8} textAnchor="middle" className="fill-slate-400" fontSize="9">
                            {p.label}
                        </text>
                    )}
                </g>
            ))}
        </svg>
    );
}

function HorizontalBars({ items, labelKey, valueKey, color = "#8b5cf6" }) {
    const max = Math.max(1, ...items.map((i) => i[valueKey] || 0));
    return (
        <div className="space-y-2.5">
            {items.map((item) => {
                const val = item[valueKey] || 0;
                const pct = Math.max(4, (val / max) * 100);
                return (
                    <div key={item[labelKey]} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_40px] items-center gap-2 text-[12.5px]">
                        <span className="truncate font-medium text-slate-600" title={item[labelKey]}>
                            {item[labelKey]}
                        </span>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)` }}
                            />
                        </div>
                        <span className="text-right font-semibold tabular-nums text-slate-800">{val}</span>
                    </div>
                );
            })}
        </div>
    );
}

function DeviceDonut({ counts }) {
    const total = Math.max(1, counts.desktop + counts.mobile + counts.tablet + counts.other);
    const parts = [
        { key: "desktop", label: "Desktop", value: counts.desktop, color: "#0ea5e9" },
        { key: "mobile", label: "Mobile", value: counts.mobile, color: "#8b5cf6" },
        { key: "tablet", label: "Tablet", value: counts.tablet, color: "#10b981" },
        { key: "other", label: "Other", value: counts.other, color: "#94a3b8" },
    ].filter((p) => p.value > 0);
    let angle = -90;
    const r = 54;
    const cx = 70;
    const cy = 70;
    const arcs = parts.map((p) => {
        const sweep = (p.value / total) * 360;
        const start = angle;
        angle += sweep;
        const a0 = (start * Math.PI) / 180;
        const a1 = ((start + sweep) * Math.PI) / 180;
        const x0 = cx + r * Math.cos(a0);
        const y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const large = sweep > 180 ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
        return { ...p, d };
    });

    return (
        <div className="flex flex-wrap items-center gap-5">
            <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0">
                {arcs.length ? (
                    arcs.map((a) => <path key={a.key} d={a.d} fill={a.color} opacity="0.9" />)
                ) : (
                    <circle cx={cx} cy={cy} r={r} fill="#e2e8f0" />
                )}
                <circle cx={cx} cy={cy} r="32" fill="white" />
                <text x={cx} y={cy + 4} textAnchor="middle" className="fill-slate-800" fontSize="14" fontWeight="700">
                    {counts.desktop + counts.mobile + counts.tablet + counts.other}
                </text>
            </svg>
            <div className="min-w-[140px] space-y-2 text-[12.5px]">
                {parts.map((p) => (
                    <div key={p.key} className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-2 text-slate-600">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                            {p.label}
                        </span>
                        <span className="font-semibold tabular-nums text-slate-800">
                            {p.value} · {Math.round((p.value / total) * 100)}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function VisitorRow({ v }) {
    const [open, setOpen] = useState(false);
    const Icon = DEVICE_ICONS[v.device?.type] || Monitor;
    const online = isOnline(v.last_seen);
    const pages = v.pages || [];
    return (
        <div className="border-b border-slate-100 last:border-0">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-sky-50/60"
                data-testid={`visitor-row-${v.id}`}
            >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-violet-100 text-sky-700">
                    <Icon className="h-5 w-5" />
                    {online ? (
                        <span
                            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
                            data-testid={`visitor-online-${v.id}`}
                        />
                    ) : null}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-800">{v.ip || "—"}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                            {v.device?.type || "device"}
                        </span>
                        {v.lang ? (
                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-700">{v.lang}</span>
                        ) : null}
                    </div>
                    <p className="mt-0.5 text-[12px] text-slate-500">
                        {fmtTime(v.last_seen)} · {fmtDuration(v.duration_sec)} · {v.pages_count ?? pages.length} стор.
                    </p>
                </div>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
            </button>
            {open ? (
                <div className="border-t border-slate-50 bg-slate-50/80 px-4 py-3" data-testid={`visitor-pages-${v.id}`}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Шлях сторінок</p>
                    {pages.length === 0 ? (
                        <p className="text-[13px] text-slate-400">Немає переглядів</p>
                    ) : (
                        <ul className="space-y-1.5">
                            {pages.map((p, i) => (
                                <li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-1.5 text-[12.5px] shadow-sm">
                                    <span className="truncate font-mono text-slate-700">{p.path || p}</span>
                                    <span className="shrink-0 text-slate-400">{p.ts ? fmtTime(p.ts) : ""}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : null}
        </div>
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

    const series14 = useMemo(() => {
        const days = [];
        const now = new Date();
        for (let i = 13; i >= 0; i--) {
            const d = new Date(now);
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            days.push({
                key,
                label: `${d.getDate()}.${d.getMonth() + 1}`,
                count: 0,
            });
        }
        const map = Object.fromEntries(days.map((d) => [d.key, d]));
        for (const v of visitors) {
            const raw = v.started_at || v.last_seen;
            if (!raw) continue;
            const key = new Date(raw).toISOString().slice(0, 10);
            if (map[key]) map[key].count += 1;
        }
        return days;
    }, [visitors]);

    const devices = useMemo(() => {
        const c = { desktop: 0, mobile: 0, tablet: 0, other: 0 };
        for (const v of visitors) {
            const t = v.device?.type || "other";
            if (t in c) c[t] += 1;
            else c.other += 1;
        }
        return c;
    }, [visitors]);

    const langBars = useMemo(() => {
        const m = {};
        for (const v of visitors) {
            const l = (v.lang || "—").toLowerCase();
            m[l] = (m[l] || 0) + 1;
        }
        return Object.entries(m)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [visitors]);

    const topPages = overview?.top_pages || [];
    const bounceApprox = useMemo(() => {
        if (!visitors.length) return 0;
        const single = visitors.filter((v) => (v.pages_count ?? (v.pages || []).length) <= 1).length;
        return Math.round((single / visitors.length) * 100);
    }, [visitors]);

    const pagesPerSession = useMemo(() => {
        if (!visitors.length) return 0;
        const sum = visitors.reduce((a, v) => a + (v.pages_count ?? (v.pages || []).length), 0);
        return (sum / visitors.length).toFixed(1);
    }, [visitors]);

    return (
        <div className="relative space-y-6" data-testid="admin-analytics-page">
            <style>{`
                @keyframes emAnIn {
                    from { opacity: 0; transform: translateY(12px) scale(.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .em-an-tile { animation: emAnIn .55s cubic-bezier(.22,1,.36,1) both; }
                @keyframes emAnSoft {
                    0%,100% { transform: translate(0,0); }
                    50% { transform: translate(10px,-8px); }
                }
                .em-an-blob { animation: emAnSoft 11s ease-in-out infinite; }
            `}</style>

            <div className="pointer-events-none absolute -left-16 -top-8 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl em-an-blob" />
            <div className="pointer-events-none absolute right-0 top-16 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl em-an-blob" style={{ animationDelay: "1.6s" }} />

            <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-600 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Audience insights
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-900 md:text-[2.75rem]">
                        Відвідувачі
                    </h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">
                        Як у Google Analytics: сесії, сторінки, пристрої, мови та шлях користувача. Оновлення кожні 30 с.
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[12px] text-slate-600 shadow-sm">
                    <div className="flex items-center gap-2 font-semibold text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" />
                        Live · {overview?.online ?? 0} online
                    </div>
                </div>
            </div>

            <div className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Metric icon={Users} label="Зараз на сайті" value={overview?.online ?? 0} hint="останні 3 хв" accent="#10b981" delay={0} testid="analytics-online" />
                <Metric icon={Eye} label="Сьогодні" value={overview?.today ?? 0} hint="сесії з 00:00" accent="#0ea5e9" delay={40} testid="analytics-today" />
                <Metric icon={Globe} label="За 7 днів" value={overview?.week ?? 0} hint={`місяць переглядів · ${overview?.pageviews_month ?? "—"}`} accent="#8b5cf6" delay={80} testid="analytics-week" />
                <Metric icon={Clock} label="Сер. час / bounce" value={fmtDuration(overview?.avg_duration ?? 0)} hint={`≈ ${bounceApprox}% bounce · ${pagesPerSession} стор/сесію`} accent="#f59e0b" delay={120} testid="analytics-avg" />
            </div>

            <div className="relative grid gap-4 xl:grid-cols-[1.25fr_0.85fr]">
                <Tile className="p-5" delay={100}>
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-sky-500" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Сесії · 14 днів</h2>
                        </div>
                        <span className="text-[12px] text-slate-400">з останніх відвідувачів</span>
                    </div>
                    <SessionsChart series={series14} />
                </Tile>

                <Tile className="p-5" delay={140}>
                    <div className="mb-3 flex items-center gap-2">
                        <Monitor className="h-4 w-4 text-violet-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Пристрої</h2>
                    </div>
                    <DeviceDonut counts={devices} />
                </Tile>
            </div>

            <div className="relative grid gap-4 lg:grid-cols-2">
                <Tile className="p-5" delay={160} data-testid="analytics-top-pages">
                    <div className="mb-4 flex items-center gap-2">
                        <Activity className="h-4 w-4 text-fuchsia-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Популярні сторінки · 30 днів</h2>
                    </div>
                    {topPages.length ? (
                        <HorizontalBars
                            items={topPages.map((p) => ({
                                label: p.path === "/" ? "/ (головна)" : p.path,
                                value: p.count,
                            }))}
                            labelKey="label"
                            valueKey="value"
                            color="#a855f7"
                        />
                    ) : (
                        <p className="text-[13px] text-slate-400">Ще немає даних</p>
                    )}
                </Tile>

                <Tile className="p-5" delay={180}>
                    <div className="mb-4 flex items-center gap-2">
                        <Globe className="h-4 w-4 text-sky-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Мови інтерфейсу</h2>
                    </div>
                    {langBars.length ? (
                        <HorizontalBars items={langBars} labelKey="label" valueKey="value" color="#0ea5e9" />
                    ) : (
                        <p className="text-[13px] text-slate-400">Ще немає даних</p>
                    )}
                </Tile>
            </div>

            <Tile className="overflow-hidden" delay={200} data-testid="visitors-table">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-3">
                    <div>
                        <h2 className="text-[14px] font-semibold text-slate-900">Останні відвідувачі</h2>
                        <p className="text-[12px] text-slate-400">IP, пристрій, час на сайті, шлях сторінок</p>
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-700">
                        {visitors.length} сесій
                    </span>
                </div>
                {visitors.length === 0 ? (
                    <p className="p-8 text-center text-[13px] text-slate-400">Поки немає відвідувачів</p>
                ) : (
                    visitors.map((v) => <VisitorRow key={v.id} v={v} />)
                )}
            </Tile>
        </div>
    );
}
