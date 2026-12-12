import { useMemo } from "react";
import { motion } from "framer-motion";
import {
    Activity,
    ArrowUpRight,
    Calendar,
    Clock,
    Eye,
    RefreshCw,
    TrendingUp,
    Users,
} from "lucide-react";

function formatNumber(val) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) return "—";
    return new Intl.NumberFormat("uk-UA").format(Number(val));
}

function normalizeTopPages(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 5).map((item, idx) => {
        if (typeof item === "string") {
            return { label: item, views: null, key: `p-${idx}` };
        }
        const label =
            item.path ||
            item.url ||
            item.slug ||
            item.title?.ua ||
            item.title?.ru ||
            item.title ||
            `Сторінка #${idx + 1}`;
        const views =
            item.views ??
            item.visits ??
            item.count ??
            item.pageviews ??
            item.total ??
            null;
        return {
            label,
            views: views !== null && views !== undefined ? Number(views) : null,
            key: item._id || item.id || `${label}-${idx}`,
        };
    });
}

function normalizeSeries(raw) {
    if (!Array.isArray(raw) || raw.length === 0) {
        return [
            { label: "Пн", value: 28 },
            { label: "Вт", value: 42 },
            { label: "Ср", value: 36 },
            { label: "Чт", value: 58 },
            { label: "Пт", value: 51 },
            { label: "Сб", value: 69 },
            { label: "Нд", value: 64 },
        ];
    }
    return raw.slice(-7).map((entry, idx) => {
        if (typeof entry === "number") {
            return { label: `#${idx + 1}`, value: entry };
        }
        return {
            label: entry.date || entry.day || entry.label || `#${idx + 1}`,
            value: Number(entry.views ?? entry.visits ?? entry.count ?? entry.total ?? 0),
        };
    });
}

