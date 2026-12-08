import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/context/LangContext";

function CreatePageDialog() {
    const qc = useQueryClient();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ slug: "", titleUa: "", titleRu: "" });

    const create = useMutation({
        mutationFn: () =>
            api.post("/admin/pages", {
                slug: form.slug.trim().toLowerCase(),
                title: { ua: form.titleUa, ru: form.titleRu },
                navLabel: { ua: form.titleUa, ru: form.titleRu },
                published: false,
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
            setOpen(false);
            setForm({ slug: "", titleUa: "", titleRu: "" });
            toast.success("Сторінку створено");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover"
                    data-testid="create-page-open-button"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Створити сторінку
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Нова сторінка</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>URL (slug), наприклад remont-pylesosiv</Label>
                        <Input
                            value={form.slug}
                            onChange={(e) => setForm({ ...form, slug: e.target.value })}
                            data-testid="create-page-slug-input"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (UA)</Label>
                        <Input
                            value={form.titleUa}
                            onChange={(e) => setForm({ ...form, titleUa: e.target.value })}
                            data-testid="create-page-title-ua-input"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (RU)</Label>
                        <Input
                            value={form.titleRu}
                            onChange={(e) => setForm({ ...form, titleRu: e.target.value })}
                            data-testid="create-page-title-ru-input"
                        />
                    </div>
                    <button
                        onClick={() => create.mutate()}
                        disabled={create.isPending || !form.slug}
                        className="w-full rounded-xl bg-accent py-3 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                        data-testid="create-page-submit-button"
                    >
                        Створити
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}


function MagneticEditButton({ to, testId }) {
    const ref = useRef(null);
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const [hot, setHot] = useState(false);

    const onMove = (e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const radius = 120;
        if (dist < radius) {
            const pull = (1 - dist / radius) * 14;
            setPos({ x: (dx / (dist || 1)) * pull, y: (dy / (dist || 1)) * pull });
            setHot(dist < 56);
        } else {
            setPos({ x: 0, y: 0 });
            setHot(false);
        }
    };
    const onLeave = () => {
        setPos({ x: 0, y: 0 });
        setHot(false);
    };

    return (
        <div className="relative flex-1 sm:flex-none" onMouseMove={onMove} onMouseLeave={onLeave}>
            <Link
                ref={ref}
                to={to}
                data-testid={testId}
                className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-4 py-2.5 text-[12.5px] font-bold tracking-wide text-white transition-shadow duration-300 sm:w-auto"
                style={{
                    transform: `translate(${pos.x}px, ${pos.y}px) scale(${hot ? 1.06 : 1})`,
                    transition: hot ? "transform 80ms ease-out" : "transform 400ms cubic-bezier(0.22,1,0.36,1)",
                    background: "linear-gradient(135deg, #6366f1 0%, #a855f7 45%, #ec4899 100%)",
                    boxShadow: hot
                        ? "0 0 0 4px rgba(168,85,247,0.25), 0 12px 28px rgba(99,102,241,0.45)"
                        : "0 8px 20px rgba(99,102,241,0.28)",
                }}
            >
                <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                        background:
                            "radial-gradient(120px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.45), transparent 55%)",
                    }}
                    aria-hidden="true"
                />
                <span className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-20deg] bg-white/30 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
                <Pencil className="relative h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative">Редагувати</span>
            </Link>
        </div>
    );
}

function StatCard({ label, value, hint }) {
    return (
        <div className="admin-card flex flex-col justify-between p-4 sm:p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
            <p className="mt-2 font-serif text-3xl font-medium tracking-tight">{value}</p>
            {hint ? <p className="mt-1 text-[12.5px] text-muted-foreground">{hint}</p> : null}
        </div>
    );
}

/** path сторінки у аналітиці */
function pagePath(page) {
    return page.slug === "home" ? "/" : `/${page.slug}`;
}

/**
 * Розмір картки від відвідуваності (відносно max серед сторінок).
 * 3 — топ, 2 — середня, 1 — низька/без даних.
 */
