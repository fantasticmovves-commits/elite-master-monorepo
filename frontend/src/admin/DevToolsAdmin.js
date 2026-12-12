import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    Activity,
    CheckCircle2,
    Copy,
    Database,
    Download,
    Gauge,
    HardDrive,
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

function useNow(tickMs = 1000) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), tickMs);
        return () => clearInterval(id);
    }, [tickMs]);
    return now;
}

function GlassCard({ children, className = "", glow }) {
    return (
        <div
            className={`relative overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl ${className}`}
            style={glow ? { boxShadow: `0 0 0 1px ${glow}22, 0 20px 50px ${glow}33` } : undefined}
        >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-cyan-400/[0.04]" />
            <div className="relative">{children}</div>
        </div>
    );
}

function Metric({ label, value, hint, icon: Icon, accent = "#22d3ee" }) {
    return (
        <GlassCard className="p-4" glow={accent}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">{label}</p>
                    <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-white">{value}</p>
                    {hint ? <p className="mt-1 text-[12px] text-white/45">{hint}</p> : null}
                </div>
                <div
                    className="flex h-10 w-10 items-center justify-center rounded-2xl"
                    style={{ background: `${accent}22`, color: accent, boxShadow: `0 0 24px ${accent}44` }}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </GlassCard>
    );
}

function ActionButton({ icon: Icon, title, desc, onClick, tone = "cyan", busy }) {
    const tones = {
        cyan: "from-cyan-500/20 to-blue-600/10 hover:from-cyan-400/30 border-cyan-400/20 text-cyan-200",
        violet: "from-violet-500/20 to-fuchsia-600/10 hover:from-violet-400/30 border-violet-400/20 text-violet-200",
        emerald: "from-emerald-500/20 to-teal-600/10 hover:from-emerald-400/30 border-emerald-400/20 text-emerald-200",
        amber: "from-amber-500/20 to-orange-600/10 hover:from-amber-400/30 border-amber-400/20 text-amber-200",
        rose: "from-rose-500/20 to-red-600/10 hover:from-rose-400/30 border-rose-400/20 text-rose-200",
    };
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={busy}
            className={`group flex w-full items-start gap-3 rounded-2xl border bg-gradient-to-br p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 ${tones[tone]}`}
        >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20">
                <Icon className={`h-4 w-4 ${busy ? "animate-spin" : "transition-transform group-hover:scale-110"}`} />
            </span>
            <span>
                <span className="block text-[14px] font-semibold text-white">{title}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-white/50">{desc}</span>
            </span>
        </button>
    );
}