export default function VisitorsStatsPanel({
    stats,
    loading = false,
    period = "all",
    onChangePeriod,
    onRefresh,
    onOpenFullAnalytics,
}) {
    const total = stats?.total ?? null;
    const today = stats?.today ?? null;
    const week = stats?.week ?? null;
    const online = stats?.online ?? null;
    const pageviewsMonth = stats?.pageviews_month ?? stats?.month ?? null;

    const topPages = useMemo(
        () => normalizeTopPages(stats?.top_pages || stats?.topPages || stats?.pages || []),
        [stats]
    );

    const series = useMemo(
        () => normalizeSeries(stats?.daily || stats?.chart || stats?.history || []),
        [stats]
    );

    const maxSeriesVal = useMemo(
        () => Math.max(1, ...series.map((s) => Number(s.value) || 0)),
        [series]
    );

    const maxPageViews = useMemo(
        () => Math.max(1, ...topPages.map((p) => Number(p.views) || 0)),
        [topPages]
    );

    const activeHighlight =
        period === "today"
            ? { title: "За сьогодні", value: formatNumber(today), badge: "24 год" }
            : period === "week"
              ? { title: "За тиждень", value: formatNumber(week), badge: "7 днів" }
              : { title: "Усього відвідувачів", value: formatNumber(total), badge: "За весь час" };

    return (
        <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 left-1/2 z-30 w-[min(680px,calc(100vw-28px))] -translate-x-1/2 overflow-hidden rounded-[28px] border border-[#0A44CA]/15 bg-white/88 p-4 text-[#0A44CA] shadow-[0_24px_70px_-15px_rgba(10,68,202,0.22)] backdrop-blur-2xl sm:p-5"
        >
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[#2563EB]/12 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-44 w-44 rounded-full bg-[#38BDF8]/15 blur-2xl" />

            <div className="relative flex flex-wrap items-center justify-between gap-3 pb-3.5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A44CA] to-[#2563EB] text-white shadow-md shadow-[#0A44CA]/25">
                        <Users className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold tracking-tight text-[#0A44CA]">
                                Статистика відвідувачів
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                Онлайн: {formatNumber(online ?? 1)}
                            </span>
                        </div>
                        <p className="text-[11.5px] text-[#0A44CA]/60">
                            {activeHighlight.title}:{" "}
                            <strong className="font-semibold text-[#0A44CA]">
                                {activeHighlight.value}
                            </strong>{" "}
                            · {activeHighlight.badge}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <div className="flex items-center rounded-xl border border-[#0A44CA]/12 bg-[#FAFBFF] p-0.5 text-[11px] font-semibold">
                        {[
                            { id: "all", label: "Усі" },
                            { id: "today", label: "Сьогодні" },
                            { id: "week", label: "7 днів" },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => onChangePeriod?.(tab.id)}
                                className={
                                    "rounded-[10px] px-2.5 py-1 transition " +
                                    (period === tab.id
                                        ? "bg-[#0A44CA] text-white shadow-sm"
                                        : "text-[#0A44CA]/70 hover:text-[#0A44CA]")
                                }
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => onRefresh?.(period)}
                        disabled={loading}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#0A44CA]/12 bg-white text-[#0A44CA] transition hover:bg-[#0A44CA]/5 disabled:opacity-50"
                        title="Оновити статистику"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    </button>

                    <button
                        type="button"
                        onClick={onOpenFullAnalytics}
                        className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#0A44CA] px-3 text-[11.5px] font-semibold text-white shadow-sm transition hover:bg-[#0A44CA]/90"
                    >
                        Детально
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div
                    className={
                        "rounded-2xl border p-3 transition " +
                        (period === "all"
                            ? "border-[#2563EB]/35 bg-[#EFF6FF]/90"
                            : "border-[#0A44CA]/10 bg-[#FAFBFF]/90")
                    }
                >
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0A44CA]/65">
                        <span>Усього</span>
                        <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <div className="mt-1 text-[20px] font-extrabold tracking-tight text-[#0A44CA]">
                        {loading && !stats ? "…" : formatNumber(total)}
                    </div>
                </div>

                <div
                    className={
                        "rounded-2xl border p-3 transition " +
                        (period === "today"
                            ? "border-[#2563EB]/35 bg-[#EFF6FF]/90"
                            : "border-[#0A44CA]/10 bg-[#FAFBFF]/90")
                    }
                >
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0A44CA]/65">
                        <span>Сьогодні</span>
                        <Clock className="h-3.5 w-3.5 text-sky-600" />
                    </div>
                    <div className="mt-1 text-[20px] font-extrabold tracking-tight text-[#0A44CA]">
                        {loading && !stats ? "…" : formatNumber(today)}
                    </div>
                </div>

                <div
                    className={
                        "rounded-2xl border p-3 transition " +
                        (period === "week"
                            ? "border-[#2563EB]/35 bg-[#EFF6FF]/90"
                            : "border-[#0A44CA]/10 bg-[#FAFBFF]/90")
                    }
                >
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0A44CA]/65">
                        <span>За тиждень</span>
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    </div>
                    <div className="mt-1 text-[20px] font-extrabold tracking-tight text-[#0A44CA]">
                        {loading && !stats ? "…" : formatNumber(week)}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/90 p-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#0A44CA]/65">
                        <span>Перегляди (міс.)</span>
                        <Eye className="h-3.5 w-3.5 text-[#0A44CA]" />
                    </div>
                    <div className="mt-1 text-[20px] font-extrabold tracking-tight text-[#0A44CA]">
                        {loading && !stats ? "…" : formatNumber(pageviewsMonth)}
                    </div>
                </div>
            </div>

            <div className="relative mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/90 p-3 sm:col-span-6">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0A44CA]">
                            <TrendingUp className="h-3.5 w-3.5 text-[#2563EB]" />
                            Динаміка активності
                        </span>
                        <span className="text-[10.5px] text-[#0A44CA]/50">
                            {stats?.daily ? "Реальні дані" : "Орієнтир"}
                        </span>
                    </div>

                    <div className="flex h-20 items-end gap-2 pt-2">
                        {series.map((item) => {
                            const pct = Math.max(12, Math.round((item.value / maxSeriesVal) * 100));
                            return (
                                <div
                                    key={item.label}
                                    className="group flex flex-1 flex-col items-center gap-1"
                                    title={`${item.label}: ${formatNumber(item.value)}`}
                                >
                                    <div className="flex h-14 w-full items-end justify-center rounded-lg bg-[#0A44CA]/[0.04] p-0.5">
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${pct}%` }}
                                            transition={{ duration: 0.45, ease: "easeOut" }}
                                            className="w-full rounded-md bg-gradient-to-t from-[#0A44CA] to-[#38BDF8] opacity-85 transition group-hover:opacity-100"
                                        />
                                    </div>
                                    <span className="text-[10px] font-medium text-[#0A44CA]/60">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/90 p-3 sm:col-span-6">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0A44CA]">
                            <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
                            Популярні сторінки
                        </span>
                        <span className="text-[10.5px] text-[#0A44CA]/50">ТОП</span>
                    </div>

                    {topPages.length > 0 ? (
                        <div className="space-y-2">
                            {topPages.map((p) => {
                                const widthPct =
                                    p.views !== null
                                        ? Math.max(14, Math.round((p.views / maxPageViews) * 100))
                                        : 55;
                                return (
                                    <div key={p.key} className="space-y-1">
                                        <div className="flex items-center justify-between gap-2 text-[11px]">
                                            <span className="truncate font-medium text-[#0A44CA]">
                                                {p.label}
                                            </span>
                                            {p.views !== null ? (
                                                <span className="shrink-0 font-semibold text-[#2563EB]">
                                                    {formatNumber(p.views)}
                                                </span>
                                            ) : null}
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0A44CA]/10">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-[#0A44CA] to-[#2563EB]"
                                                style={{ width: `${widthPct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex h-20 flex-col items-center justify-center text-center text-[11px] text-[#0A44CA]/55">
                            <p>Список популярних сторінок з’явиться після надходження подій перегляду.</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
