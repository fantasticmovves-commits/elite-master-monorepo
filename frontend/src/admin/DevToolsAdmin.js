import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    Activity,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Copy,
    Database,
    Download,
    Layers,
    Radio,
    RefreshCw,
    Server,
    Shield,
    Sparkles,
    Terminal,
    Trash2,
    Wifi,
    Zap,
} from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";

const LOG_SOURCES = [
    { id: "page", label: "Логи цієї сторінки", hint: "Дії в DevTools у цій вкладці", icon: Terminal },
    { id: "server", label: "Логи сервера", hint: "Процес бекенду (memory buffer)", icon: Server },
    { id: "database", label: "Логи бази", hint: "Події MongoDB: security, заявки, login", icon: Database },
];

function useNow(tickMs = 1000) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), tickMs);
        return () => clearInterval(id);
    }, [tickMs]);
    return now;
}

function Tile({ children, className = "", delay = 0 }) {
    return (
        <div
            className={`em-dt-tile group relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(15,23,42,0.1)] ${className}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-transparent to-sky-50/80 opacity-80" />
            <div className="relative">{children}</div>
        </div>
    );
}

function Metric({ label, value, hint, icon: Icon, accent = "#0ea5e9", delay = 0 }) {
    return (
        <Tile className="p-4" delay={delay}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{label}</p>
                    <p className="mt-2 font-semibold tracking-tight text-slate-900 text-[1.55rem] tabular-nums">{value}</p>
                    {hint ? <p className="mt-1 text-[12px] text-slate-500">{hint}</p> : null}
                </div>
                <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                    style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)`, boxShadow: `0 12px 28px ${accent}33` }}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </Tile>
    );
}

function ActionButton({ icon: Icon, title, desc, onClick, tone = "sky", busy }) {
    const tones = {
        sky: "from-sky-50 to-blue-50 border-sky-100 hover:border-sky-300 text-sky-800",
        violet: "from-violet-50 to-fuchsia-50 border-violet-100 hover:border-violet-300 text-violet-800",
        emerald: "from-emerald-50 to-teal-50 border-emerald-100 hover:border-emerald-300 text-emerald-800",
        amber: "from-amber-50 to-orange-50 border-amber-100 hover:border-amber-300 text-amber-900",
        rose: "from-rose-50 to-red-50 border-rose-100 hover:border-rose-300 text-rose-800",
    };
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={busy}
            className={`flex w-full items-start gap-3 rounded-2xl border bg-gradient-to-br p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 ${tones[tone]}`}
        >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                <Icon className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} />
            </span>
            <span>
                <span className="block text-[14px] font-semibold">{title}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed opacity-70">{desc}</span>
            </span>
        </button>
    );
}