export default function DevToolsAdmin() {
    const qc = useQueryClient();
    const now = useNow(1000);
    const [logs, setLogs] = useState(() => [
        { t: new Date().toISOString(), msg: "DevTools session started", level: "ok" },
    ]);
    const [apiMs, setApiMs] = useState(null);
    const [pinging, setPinging] = useState(false);
    const [busy, setBusy] = useState("");

    const log = useCallback((msg, level = "info") => {
        setLogs((prev) => [{ t: new Date().toISOString(), msg, level }, ...prev].slice(0, 40));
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
    const { data: media = [] } = useQuery({
        queryKey: ["admin-media"],
        queryFn: async () => (await api.get("/admin/media")).data,
        staleTime: 60_000,
        retry: false,
    });
    const { data: analytics } = useQuery({
        queryKey: ["analytics-overview"],
        queryFn: async () => (await api.get("/admin/analytics/overview")).data,
        staleTime: 60_000,
        retry: false,
    });

    const pingApi = useCallback(async () => {
        setPinging(true);
        const t0 = performance.now();
        try {
            await api.get("/admin/settings");
            const ms = Math.round(performance.now() - t0);
            setApiMs(ms);
            log(`API ping OK · ${ms} ms`, "ok");
        } catch (e) {
            setApiMs(null);
            log(`API ping FAIL · ${apiErrorText(e)}`, "err");
            toast.error("API не відповідає");
        } finally {
            setPinging(false);
        }
    }, [log]);

    useEffect(() => {
        pingApi();
    }, [pingApi]);

    const inventory = useMemo(
        () => ({
            pages: pages.length,
            posts: posts.length,
            media: Array.isArray(media) ? media.length : 0,
            online: analytics?.online ?? "—",
            pageviews: analytics?.pageviews_month ?? "—",
        }),
        [pages, posts, media, analytics]
    );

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
                    tagline: settings?.tagline,
                    phones: settings?.phones,
                    email: settings?.email,
                    support_email: settings?.support_email,
                    notify_email: settings?.notify_email,
                    address: settings?.address,
                    hours: settings?.hours,
                    viber: settings?.viber,
                    telegram: settings?.telegram,
                    theme_mode: settings?.theme_mode,
                    admin_bg: settings?.admin_bg,
                    admin_sidebar_bg: settings?.admin_sidebar_bg,
                    admin_nav_style: settings?.admin_nav_style,
                    custom_code: settings?.custom_code,
                    custom_menus: settings?.custom_menus,
                },
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `elite-master-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
            a.click();
            URL.revokeObjectURL(url);
            log("Settings backup downloaded", "ok");
            toast.success("Бекап завантажено");
        } catch (e) {
            log(`Backup failed: ${e}`, "err");
            toast.error("Не вдалося створити бекап");
        } finally {
            setBusy("");
        }
    };

    const copyCustomCode = async (kind) => {
        const text = kind === "css" ? settings?.custom_code?.css || "" : settings?.custom_code?.js || "";
        if (!text.trim()) {
            toast.message(kind.toUpperCase() + " порожній");
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            log(`Copied custom ${kind.toUpperCase()} (${text.length} chars)`, "ok");
            toast.success(`${kind.toUpperCase()} скопійовано`);
        } catch {
            toast.error("Немає доступу до буфера");
        }
    };

    const clearLocalCaches = () => {
        setBusy("cache");
        try {
            const keep = ["token", "lang", "em_sid"];
            const removed = [];
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (!k) continue;
                if (keep.some((x) => k === x || k.includes(x))) continue;
                // keep auth-ish keys
                if (/auth|token|session/i.test(k)) continue;
                localStorage.removeItem(k);
                removed.push(k);
            }
            qc.clear();
            log(`Local cache cleared · ${removed.length} keys`, "ok");
            toast.success(`Очищено ${removed.length} ключів localStorage`);
        } catch (e) {
            log(`Cache clear fail: ${e}`, "err");
        } finally {
            setBusy("");
        }
    };

    const refreshAll = async () => {
        setBusy("refresh");
        try {
            await qc.invalidateQueries();
            await pingApi();
            log("React Query cache invalidated", "ok");
            toast.success("Кеш запитів оновлено");
        } finally {
            setBusy("");
        }
    };

    const levelColor = { ok: "text-emerald-400", err: "text-rose-400", info: "text-cyan-300/90" };

    return (
        <div className="relative min-h-[70vh] overflow-hidden rounded-[28px]" data-testid="admin-devtools-page">
            {/* cinematic backdrop */}
            <div className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] bg-[#070b14]" />
            <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-[90px]" />
            <div className="pointer-events-none absolute right-0 top-10 h-80 w-80 rounded-full bg-violet-600/20 blur-[100px]" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-fuchsia-500/10 blur-[80px]" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.15]"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(34,211,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.08) 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                }}
            />
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="em-devtools-scanline absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent" />
            </div>
            <style>{`
                @keyframes emDevScan {
                    0% { transform: translateY(-100%); }
                    100% { transform: translateY(400%); }
                }
                .em-devtools-scanline { animation: emDevScan 5.5s linear infinite; }
                @keyframes emDevPulse {
                    0%,100% { opacity: .55; }
                    50% { opacity: 1; }
                }
            `}</style>

            <div className="relative space-y-6 p-1 sm:p-2">
                {/* header */}
                <div className="flex flex-wrap items-end justify-between gap-4 px-1 pt-1">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-300">
                            <Terminal className="h-3.5 w-3.5" />
                            Operator console
                        </div>
                        <h1 className="bg-gradient-to-r from-white via-cyan-100 to-violet-200 bg-clip-text font-serif text-4xl font-medium tracking-tight text-transparent md:text-5xl">
                            DevTools
                        </h1>
                        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-white/50">
                            Діагностика, бекап налаштувань і швидкі дії. Без виходу з адмінки.
                        </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-[12px] text-cyan-200/90">
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            SYSTEM LIVE
                        </div>
                        <div className="mt-1 text-white/40">{now.toLocaleString("uk-UA")}</div>
                    </div>
                </div>

                {/* metrics */}
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <Metric
                        label="API latency"
                        value={apiMs != null ? `${apiMs} ms` : "—"}
                        hint={pinging ? "перевірка…" : apiMs != null && apiMs < 300 ? "відмінно" : "натисни Ping"}
                        icon={Wifi}
                        accent="#22d3ee"
                    />
                    <Metric label="Сторінки" value={inventory.pages} hint="матеріали CMS" icon={Layers} accent="#a78bfa" />
                    <Metric label="Блог" value={inventory.posts} hint="статті" icon={Database} accent="#f472b6" />
                    <Metric
                        label="Онлайн"
                        value={inventory.online}
                        hint={`переглядів/міс · ${inventory.pageviews}`}
                        icon={Activity}
                        accent="#34d399"
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                    {/* actions */}
                    <GlassCard className="p-5">
                        <div className="mb-4 flex items-center gap-2">
                            <Zap className="h-4 w-4 text-cyan-300" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/50">Швидкі дії</h2>
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                            <ActionButton
                                icon={Download}
                                title="Завантажити бекап"
                                desc="JSON: телефони, custom CSS/JS, бренд, меню"
                                onClick={downloadBackup}
                                tone="cyan"
                                busy={busy === "backup"}
                            />
                            <ActionButton
                                icon={RefreshCw}
                                title="Оновити дані"
                                desc="Скинути кеш запитів адмінки + ping API"
                                onClick={refreshAll}
                                tone="violet"
                                busy={busy === "refresh"}
                            />
                            <ActionButton
                                icon={Copy}
                                title="Копіювати Custom CSS"
                                desc={cssLen ? `${cssLen} символів` : "порожньо в налаштуваннях"}
                                onClick={() => copyCustomCode("css")}
                                tone="emerald"
                            />
                            <ActionButton
                                icon={Copy}
                                title="Копіювати Custom JS"
                                desc={jsLen ? `${jsLen} символів` : "порожньо в налаштуваннях"}
                                onClick={() => copyCustomCode("js")}
                                tone="emerald"
                            />
                            <ActionButton
                                icon={Radio}
                                title="Ping API"
                                desc="Заміряти затримку бекенду"
                                onClick={pingApi}
                                tone="amber"
                                busy={pinging}
                            />
                            <ActionButton
                                icon={Trash2}
                                title="Очистити localStorage"
                                desc="Без токена входу · скинути UI-кеш браузера"
                                onClick={clearLocalCaches}
                                tone="rose"
                                busy={busy === "cache"}
                            />
                        </div>
                    </GlassCard>

                    {/* status + terminal */}
                    <div className="space-y-4">
                        <GlassCard className="p-5">
                            <div className="mb-3 flex items-center gap-2">
                                <Server className="h-4 w-4 text-violet-300" />
                                <h2 className="text-[12px] font-bold uppercase tracking-[0.2em] text-white/50">Стан контенту</h2>
                            </div>
                            <div className="space-y-2 font-mono text-[12.5px] text-white/70">
                                <div className="flex justify-between border-b border-white/5 py-1.5">
                                    <span className="text-white/40">phones</span>
                                    <span>{phones.length ? phones.join(" · ") : "— не задано"}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 py-1.5">
                                    <span className="text-white/40">custom CSS</span>
                                    <span className={cssLen ? "text-emerald-400" : "text-amber-300"}>
                                        {cssLen ? `${cssLen} chars` : "empty"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 py-1.5">
                                    <span className="text-white/40">custom JS</span>
                                    <span className={jsLen ? "text-emerald-400" : "text-amber-300"}>
                                        {jsLen ? `${jsLen} chars` : "empty"}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 py-1.5">
                                    <span className="text-white/40">media files</span>
                                    <span>{inventory.media}</span>
                                </div>
                                <div className="flex justify-between py-1.5">
                                    <span className="text-white/40">admin_bg</span>
                                    <span>{settings?.admin_bg || "light"}</span>
                                </div>
                            </div>
                        </GlassCard>

                        <GlassCard className="overflow-hidden">
                            <div className="flex items-center justify-between border-b border-white/10 bg-black/30 px-4 py-2.5">
                                <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-white/50">
                                    <Terminal className="h-3.5 w-3.5 text-cyan-300" />
                                    Console
                                </div>
                                <span className="text-[11px] text-white/30">live</span>
                            </div>
                            <div className="max-h-[220px] space-y-1.5 overflow-y-auto bg-black/40 p-3 font-mono text-[11.5px] leading-relaxed">
                                {logs.map((row, i) => (
                                    <div key={i} className="flex gap-2">
                                        <span className="shrink-0 text-white/25">{row.t.slice(11, 19)}</span>
                                        <span className={levelColor[row.level] || levelColor.info}>{row.msg}</span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </div>
                </div>

                {/* bottom tips */}
                <GlassCard className="p-5">
                    <div className="flex flex-wrap items-start gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 text-white shadow-lg shadow-cyan-500/30">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-[15px] font-semibold text-white">Якщо після заливки файлів усе «лягло»</h3>
                            <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-white/50">
                                1) Railway → попередній успішний Deploy → Redeploy.{" "}
                                2) Тут — «Завантажити бекап», щоб зберегти CSS/JS і телефони.{" "}
                                3) Не заливай урізаний <code className="text-cyan-300/90">AdminApp.js</code> поверх повного.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Ready
                        </div>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
