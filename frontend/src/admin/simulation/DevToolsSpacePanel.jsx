import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
    Activity,
    ArrowUpRight,
    ChevronDown,
    Maximize2,
    Minimize2,
    ClipboardList,
    Copy,
    Database,
    Download,
    Layers,
    Radio,
    RefreshCw,
    Server,
    Shield,
    Terminal,
    Trash2,
    Wifi,
    X,
    Zap,
} from "lucide-react";

const LOG_SOURCES = [
    { id: "page", label: "Логи сторінки", hint: "Дії в симуляції та DevTools", icon: Terminal },
    { id: "server", label: "Логи сервера", hint: "Процес бекенду (memory buffer)", icon: Server },
    { id: "database", label: "Логи бази", hint: "Події MongoDB: security, заявки, login", icon: Database },
];

function fmtTime(iso) {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleString("uk-UA", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
    } catch {
        return String(iso).slice(0, 19);
    }
}

function levelBadgeClass(level) {
    const l = String(level || "").toUpperCase();
    if (l.includes("ERR") || l === "HIGH") return "bg-rose-500/12 text-rose-700 border-rose-500/25";
    if (l.includes("WARN")) return "bg-amber-500/12 text-amber-800 border-amber-500/25";
    return "bg-[#2563EB]/10 text-[#0A44CA] border-[#2563EB]/20";
}

