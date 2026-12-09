import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, Feather, Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/context/LangContext";

const COVER_WASH = [
    "from-[#f6e7d8] via-[#f0d5c4] to-[#e8c4b0]",
    "from-[#dde8f5] via-[#c9daf0] to-[#b5c8e4]",
    "from-[#e7f0e4] via-[#d0e4cc] to-[#b5d1b0]",
    "from-[#f3e4f0] via-[#e5cce3] to-[#d4b3d4]",
    "from-[#f7edd8] via-[#f0e0b8] to-[#e5d09a]",
    "from-[#e4eef2] via-[#cfe0e8] to-[#b5cedb]",
];

function pickTitle(post, pick) {
    if (typeof pick === "function") return pick(post.title) || post.slug;
    return post.title?.ua || post.title?.ru || post.slug;
}

function MagneticWriteButton({ to, testId }) {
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
        const radius = 130;
        if (dist < radius) {
            const pull = (1 - dist / radius) * 16;
            setPos({ x: (dx / (dist || 1)) * pull, y: (dy / (dist || 1)) * pull });
            setHot(dist < 60);
        } else {
            setPos({ x: 0, y: 0 });
            setHot(false);
        }
    };

    return (
        <div className="relative" onMouseMove={onMove} onMouseLeave={() => { setPos({ x: 0, y: 0 }); setHot(false); }}>
            <Link
                ref={ref}
                to={to}
                data-testid={testId}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-4 py-2.5 text-[12.5px] font-bold text-white"
                style={{
                    transform: `translate(${pos.x}px, ${pos.y}px) scale(${hot ? 1.05 : 1})`,
                    transition: hot ? "transform 70ms ease-out" : "transform 420ms cubic-bezier(0.22,1,0.36,1)",
                    background: "linear-gradient(135deg, #c2410c 0%, #db2777 48%, #7c3aed 100%)",
                    boxShadow: hot
                        ? "0 0 0 5px rgba(219,39,119,0.2), 0 14px 32px rgba(194,65,12,0.35)"
                        : "0 10px 24px rgba(194,65,12,0.25)",
                }}
            >
                <span className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-18deg] bg-white/25 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
                <Feather className="relative h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative">Писати</span>
                <span className="relative opacity-90">↗</span>
            </Link>
        </div>
    );
}