export default function DevToolsAdmin() {
    const qc = useQueryClient();
    const now = useNow(1000);
    const [pageLogs, setPageLogs] = useState(() => [
        { t: new Date().toISOString(), level: "ok", msg: "DevTools session started" },
    ]);
    const [apiMs, setApiMs] = useState(null);
    const [pinging, setPinging] = useState(false);
    const [busy, setBusy] = useState("");
    const [source, setSource] = useState("page");
    const [menuOpen, setMenuOpen] = useState(false);

    const logPage = useCallback((msg, level = "info") => {
        setPageLogs((prev) => [{ t: new Date().toISOString(), msg, level }, ...prev].slice(0, 120));
    }, []);

    const { data: settings } = useQuery({
        queryKey: ["admin-settings"],
        queryFn: async () => (await api.get("/admin/settings")).data,
        staleTime: 30_000,
    });
    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
        staleTime: 60_000,
    });
    const { data: posts = [] } = useQuery({
        queryKey: ["admin-posts"],
        queryFn: async () => (await api.get("/admin/posts")).data,
        staleTime: 60_000,
    });
    const { data: leads = [] } = useQuery({
        queryKey: ["admin-leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
        staleTime: 20_000,
        retry: false,
    });
    const { data: secStatus } = useQuery({
        queryKey: ["security-status"],
        queryFn: async () => (await api.get("/admin/security/status")).data,
        staleTime: 15_000,
        retry: false,
    });

    const {
        data: remoteLogs,
        isFetching: logsLoading,
        refetch: refetchLogs,
    } = useQuery({
        queryKey: ["devtools-logs", source],
        queryFn: async () => {
            if (source === "page") return { source: "page", items: [] };
            const { data } = await api.get(`/admin/devtools/logs`, { params: { source, limit: 200 } });
            return data;
        },
        enabled: source !== "page",
        staleTime: 8_000,
        refetchInterval: source === "page" ? false : 12_000,
        retry: false,
    });

    const pingApi = useCallback(async () => {
        setPinging(true);
        const t0 = performance.now();
        try {
            await api.get("/admin/settings");
            const ms = Math.round(performance.now() - t0);
            setApiMs(ms);
            logPage(`API ping OK · ${ms} ms`, "ok");
        } catch (e) {
            setApiMs(null);
            logPage(`API ping FAIL · ${apiErrorText(e)}`, "err");
            toast.error("API не відповідає");
        } finally {
            setPinging(false);
        }
    }, [logPage]);

    useEffect(() => {
        pingApi();
    }, [pingApi]);

    const activeSource = LOG_SOURCES.find((s) => s.id === source) || LOG_SOURCES[0];

    const displayLogs = useMemo(() => {
        if (source === "page") {
            return pageLogs.map((r) => ({
                t: r.t,
                level: r.level === "ok" ? "INFO" : r.level === "err" ? "ERROR" : "INFO",
                logger: "page",
                msg: r.msg,
            }));
        }
        return Array.isArray(remoteLogs?.items) ? remoteLogs.items : [];
    }, [source, pageLogs, remoteLogs]);

    const cssLen = (settings?.custom_code?.css || "").length;
    const jsLen = (settings?.custom_code?.js || "").length;
    const phones = (settings?.phones || []).filter(Boolean);

    const downloadBackup = () => {
        setBusy("backup");
        try {
            const payload = {
                exported_at: new Date().toISOString(),
                type: "elite-master-settings-backup",
                settings: {
                    brand: settings?.brand,
                    phones: settings?.phones,
                    email: settings?.email,
                    support_email: settings?.support_email,
                    notify_email: settings?.notify_email,
                    address: settings?.address,
                    hours: settings?.hours,
                    custom_code: settings?.custom_code,
                    custom_menus: settings?.custom_menus,
                    admin_bg: settings?.admin_bg,
                    admin_sidebar_bg: settings?.admin_sidebar_bg,
                },
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `elite-master-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
            a.click();
            URL.revokeObjectURL(url);
            logPage("Settings backup downloaded", "ok");
            toast.success("Бекап завантажено");
        } catch (e) {
            logPage(`Backup failed: ${e}`, "err");
            toast.error("Помилка бекапу");
        } finally {
            setBusy("");
        }
    };

    const exportLogs = () => {
        const blob = new Blob([JSON.stringify({ source, exported_at: new Date().toISOString(), items: displayLogs }, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `logs-${source}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
        a.click();
        URL.revokeObjectURL(url);
        logPage(`Exported ${source} logs (${displayLogs.length})`, "ok");
        toast.success("Логи експортовано");
    };

    const copyCustomCode = async (kind) => {
        const text = kind === "css" ? settings?.custom_code?.css || "" : settings?.custom_code?.js || "";
        if (!text.trim()) {
            toast.message(kind.toUpperCase() + " порожній");
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            logPage(`Copied custom ${kind.toUpperCase()}`, "ok");
            toast.success(`${kind.toUpperCase()} скопійовано`);
        } catch {
            toast.error("Немає доступу до буфера");
        }
    };

    const clearLocalCaches = () => {
        setBusy("cache");
        try {
            let n = 0;
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (!k || /auth|token|session|em_sid/i.test(k)) continue;
                localStorage.removeItem(k);
                n += 1;
            }
            qc.clear();
            logPage(`Cleared ${n} localStorage keys`, "ok");
            toast.success(`Очищено ${n} ключів`);
        } finally {
            setBusy("");
        }
    };

    const refreshAll = async () => {
        setBusy("refresh");
        try {
            await qc.invalidateQueries();
            await pingApi();
            if (source !== "page") await refetchLogs();
            logPage("Refreshed queries + logs", "ok");
            toast.success("Оновлено");
        } finally {
            setBusy("");
        }
    };

    const levelClass = (level) => {
        const l = String(level || "").toUpperCase();
        if (l.includes("ERR") || l === "HIGH") return "bg-rose-50 text-rose-700 border-rose-100";
        if (l.includes("WARN")) return "bg-amber-50 text-amber-800 border-amber-100";
        if (l.includes("OK") || l === "INFO") return "bg-sky-50 text-sky-800 border-sky-100";
        return "bg-slate-50 text-slate-600 border-slate-100";
    };

    const fmtTime = (iso) => {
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
    };

    return (
        <div className="relative space-y-6" data-testid="admin-devtools-page">
            <style>{`
                @keyframes emDtIn {
                    from { opacity: 0; transform: translateY(12px) scale(.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .em-dt-tile { animation: emDtIn .55s cubic-bezier(.22,1,.36,1) both; }
                @keyframes emDtSoft {
                    0%,100% { transform: translate(0,0); }
                    50% { transform: translate(12px,-8px); }
                }
                .em-dt-blob { animation: emDtSoft 10s ease-in-out infinite; }
            `}</style>

            <div className="pointer-events-none absolute -left-16 -top-10 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl em-dt-blob" />
            <div className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl em-dt-blob" style={{ animationDelay: "2s" }} />

            <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-600 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Operator desk
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-900 md:text-[2.75rem]">
                        DevTools
                    </h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">
                        Світла панель діагностики: бекап, ping і логи сторінки / сервера / бази.
                    </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[12px] text-slate-600 shadow-sm">
                    <div className="flex items-center gap-2 font-semibold text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" />
                        Online
                    </div>
                    <div className="mt-1 font-mono text-slate-400">{now.toLocaleString("uk-UA")}</div>
                </div>
            </div>

            <div className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Metric label="API latency" value={apiMs != null ? `${apiMs} ms` : "—"} hint={pinging ? "перевірка…" : "ping"} icon={Wifi} accent="#0ea5e9" delay={0} />
                <Metric label="Сторінки / блог" value={`${pages.length} / ${posts.length}`} hint="контент CMS" icon={Layers} accent="#8b5cf6" delay={60} />
                <Metric label="Security open" value={secStatus?.open_events ?? "—"} hint={`high · ${secStatus?.high_open ?? "—"}`} icon={Shield} accent="#f43f5e" delay={120} />
                <Metric label="Заявки" value={leads.length} hint={`new · ${leads.filter((l) => l.status === "new").length}`} icon={ClipboardList} accent="#10b981" delay={180} />
            </div>

            <div className="relative grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
                <Tile className="p-5" delay={100}>
                    <div className="mb-4 flex items-center gap-2">
                        <Zap className="h-4 w-4 text-sky-500" />
                        <h2 className="text-[12px] font-bold uppercase tracking-[0.18em] text-slate-400">Швидкі дії</h2>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                        <ActionButton icon={Download} title="Бекап налаштувань" desc="JSON з CSS/JS і телефонами" onClick={downloadBackup} tone="sky" busy={busy === "backup"} />
                        <ActionButton icon={Download} title="Експорт логів" desc="Поточне джерело в JSON" onClick={exportLogs} tone="violet" />
                        <ActionButton icon={RefreshCw} title="Оновити" desc="Кеш + ping + логи" onClick={refreshAll} tone="violet" busy={busy === "refresh"} />
                        <ActionButton icon={Copy} title="Custom CSS" desc={cssLen ? `${cssLen} символів` : "порожньо"} onClick={() => copyCustomCode("css")} tone="emerald" />
                        <ActionButton icon={Copy} title="Custom JS" desc={jsLen ? `${jsLen} символів` : "порожньо"} onClick={() => copyCustomCode("js")} tone="emerald" />
                        <ActionButton icon={Radio} title="Ping API" desc="Затримка бекенду" onClick={pingApi} tone="amber" busy={pinging} />
                        <ActionButton icon={Trash2} title="Очистити localStorage" desc="Без токена входу" onClick={clearLocalCaches} tone="rose" busy={busy === "cache"} />
                    </div>
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[12.5px] text-slate-600">
                        <div className="flex justify-between gap-3">
                            <span className="text-slate-400">phones</span>
                            <span className="max-w-[65%] truncate text-right font-medium">{phones.length ? phones.join(" · ") : "—"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">CSS / JS</span>
                            <span className="font-medium">{cssLen} / {jsLen}</span>
                        </div>
                    </div>
                </Tile>

                <Tile className="overflow-hidden" delay={140}>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-3">
                        <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-slate-400">
                            <Activity className="h-3.5 w-3.5 text-sky-500" />
                            Логи
                        </div>

                        {/* dropdown */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setMenuOpen((v) => !v)}
                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-slate-700 shadow-sm transition hover:border-sky-300"
                                data-testid="devtools-log-source"
                            >
                                <activeSource.icon className="h-3.5 w-3.5 text-sky-500" />
                                {activeSource.label}
                                <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition ${menuOpen ? "rotate-180" : ""}`} />
                            </button>
                            {menuOpen ? (
                                <div className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1 shadow-xl">
                                    {LOG_SOURCES.map((s) => {
                                        const Icon = s.icon;
                                        const active = s.id === source;
                                        return (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => {
                                                    setSource(s.id);
                                                    setMenuOpen(false);
                                                    logPage(`Switched logs → ${s.label}`, "ok");
                                                }}
                                                className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition ${
                                                    active ? "bg-sky-50" : "hover:bg-slate-50"
                                                }`}
                                            >
                                                <Icon className={`mt-0.5 h-4 w-4 ${active ? "text-sky-600" : "text-slate-400"}`} />
                                                <span>
                                                    <span className={`block text-[13px] font-semibold ${active ? "text-sky-800" : "text-slate-800"}`}>
                                                        {s.label}
                                                    </span>
                                                    <span className="block text-[11.5px] text-slate-400">{s.hint}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-50 px-4 py-2 text-[12px] text-slate-400">
                        <span>{activeSource.hint}</span>
                        <button
                            type="button"
                            onClick={() => (source === "page" ? logPage("Manual page log checkpoint", "ok") : refetchLogs())}
                            className="font-semibold text-sky-600 hover:text-sky-700"
                        >
                            {logsLoading ? "…" : "Оновити"}
                        </button>
                    </div>

                    <div className="max-h-[min(52vh,440px)] min-h-[280px] space-y-2 overflow-y-auto bg-[#fbfcfe] p-3">
                        {logsLoading && source !== "page" && displayLogs.length === 0 ? (
                            <p className="p-6 text-center text-[13px] text-slate-400">Завантаження логів…</p>
                        ) : displayLogs.length === 0 ? (
                            <p className="p-6 text-center text-[13px] text-slate-400">
                                {source === "server"
                                    ? "Поки порожньо — з’являться після активності бекенду"
                                    : source === "database"
                                      ? "Подій у базі не знайдено"
                                      : "Немає записів"}
                            </p>
                        ) : (
                            displayLogs.map((row, i) => (
                                <div
                                    key={i}
                                    className="rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm transition hover:border-sky-100"
                                >
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${levelClass(row.level)}`}>
                                            {row.level || "INFO"}
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-400">{row.logger || source}</span>
                                        <span className="ml-auto text-[11px] tabular-nums text-slate-400">{fmtTime(row.t)}</span>
                                    </div>
                                    <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">{row.msg}</p>
                                </div>
                            ))
                        )}
                    </div>
                </Tile>
            </div>

            <Tile className="p-5" delay={180}>
                <div className="flex flex-wrap items-start gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-violet-500 text-white shadow-lg shadow-sky-200">
                        <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-semibold text-slate-900">Джерела логів</h3>
                        <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-slate-500">
                            <strong className="text-slate-700">Ця сторінка</strong> — лише дії в DevTools.{" "}
                            <strong className="text-slate-700">Сервер</strong> — буфер логів процесу FastAPI.{" "}
                            <strong className="text-slate-700">База</strong> — security events, заявки, спроби входу.
                        </p>
                    </div>
                </div>
            </Tile>
        </div>
    );
}