export default function DevToolsSpacePanel({
    apiMs = null,
    pinging = false,
    busyAction = "",
    pagesCount = 0,
    postsCount = 0,
    leadsCount = 0,
    newLeadsCount = 0,
    securityOpen = null,
    securityHighOpen = null,
    cssLen = 0,
    jsLen = 0,
    phones = [],
    logSource = "page",
    onChangeLogSource,
    pageLogs = [],
    remoteLogs = [],
    logsLoading = false,
    onPingApi,
    onDownloadBackup,
    onExportLogs,
    onCopyCustomCode,
    onClearLocalCaches,
    onRefreshAll,
    onRefreshLogs,
    expanded = false,
    onToggleExpand,
    onOpenFullDevTools,
    onClose,
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [localExpanded, setLocalExpanded] = useState(false);
    const isExpanded = typeof onToggleExpand === "function" ? Boolean(expanded) : localExpanded;
    const handleToggleExpand = () => {
        if (typeof onToggleExpand === "function") {
            onToggleExpand();
        } else {
            setLocalExpanded((v) => !v);
        }
    };

    const activeSource = useMemo(
        () => LOG_SOURCES.find((s) => s.id === logSource) || LOG_SOURCES[0],
        [logSource]
    );

    const displayLogs = useMemo(() => {
        if (logSource === "page") {
            return (pageLogs || []).map((r) => ({
                t: r.t,
                level: r.level === "ok" ? "INFO" : r.level === "err" ? "ERROR" : "INFO",
                logger: r.logger || "simulation",
                msg: r.msg,
            }));
        }
        return Array.isArray(remoteLogs) ? remoteLogs : [];
    }, [logSource, pageLogs, remoteLogs]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className={
                "fixed z-30 overflow-hidden rounded-[28px] border border-[#0A44CA]/15 bg-white/94 p-4 text-[#0A44CA] shadow-[0_24px_75px_-15px_rgba(10,68,202,0.24)] backdrop-blur-2xl transition-all duration-300 sm:p-5 " +
                (isExpanded
                    ? "inset-x-4 top-28 bottom-16 mx-auto w-[min(1060px,calc(100vw-32px))] overflow-y-auto"
                    : "bottom-20 left-1/2 w-[min(860px,calc(100vw-24px))] -translate-x-1/2")
            }
        >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#2563EB]/12 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-sky-400/15 blur-2xl" />

            {/* Header */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#0A44CA]/10 pb-3.5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A44CA] to-[#2563EB] text-white shadow-md shadow-[#0A44CA]/25">
                        <Zap className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold tracking-tight text-[#0A44CA]">
                                DevTools • Operator Desk
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                {apiMs != null ? `${apiMs} ms` : pinging ? "Ping…" : "Online"}
                            </span>
                        </div>
                        <p className="text-[11.5px] text-[#0A44CA]/60">
                            Діагностика API, бекап налаштувань та логи сторінки / сервера / бази
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onRefreshAll?.()}
                        disabled={busyAction === "refresh"}
                        className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 text-[11px] font-semibold text-[#0A44CA] transition hover:bg-[#0A44CA]/5 disabled:opacity-50"
                        title="Оновити дані, ping і логи"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${busyAction === "refresh" ? "animate-spin" : ""}`} />
                        <span className="hidden sm:inline">Оновити</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleToggleExpand}
                        className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 text-[11px] font-semibold text-[#0A44CA] transition hover:bg-[#EFF6FF]"
                        title={isExpanded ? "Згорнути панель" : "Розгорнути повну версію"}
                    >
                        {isExpanded ? <Minimize2 className="h-3.5 w-3.5 text-[#2563EB]" /> : <Maximize2 className="h-3.5 w-3.5 text-[#2563EB]" />}
                        <span className="hidden sm:inline">{isExpanded ? "Згорнути" : "Розгорнути"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onOpenFullDevTools?.()}
                        className="inline-flex h-8 items-center gap-1 rounded-xl bg-[#0A44CA] px-3 text-[11.5px] font-semibold text-white shadow-sm transition hover:bg-[#0A44CA]/90"
                    >
                        Повна панель
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {onClose ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#0A44CA]/12 bg-white text-[#0A44CA]/75 transition hover:bg-red-50 hover:text-red-600"
                            title="Закрити DevTools"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>
            </div>

            {/* 4 Telemetry Metrics */}
            <div className="relative mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#0A44CA]/60">
                        <span>API LATENCY</span>
                        <Wifi className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <div className="mt-1 text-[17px] font-extrabold tabular-nums text-[#0A44CA]">
                        {apiMs != null ? `${apiMs} ms` : pinging ? "…" : "—"}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#0A44CA]/60">
                        <span>СТОРІНКИ / БЛОГ</span>
                        <Layers className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <div className="mt-1 text-[17px] font-extrabold tabular-nums text-[#0A44CA]">
                        {pagesCount} / {postsCount}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#0A44CA]/60">
                        <span>SECURITY OPEN</span>
                        <Shield className="h-3.5 w-3.5 text-[#0A44CA]" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-[17px] font-extrabold tabular-nums text-[#0A44CA]">
                            {securityOpen ?? "—"}
                        </span>
                        <span className="text-[10.5px] font-medium text-[#0A44CA]/55">
                            high: {securityHighOpen ?? "—"}
                        </span>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#0A44CA]/60">
                        <span>ЗАЯВКИ</span>
                        <ClipboardList className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-[17px] font-extrabold tabular-nums text-[#0A44CA]">
                            {leadsCount}
                        </span>
                        <span className="text-[10.5px] font-medium text-[#2563EB]">
                            new: {newLeadsCount}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Grid: Quick Actions + Log Inspector */}
            <div className="relative mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* Actions */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-3 sm:col-span-5">
                    <div>
                        <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                            <Zap className="h-3.5 w-3.5 text-[#2563EB]" />
                            <span>Швидкі дії</span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                            <button
                                type="button"
                                onClick={() => onPingApi?.()}
                                disabled={pinging}
                                className="flex items-center gap-1.5 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#0A44CA] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                            >
                                <Radio className={`h-3.5 w-3.5 shrink-0 text-[#2563EB] ${pinging ? "animate-spin" : ""}`} />
                                <span>Ping API</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onDownloadBackup?.()}
                                disabled={busyAction === "backup"}
                                className="flex items-center gap-1.5 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#0A44CA] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                            >
                                <Download className="h-3.5 w-3.5 shrink-0 text-[#0A44CA]" />
                                <span>Бекап JSON</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onExportLogs?.()}
                                className="flex items-center gap-1.5 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#0A44CA] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                            >
                                <Download className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                                <span>Експорт логів</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onClearLocalCaches?.()}
                                disabled={busyAction === "cache"}
                                className="flex items-center gap-1.5 rounded-xl border border-red-200/80 bg-red-50/60 px-2.5 py-2 text-left text-[11.5px] font-semibold text-red-700 transition hover:bg-red-100/70"
                            >
                                <Trash2 className="h-3.5 w-3.5 shrink-0 text-red-600" />
                                <span>Очистити кеш</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onCopyCustomCode?.("css")}
                                className="flex items-center justify-between gap-1 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 py-1.5 text-left text-[11px] font-semibold text-[#0A44CA] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                            >
                                <span className="inline-flex items-center gap-1">
                                    <Copy className="h-3 w-3 text-[#2563EB]" />
                                    CSS
                                </span>
                                <span className="text-[10px] text-[#0A44CA]/55">{cssLen}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onCopyCustomCode?.("js")}
                                className="flex items-center justify-between gap-1 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 py-1.5 text-left text-[11px] font-semibold text-[#0A44CA] transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                            >
                                <span className="inline-flex items-center gap-1">
                                    <Copy className="h-3 w-3 text-[#2563EB]" />
                                    JS
                                </span>
                                <span className="text-[10px] text-[#0A44CA]/55">{jsLen}</span>
                            </button>
                        </div>
                    </div>

                    <div className="mt-2.5 space-y-1 border-t border-[#0A44CA]/10 pt-2 text-[11px] text-[#0A44CA]/70">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[#0A44CA]/50">phones</span>
                            <span className="truncate font-medium text-[#0A44CA]">
                                {phones?.length ? phones.join(" · ") : "—"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[#0A44CA]/50">CSS / JS</span>
                            <span className="font-mono font-semibold text-[#0A44CA]">
                                {cssLen} / {jsLen}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Log Source Dropdown + Stream */}
                <div className="flex flex-col rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF]/95 p-3 sm:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A44CA]/10 pb-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0A44CA]/70">
                            <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
                            <span>Логи</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => onRefreshLogs?.()}
                                className="rounded-lg px-2 py-1 text-[11px] font-semibold text-[#2563EB] transition hover:bg-[#EFF6FF]"
                            >
                                {logsLoading ? "…" : "Оновити"}
                            </button>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen((v) => !v)}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0A44CA]/15 bg-white px-3 py-1 text-[11.5px] font-semibold text-[#0A44CA] shadow-2xs transition hover:border-[#2563EB]/40"
                                >
                                    <activeSource.icon className="h-3.5 w-3.5 text-[#2563EB]" />
                                    <span>{activeSource.label}</span>
                                    <ChevronDown className={`h-3.5 w-3.5 text-[#0A44CA]/55 transition ${menuOpen ? "rotate-180" : ""}`} />
                                </button>

                                {menuOpen ? (
                                    <div className="absolute right-0 z-20 mt-1.5 w-64 overflow-hidden rounded-2xl border border-[#0A44CA]/15 bg-white py-1 shadow-xl">
                                        {LOG_SOURCES.map((s) => {
                                            const Icon = s.icon;
                                            const active = s.id === logSource;
                                            return (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setMenuOpen(false);
                                                        onChangeLogSource?.(s.id);
                                                    }}
                                                    className={`flex w-full items-start gap-2.5 px-3 py-2 text-left transition ${
                                                        active ? "bg-[#EFF6FF]" : "hover:bg-[#F8FAFF]"
                                                    }`}
                                                >
                                                    <Icon className={`mt-0.5 h-3.5 w-3.5 ${active ? "text-[#2563EB]" : "text-[#0A44CA]/45"}`} />
                                                    <span>
                                                        <span className="block text-[12px] font-bold text-[#0A44CA]">
                                                            {s.label}
                                                        </span>
                                                        <span className="block text-[10.5px] text-[#0A44CA]/55">
                                                            {s.hint}
                                                        </span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    <div className={`mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1 ${isExpanded ? "max-h-[420px] min-h-[260px]" : "max-h-[195px] min-h-[165px]"}`}>
                        {logsLoading && logSource !== "page" && displayLogs.length === 0 ? (
                            <p className="py-10 text-center text-[11.5px] text-[#0A44CA]/55">Завантаження логів…</p>
                        ) : displayLogs.length === 0 ? (
                            <p className="py-10 text-center text-[11.5px] text-[#0A44CA]/55">
                                {logSource === "server"
                                    ? "Поки порожньо — з’являться після активності бекенду"
                                    : logSource === "database"
                                      ? "Подій у базі не знайдено"
                                      : "Немає записів"}
                            </p>
                        ) : (
                            displayLogs.map((row, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-xl border border-[#0A44CA]/10 bg-white px-2.5 py-1.5 shadow-2xs"
                                >
                                    <div className="flex items-center gap-1.5">
                                        <span className={`rounded-full border px-1.5 py-0.2 text-[9.5px] font-bold uppercase ${levelBadgeClass(row.level)}`}>
                                            {row.level || "INFO"}
                                        </span>
                                        <span className="text-[10.5px] font-medium text-[#0A44CA]/55">
                                            {row.logger || logSource}
                                        </span>
                                        <span className="ml-auto text-[10px] tabular-nums text-[#0A44CA]/50">
                                            {fmtTime(row.t)}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#0A44CA]/85">{row.msg}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {isExpanded ? (
                <div className="relative mt-3 grid grid-cols-1 gap-2.5 border-t border-[#0A44CA]/10 pt-3 text-[11.5px] sm:grid-cols-3">
                    <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF] p-3">
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                            Безпека та події
                        </div>
                        <p className="mt-1 font-semibold text-[#0A44CA]">
                            Відкриті події: {securityOpen ?? 0} · Високий пріоритет: {securityHighOpen ?? 0}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#0A44CA]/60">
                            Джерело логів: {activeSource.label} ({displayLogs.length} записів)
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF] p-3">
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                            Кастомний код
                        </div>
                        <p className="mt-1 font-mono font-semibold text-[#0A44CA]">
                            CSS: {cssLen} chars · JS: {jsLen} chars
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#0A44CA]/60">
                            Швидке копіювання доступне у «Швидких діях»
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#0A44CA]/10 bg-[#FAFBFF] p-3">
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                            Контакти та стан
                        </div>
                        <p className="mt-1 truncate font-semibold text-[#0A44CA]">
                            {phones?.length ? phones.join(" · ") : "Телефони не вказано"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#0A44CA]/60">
                            Заявки: {leadsCount} (нових: {newLeadsCount})
                        </p>
                    </div>
                </div>
            ) : null}
        </motion.div>
    );
}