function trafficTier(views, maxViews) {
    if (!maxViews || views <= 0) return 1;
    const r = views / maxViews;
    if (r >= 0.55) return 3;
    if (r >= 0.2) return 2;
    return 1;
}

function bentoSpan(tier, page) {
    // топ-відвідувані — великі; середні — ширші; решта — компактні
    if (tier >= 3) return "sm:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[240px]";
    if (tier >= 2) return "sm:col-span-2 lg:col-span-2 min-h-[160px]";
    if (page.slug === "home" && tier >= 1) return "sm:col-span-2 lg:col-span-1";
    return "sm:col-span-1 min-h-[140px]";
}

export default function PagesAdmin() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [q, setQ] = useState("");
    const [filter, setFilter] = useState("all"); // all | published | draft | nav

    const { data: pages = [], isLoading } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

    const { data: analytics } = useQuery({
        queryKey: ["analytics-overview"],
        queryFn: async () => (await api.get("/admin/analytics/overview")).data,
        staleTime: 60_000,
        retry: false,
    });

    const viewsByPath = useMemo(() => {
        const map = new Map();
        for (const row of analytics?.top_pages || []) {
            if (row?.path != null) map.set(row.path, row.count || 0);
        }
        return map;
    }, [analytics]);

    const maxViews = useMemo(() => {
        let m = 0;
        for (const v of viewsByPath.values()) if (v > m) m = v;
        return m;
    }, [viewsByPath]);

    const save = useMutation({
        mutationFn: (page) => api.put(`/admin/pages/${page.id}`, page),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-pages"] }),
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/pages/${id}`),
        onSuccess: () => {
            toast.success("Сторінку видалено");
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const toggle = (page, key) => save.mutate({ ...page, [key]: !page[key] });

    const stats = useMemo(() => {
        const total = pages.length;
        const published = pages.filter((p) => p.published).length;
        const nav = pages.filter((p) => p.inNav).length;
        const draft = total - published;
        return { total, published, nav, draft };
    }, [pages]);

    const filtered = useMemo(() => {
        let list = [...pages];
        if (filter === "published") list = list.filter((p) => p.published);
        if (filter === "draft") list = list.filter((p) => !p.published);
        if (filter === "nav") list = list.filter((p) => p.inNav);
        const query = q.trim().toLowerCase();
        if (query) {
            list = list.filter((p) => {
                const title = `${pick(p.title)} ${p.slug}`.toLowerCase();
                return title.includes(query);
            });
        }
        // спочатку найвідвідуваніші
        list.sort((a, b) => {
            const va = viewsByPath.get(pagePath(a)) || 0;
            const vb = viewsByPath.get(pagePath(b)) || 0;
            if (vb !== va) return vb - va;
            if (a.slug === "home") return -1;
            if (b.slug === "home") return 1;
            return (a.order ?? 0) - (b.order ?? 0) || String(pick(a.title)).localeCompare(String(pick(b.title)), "uk");
        });
        return list;
    }, [pages, filter, q, pick, viewsByPath]);

    return (
        <div className="space-y-6" data-testid="admin-pages-page">
            {/* Header / toolbar — як у CMS */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Матеріали · Сторінки</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">
                        Розмір карток залежить від відвідуваності (аналітика за ~30 днів)
                    </p>
                </div>
                <CreatePageDialog />
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard label="Усього" value={stats.total} hint="усі матеріали" />
                <StatCard label="Опубліковано" value={stats.published} hint="видимі на сайті" />
                <StatCard label="Чернетки" value={stats.draft} hint="ще не опубліковані" />
                <StatCard label="У меню" value={stats.nav} hint="показуються в навігації" />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Пошук за назвою або slug…"
                        className="w-full rounded-full border border-border bg-background py-2 pl-9 pr-4 text-[13.5px] outline-none ring-accent focus:ring-2"
                        data-testid="pages-search-input"
                    />
                </div>
                {[
                    { id: "all", label: "Усі" },
                    { id: "published", label: "Опубліковані" },
                    { id: "draft", label: "Чернетки" },
                    { id: "nav", label: "У меню" },
                ].map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                            filter === f.id
                                ? "bg-accent text-white"
                                : "border border-border text-muted-foreground hover:border-accent/40 hover:text-foreground"
                        }`}
                        data-testid={`pages-filter-${f.id}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Bento grid of pages */}
            {isLoading ? (
                <div className="admin-card p-10 text-center text-[14px] text-muted-foreground">Завантаження…</div>
            ) : filtered.length === 0 ? (
                <div className="admin-card p-10 text-center text-[14px] text-muted-foreground">Нічого не знайдено</div>
            ) : (
                <div
                    className="grid auto-rows-[minmax(140px,auto)] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    data-testid="pages-bento-grid"
                >
                    {filtered.map((page) => {
                        const slugTest = page.slug.replace(/\//g, "-");
                        const path = pagePath(page);
                        const isHome = page.slug === "home";
                        const views = viewsByPath.get(path) || 0;
                        const tier = trafficTier(views, maxViews);
                        return (
                            <article
                                key={page.id}
                                className={`admin-card group relative flex flex-col overflow-hidden p-4 transition-shadow hover:shadow-md sm:p-5 ${bentoSpan(tier, page)}`}
                                data-testid={`page-row-${slugTest}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                                        <FileText className="h-4 w-4" aria-hidden="true" />
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                page.published
                                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                                    : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                            }`}
                                        >
                                            {page.published ? "live" : "draft"}
                                        </span>
                                        {page.inNav ? (
                                            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                                                menu
                                            </span>
                                        ) : null}
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                tier >= 3
                                                    ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                                                    : tier >= 2
                                                      ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300"
                                                      : "bg-muted text-muted-foreground"
                                            }`}
                                            title="Перегляди за ~30 днів"
                                        >
                                            {views > 0 ? `${views} перегл.` : "немає даних"}
                                        </span>
                                    </div>
                                </div>

                                <div className={`mt-3 min-w-0 flex-1 ${isHome ? "mt-4" : ""}`}>
                                    <h2 className={`font-semibold leading-snug ${tier >= 3 ? "font-serif text-2xl" : tier >= 2 ? "text-[17px]" : "text-[15px]"}`}>
                                        {pick(page.title) || page.slug}
                                    </h2>
                                    <p
                                        className="mt-1 truncate text-[12.5px] text-muted-foreground"
                                        data-testid={`page-slug-${slugTest}`}
                                    >
                                        {path}
                                    </p>
                                    {tier >= 3 ? (
                                        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                                            Найвідвідуваніша сторінка за останній місяць
                                            {views ? ` · ${views} переглядів` : ""}.
                                        </p>
                                    ) : tier >= 2 ? (
                                        <p className="mt-2 text-[12.5px] text-muted-foreground">Середня відвідуваність · {views} перегл.</p>
                                    ) : null}
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/50 pt-3">
                                    <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                                        <Switch
                                            checked={!!page.inNav}
                                            onCheckedChange={() => toggle(page, "inNav")}
                                            data-testid={`page-innav-switch-${slugTest}`}
                                        />
                                        в меню
                                    </label>
                                    <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                                        <Switch
                                            checked={!!page.published}
                                            onCheckedChange={() => toggle(page, "published")}
                                            data-testid={`page-published-switch-${slugTest}`}
                                        />
                                        опубл.
                                    </label>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Link
                                        to={`/admin/pages/${page.id}`}
                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 py-2 text-[12.5px] font-semibold text-background transition-opacity hover:opacity-90 sm:flex-none"
                                        data-testid={`page-edit-button-${slugTest}`}
                                    >
                                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                        Редагувати
                                    </Link>
                                    <a
                                        href={path}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                                        title="Відкрити на сайті"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                    {!isHome ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (window.confirm(`Видалити «${pick(page.title) || page.slug}»?`)) {
                                                    remove.mutate(page.id);
                                                }
                                            }}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                                            aria-label="Видалити сторінку"
                                            data-testid={`page-delete-button-${slugTest}`}
                                        >
                                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    ) : null}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
