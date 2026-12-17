import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    Activity,
    ChevronDown,
    Clock,
    Compass,
    Eye,
    Globe,
    Monitor,
    PhoneCall,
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
    return new Date(iso).toLocaleString("uk-UA", {
        timeZone: "Europe/Kyiv",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function isOnline(lastSeen) {
    return lastSeen && Date.now() - new Date(lastSeen).getTime() < 3 * 60 * 1000;
}

function formatEventKind(kind) {
    if (kind === "call_click") return "Клік по телефону";
    if (kind === "lead_submit") return "Відправка заявки";
    if (kind === "cta_click") return "Клік по CTA";
    return kind || "Подія";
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

function HorizontalBars({ items, labelKey, valueKey, badgeKey, color = "#8b5cf6" }) {
    const max = Math.max(1, ...items.map((i) => i[valueKey] || 0));
    return (
        <div className="space-y-2.5">
            {items.map((item) => {
                const val = item[valueKey] || 0;
                const pct = Math.max(4, (val / max) * 100);
                const badge = badgeKey ? item[badgeKey] : 0;
                return (
                    <div key={item[labelKey]} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] items-center gap-2 text-[12.5px]">
                        <span className="truncate font-medium text-slate-600" title={item[labelKey]}>
                            {item[labelKey]}
                        </span>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)` }}
                            />
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                            {badge > 0 ? (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                                    {badge} дій
                                </span>
                            ) : null}
                            <span className="text-right font-semibold tabular-nums text-slate-800">{val}</span>
                        </div>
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
    const events = v.events || [];
    const callsCount = Number(v.calls_count || 0);
    const leadsCount = Number(v.leads_count || 0);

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
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-700">
                            {v.source_label || "Прямий захід"}
                        </span>
                        {callsCount > 0 ? (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                                {callsCount} дзвінків
                            </span>
                        ) : null}
                        {leadsCount > 0 ? (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700">
                                {leadsCount} заявок
                            </span>
                        ) : null}
                        {v.lang ? (
                            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-700">{v.lang}</span>
                        ) : null}
                    </div>
                    <p className="mt-0.5 text-[12px] text-slate-500">
                        {fmtTime(v.last_seen)} · {fmtDuration(v.duration_sec)} · {v.pages_count ?? pages.length} стор. · вхід: {v.landing_page || "/"}
                    </p>
                </div>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
            </button>
            {open ? (
                <div className="space-y-3 border-t border-slate-50 bg-slate-50/80 px-4 py-3" data-testid={`visitor-pages-${v.id}`}>
                    {events.length > 0 ? (
                        <div>
                            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-600">Дії та конверсії</p>
                            <ul className="space-y-1.5">
                                {events.map((ev, idx) => (
                                    <li key={idx} className="flex items-center justify-between gap-3 rounded-lg bg-emerald-50/70 px-3 py-1.5 text-[12.5px]">
                                        <span className="font-medium text-emerald-900">
                                            {formatEventKind(ev.kind)}{ev.label ? `: ${ev.label}` : ""}
                                        </span>
                                        <span className="truncate font-mono text-[11.5px] text-emerald-700">{ev.path || "/"}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                    <div>
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Шлях сторінок</p>
                        {pages.length === 0 ? (
                            <p className="text-[13px] text-slate-400">Немає переглядів</p>
                        ) : (
                            <ul className="space-y-1.5">
                                {pages.map((p, i) => (
                                    <li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-1.5 text-[12.5px] shadow-sm">
                                        <span className="truncate font-mono text-slate-700">{p.path || p}</span>
                                        <span className="shrink-0 text-slate-400">{(p.at || p.ts) ? fmtTime(p.at || p.ts) : ""}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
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
        if (Array.isArray(overview?.daily_14d) && overview.daily_14d.length) {
            return overview.daily_14d.map((d) => {
                const parts = String(d.date || "").split("-");
                const label = parts.length === 3 ? `${Number(parts[2])}.${Number(parts[1])}` : d.date;
                return {
                    key: d.date,
                    label,
                    count: Number(d.sessions || 0),
                };
            });
        }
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
        return days;
    }, [overview?.daily_14d]);

    const devices = useMemo(() => {
        const c = { desktop: 0, mobile: 0, tablet: 0, other: 0 };
        for (const v of visitors) {
            const t = v.device?.type || "other";
            if (t in c) c[t] += 1;
            else c.other += 1;
        }
        return c;
    }, [visitors]);

    const sourceBars = useMemo(() => {
        if (Array.isArray(overview?.sources) && overview.sources.length) {
            return overview.sources.map((s) => ({ label: s.source, value: s.count }));
        }
        const m = {};
        for (const v of visitors) {
            const l = v.source_label || "Прямий захід";
            m[l] = (m[l] || 0) + 1;
        }
        return Object.entries(m)
            .map(([label, value]) => ({ label, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [overview?.sources, visitors]);

    const landingBars = useMemo(() => {
        if (Array.isArray(overview?.top_landing_pages) && overview.top_landing_pages.length) {
            return overview.top_landing_pages.map((p) => ({
                label: p.path === "/" ? "/ (головна)" : p.path,
                value: p.count,
            }));
        }
        return [];
    }, [overview?.top_landing_pages]);

    const topPages = overview?.top_pages || [];
    const bounceRate = overview?.bounce_rate ?? 0;
    const conversionRate = overview?.conversion_rate ?? 0;
    const callsMonth = overview?.calls_month ?? 0;
    const leadsMonth = overview?.leads_month ?? 0;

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
                        Audience insights · Europe/Kyiv
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-900 md:text-[2.75rem]">
                        Відвідувачі
                    </h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">
                        Сесії за київським часом, джерела трафіку (Google Ads / органіка), кліки по телефонах, заявки та шлях користувача.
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
                <Metric icon={Eye} label="Сьогодні (Київ)" value={overview?.today ?? 0} hint={`за 7 днів · ${overview?.week ?? 0} сесій`} accent="#0ea5e9" delay={40} testid="analytics-today" />
                <Metric icon={PhoneCall} label="Дзвінки та заявки · 30д" value={callsMonth + leadsMonth} hint={`${callsMonth} тел · ${leadsMonth} заявок · CR ${conversionRate}%`} accent="#10b981" delay={80} testid="analytics-conversions" />
                <Metric icon={Clock} label="Сер. час / bounce" value={fmtDuration(overview?.avg_duration ?? 0)} hint={`${bounceRate}% bounce · ${overview?.pageviews_month ?? 0} переглядів/30д`} accent="#f59e0b" delay={120} testid="analytics-avg" />
            </div>

            <div className="relative grid gap-4 xl:grid-cols-[1.25fr_0.85fr]">
                <Tile className="p-5" delay={100}>
                    <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-sky-500" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Сесії · 14 днів (Київ)</h2>
                        </div>
                        <span className="text-[12px] text-slate-400">всього {overview?.total ?? 0} сесій</span>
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
                                conversions: p.conversions || 0,
                            }))}
                            labelKey="label"
                            valueKey="value"
                            badgeKey="conversions"
                            color="#a855f7"
                        />
                    ) : (
                        <p className="text-[13px] text-slate-400">Ще немає даних</p>
                    )}
                </Tile>

                <Tile className="p-5" delay={180}>
                    <div className="mb-4 flex items-center gap-2">
                        <Globe className="h-4 w-4 text-sky-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Джерела трафіку · 30 днів</h2>
                    </div>
                    {sourceBars.length ? (
                        <HorizontalBars items={sourceBars} labelKey="label" valueKey="value" color="#0ea5e9" />
                    ) : (
                        <p className="text-[13px] text-slate-400">Ще немає даних</p>
                    )}
                </Tile>
            </div>

            {landingBars.length > 0 ? (
                <Tile className="p-5" delay={190}>
                    <div className="mb-4 flex items-center gap-2">
                        <Compass className="h-4 w-4 text-emerald-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">Вхідні сторінки (landing) · 30 днів</h2>
                    </div>
                    <HorizontalBars items={landingBars} labelKey="label" valueKey="value" color="#10b981" />
                </Tile>
            ) : null}

            <Tile className="overflow-hidden" delay={200} data-testid="visitors-table">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-3">
                    <div>
                        <h2 className="text-[14px] font-semibold text-slate-900">Останні відвідувачі</h2>
                        <p className="text-[12px] text-slate-400">IP, джерело/UTM, пристрій, дзвінки/заявки, вхідна сторінка та шлях</p>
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