function CreatePostDialog() {
    const qc = useQueryClient();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ slug: "", titleUa: "", titleRu: "" });

    const create = useMutation({
        mutationFn: () =>
            api.post("/admin/posts", {
                slug: form.slug.trim().toLowerCase(),
                title: { ua: form.titleUa, ru: form.titleRu },
                published: false,
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["admin-posts"] });
            setOpen(false);
            setForm({ slug: "", titleUa: "", titleRu: "" });
            toast.success("Статтю створено");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[14px] font-bold text-white shadow-lg shadow-rose-500/25"
                    style={{ background: "linear-gradient(135deg,#ea580c,#db2777 55%,#7c3aed)" }}
                    data-testid="create-post-open-button"
                >
                    <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
                    <Plus className="relative h-4 w-4" aria-hidden="true" />
                    <span className="relative">Нова стаття</span>
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-md overflow-hidden rounded-3xl border-0 p-0 shadow-2xl">
                <div className="bg-gradient-to-br from-orange-500 via-rose-500 to-violet-600 px-6 py-5 text-white">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-2xl font-medium tracking-tight">Новий рукопис</DialogTitle>
                    </DialogHeader>
                    <p className="mt-1 text-[13px] text-white/80">Спочатку назва й адреса — далі розгорнемо текст у редакторі</p>
                </div>
                <div className="space-y-4 bg-background p-6">
                    <div className="space-y-1.5">
                        <Label>URL (slug)</Label>
                        <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="dohlyad-posudomyika" data-testid="create-post-slug-input" />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (UA)</Label>
                        <Input value={form.titleUa} onChange={(e) => setForm({ ...form, titleUa: e.target.value })} data-testid="create-post-title-ua-input" />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (RU)</Label>
                        <Input value={form.titleRu} onChange={(e) => setForm({ ...form, titleRu: e.target.value })} data-testid="create-post-title-ru-input" />
                    </div>
                    <button
                        onClick={() => create.mutate()}
                        disabled={create.isPending || !form.slug}
                        className="w-full rounded-2xl py-3 text-[15px] font-bold text-white disabled:opacity-50"
                        style={{ background: "linear-gradient(135deg,#ea580c,#db2777)" }}
                        data-testid="create-post-submit-button"
                    >
                        Створити статтю
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function BlogAdmin() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [q, setQ] = useState("");
    const [filter, setFilter] = useState("all");

    const { data: posts = [], isLoading } = useQuery({
        queryKey: ["admin-posts"],
        queryFn: async () => (await api.get("/admin/posts")).data,
    });

    const save = useMutation({
        mutationFn: (post) => api.put(`/admin/posts/${post.id}`, post),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-posts"] }),
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/posts/${id}`),
        onSuccess: () => {
            toast.success("Статтю видалено");
            qc.invalidateQueries({ queryKey: ["admin-posts"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const stats = useMemo(() => {
        const total = posts.length;
        const published = posts.filter((p) => p.published).length;
        return { total, published, draft: total - published };
    }, [posts]);

    const filtered = useMemo(() => {
        let list = [...posts];
        if (filter === "published") list = list.filter((p) => p.published);
        if (filter === "draft") list = list.filter((p) => !p.published);
        const query = q.trim().toLowerCase();
        if (query) {
            list = list.filter((p) => {
                const t = `${pick(p.title)} ${p.slug}`.toLowerCase();
                return t.includes(query);
            });
        }
        return list;
    }, [posts, filter, q, pick]);

    return (
        <div className="relative space-y-8" data-testid="admin-blog-page">
            {/* atmospheric backdrop */}
            <div className="pointer-events-none absolute -left-20 -top-16 h-64 w-64 rounded-full bg-orange-400/15 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" aria-hidden="true" />

            <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500/15 to-violet-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-orange-700 dark:text-orange-300">
                        <BookOpen className="h-3.5 w-3.5" />
                        Editorial desk
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight md:text-[2.75rem]">
                        Блог
                        <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-violet-600 bg-clip-text text-transparent"> · ательє</span>
                    </h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
                        Картки як обкладинки журналу. Пишіть, публікуйте, вибудовуйте бібліотеку експертизи.
                    </p>
                </div>
                <CreatePostDialog />
            </div>

            <div className="relative grid grid-cols-3 gap-3">
                {[
                    { label: "Усього", value: stats.total, wash: "from-orange-500/20 to-transparent" },
                    { label: "У світлі", value: stats.published, wash: "from-rose-500/20 to-transparent" },
                    { label: "Чернетки", value: stats.draft, wash: "from-violet-500/20 to-transparent" },
                ].map((s) => (
                    <div key={s.label} className={`relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]`}>
                        <div className={`absolute inset-0 bg-gradient-to-br ${s.wash}`} aria-hidden="true" />
                        <p className="relative text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{s.label}</p>
                        <p className="relative mt-1 font-serif text-3xl font-medium">{s.value}</p>
                    </div>
                ))}
            </div>

            <div className="relative flex flex-wrap items-center gap-2">
                <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Шукати в рукописах…"
                        className="w-full rounded-full border border-border/80 bg-white/80 py-2.5 pl-10 pr-4 text-[13.5px] outline-none ring-orange-500/30 backdrop-blur focus:ring-2 dark:bg-white/5"
                        data-testid="blog-search-input"
                    />
                </div>
                {[
                    { id: "all", label: "Усі" },
                    { id: "published", label: "Опубліковані" },
                    { id: "draft", label: "Чернетки" },
                ].map((f) => (
                    <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                            filter === f.id
                                ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-md shadow-orange-500/20"
                                : "border border-border bg-white/60 text-muted-foreground hover:border-orange-300 dark:bg-white/5"
                        }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <div className="rounded-3xl border border-dashed border-border p-12 text-center text-muted-foreground">Завантаження бібліотеки…</div>
            ) : filtered.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-orange-200/60 bg-gradient-to-br from-orange-50/50 to-violet-50/30 p-12 text-center dark:from-orange-500/5 dark:to-violet-500/5">
                    <Sparkles className="mx-auto h-8 w-8 text-orange-500/70" />
                    <p className="mt-3 font-serif text-xl">Порожня полиця</p>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Створіть першу статтю — і ательє оживе</p>
                </div>
            ) : (
                <div className="relative grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" data-testid="blog-posts-list">
                    {filtered.map((post, index) => {
                        const title = pickTitle(post, pick);
                        const wash = COVER_WASH[index % COVER_WASH.length];
                        const tall = index % 4 === 0;
                        return (
                            <article
                                key={post.id}
                                className={`group relative flex flex-col overflow-hidden rounded-[26px] border border-white/70 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-[#14161c] ${
                                    tall ? "sm:row-span-2 min-h-[340px]" : "min-h-[220px]"
                                }`}
                                data-testid={`post-row-${post.slug}`}
                            >
                                {/* cover */}
                                <div className={`relative ${tall ? "h-44" : "h-28"} overflow-hidden`}>
                                    {post.image ? (
                                        <img src={post.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    ) : (
                                        <div className={`h-full w-full bg-gradient-to-br ${wash}`}>
                                            <div
                                                className="absolute inset-0 opacity-[0.15]"
                                                style={{
                                                    backgroundImage:
                                                        "radial-gradient(circle at 20% 20%, #fff 0, transparent 40%), radial-gradient(circle at 80% 60%, #fff 0, transparent 35%)",
                                                }}
                                            />
                                            <Feather className="absolute bottom-4 right-4 h-10 w-10 text-white/35" aria-hidden="true" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                                                post.published ? "bg-white text-orange-700 shadow-sm" : "bg-black/45 text-white backdrop-blur"
                                            }`}
                                        >
                                            {post.published ? "у світлі" : "чернетка"}
                                        </span>
                                    </div>
                                </div>

                                <div className="relative flex flex-1 flex-col p-5">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-orange-600/80 dark:text-orange-400/80">
                                        /blog/{post.slug}
                                    </p>
                                    <h2 className={`mt-1.5 font-serif font-medium leading-snug tracking-tight text-slate-900 dark:text-slate-50 ${tall ? "text-[1.55rem]" : "text-[1.2rem]"}`}>
                                        {title}
                                    </h2>
                                    {post.excerpt?.ua || post.excerpt?.ru ? (
                                        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                                            {pick(post.excerpt)}
                                        </p>
                                    ) : (
                                        <p className="mt-2 text-[13px] italic text-slate-400">Без короткого опису — додайте в редакторі</p>
                                    )}

                                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dashed border-slate-200/80 pt-4 dark:border-white/10">
                                        <label className="flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] text-slate-500 ring-1 ring-slate-100 dark:bg-white/5 dark:ring-white/10">
                                            <Switch
                                                checked={!!post.published}
                                                onCheckedChange={() => save.mutate({ ...post, published: !post.published })}
                                                data-testid={`post-published-switch-${post.slug}`}
                                            />
                                            публікація
                                        </label>
                                        <MagneticWriteButton to={`/admin/blog/${post.id}`} testId={`post-edit-button-${post.slug}`} />
                                        <a
                                            href={`/blog/${post.slug}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-orange-100 bg-orange-50/50 text-orange-600 transition-colors hover:bg-orange-100 dark:border-white/10 dark:bg-white/5 dark:text-orange-300"
                                            title="Відкрити"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (window.confirm(`Видалити «${title}»?`)) remove.mutate(post.id);
                                            }}
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-100 text-rose-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-white/10"
                                            aria-label="Видалити"
                                            data-testid={`post-delete-button-${post.slug}`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
