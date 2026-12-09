import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Eye, Feather, Save, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageField, LangField } from "@/admin/fields";
import { SeoEditor } from "@/admin/PageEditor";

export default function BlogEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [post, setPost] = useState(null);

    const { data } = useQuery({
        queryKey: ["admin-post", id],
        queryFn: async () => (await api.get(`/admin/posts/${id}`)).data,
    });

    useEffect(() => {
        if (data && post === null) setPost(data);
    }, [data, post]);

    const save = useMutation({
        mutationFn: () => api.put(`/admin/posts/${id}`, post),
        onSuccess: () => {
            toast.success("Статтю збережено");
            qc.invalidateQueries({ queryKey: ["admin-post", id] });
            qc.invalidateQueries({ queryKey: ["admin-posts"] });
            qc.invalidateQueries({ queryKey: ["posts"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const removePost = useMutation({
        mutationFn: () => api.delete(`/admin/posts/${id}`),
        onSuccess: () => {
            toast.success("Статтю видалено");
            navigate("/admin/blog");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    if (!post) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center">
                <div className="text-center">
                    <Feather className="mx-auto h-8 w-8 animate-pulse text-orange-500/60" />
                    <p className="mt-3 text-muted-foreground">Розгортаємо рукопис…</p>
                </div>
            </div>
        );
    }

    const set = (patch) => setPost((p) => ({ ...p, ...patch }));
    const title = post.title?.ua || post.title?.ru || post.slug;

    return (
        <div className="relative pb-20" data-testid="blog-editor">
            <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-400/15 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" aria-hidden="true" />

            {/* Sticky bar */}
            <div className="sticky top-0 z-30 -mx-5 mb-8 border-b border-orange-200/40 bg-background/75 px-5 py-3 backdrop-blur-xl dark:border-white/10 md:-mx-8 md:px-8">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <Link
                            to="/admin/blog"
                            className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-muted-foreground transition-colors hover:text-orange-600"
                            data-testid="blog-editor-back-link"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            До ательє блогу
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                            <h1 className="truncate font-serif text-2xl font-medium tracking-tight md:text-3xl">{title}</h1>
                            <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                                    post.published ? "bg-orange-600 text-white" : "bg-muted text-muted-foreground"
                                }`}
                            >
                                {post.published ? "у світлі" : "чернетка"}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50/50 px-3.5 py-2 text-[12.5px] font-semibold text-orange-700 transition-colors hover:bg-orange-100 dark:border-white/10 dark:bg-white/5 dark:text-orange-300"
                        >
                            <Eye className="h-3.5 w-3.5" />
                            Перегляд
                        </a>
                        <button
                            onClick={() => save.mutate()}
                            disabled={save.isPending}
                            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[13.5px] font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
                            style={{ background: "linear-gradient(135deg,#ea580c,#db2777 55%,#7c3aed)" }}
                            data-testid="blog-editor-save-button"
                        >
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100" />
                            <Save className="relative h-4 w-4" />
                            <span className="relative">{save.isPending ? "Зберігаємо…" : "Зберегти рукопис"}</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="relative mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
                <div className="space-y-5">
                    {/* Cover preview */}
                    <section className="overflow-hidden rounded-[28px] border border-white/70 shadow-[0_16px_50px_rgba(15,23,42,0.08)] dark:border-white/10">
                        <div className="relative h-44 bg-gradient-to-br from-[#f6e7d8] via-[#f0d5c4] to-[#c9daf0] md:h-56">
                            {post.image ? (
                                <img src={post.image} alt="" className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center text-white/70">
                                    <BookOpen className="h-12 w-12 opacity-40" />
                                    <p className="mt-2 font-serif text-lg text-slate-600/70">Обкладинка з’явиться тут</p>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                            <div className="absolute bottom-4 left-5 right-5">
                                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">/blog/{post.slug}</p>
                                <p className="mt-1 font-serif text-2xl text-white drop-shadow md:text-3xl">{title}</p>
                            </div>
                        </div>
                    </section>

                    {/* 1. Passport */}
                    <section className="overflow-hidden rounded-[24px] border border-white/70 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                        <div className="flex items-center gap-2 border-b border-orange-100/80 bg-gradient-to-r from-orange-500/10 via-rose-500/5 to-transparent px-5 py-3 dark:border-white/10">
                            <Feather className="h-4 w-4 text-orange-600" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">1 · Паспорт статті</h2>
                        </div>
                        <div className="space-y-4 p-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label>URL (slug)</Label>
                                    <Input value={post.slug || ""} onChange={(e) => set({ slug: e.target.value })} data-testid="blog-editor-slug-input" />
                                </div>
                                <label className="flex items-end gap-2 pb-2 text-[14px]">
                                    <Switch checked={!!post.published} onCheckedChange={(v) => set({ published: v })} data-testid="blog-editor-published-switch" />
                                    Опубліковано на сайті
                                </label>
                            </div>
                            <LangField label="Заголовок статті" value={post.title || {}} onChange={(v) => set({ title: v })} />
                            <LangField label="Короткий опис (для карток і SEO)" value={post.excerpt || {}} onChange={(v) => set({ excerpt: v })} textarea />
                            <ImageField value={post.image || ""} onChange={(v) => set({ image: v })} />
                        </div>
                    </section>

                    {/* 2. Body */}
                    <section className="overflow-hidden rounded-[24px] border border-white/70 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                        <div className="flex items-center gap-2 border-b border-violet-100/80 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/5 to-transparent px-5 py-3 dark:border-white/10">
                            <BookOpen className="h-4 w-4 text-violet-600" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">2 · Текст рукопису</h2>
                        </div>
                        <div className="p-5">
                            <LangField label="Повний текст статті" value={post.body || {}} onChange={(v) => set({ body: v })} rich />
                        </div>
                    </section>

                    {/* 3. SEO */}
                    <section className="overflow-hidden rounded-[24px] border border-white/70 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
                        <div className="flex items-center gap-2 border-b border-emerald-100/80 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent px-5 py-3 dark:border-white/10">
                            <Sparkles className="h-4 w-4 text-emerald-600" />
                            <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-muted-foreground">3 · SEO і видимість</h2>
                        </div>
                        <div className="p-5">
                            <SeoEditor seo={post.seo || {}} onChange={(v) => set({ seo: v })} />
                        </div>
                    </section>

                    <button
                        onClick={() => {
                            if (window.confirm("Видалити статтю назавжди?")) removePost.mutate();
                        }}
                        className="inline-flex items-center gap-2 text-[13px] font-semibold text-rose-500 hover:underline"
                        data-testid="blog-editor-delete-button"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Видалити статтю назавжди
                    </button>
                </div>

                {/* Side muse */}
                <aside className="hidden lg:block">
                    <div className="sticky top-24 space-y-4">
                        <div className="overflow-hidden rounded-3xl border border-orange-200/50 bg-gradient-to-br from-orange-500 via-rose-500 to-violet-600 p-5 text-white shadow-xl shadow-orange-500/20">
                            <Feather className="h-6 w-6 opacity-80" />
                            <p className="mt-3 font-serif text-xl leading-snug">Пишіть так, ніби клієнт сидить навпроти</p>
                            <p className="mt-2 text-[12.5px] leading-relaxed text-white/80">
                                Короткий опис — гачок. Текст — довіра. SEO — щоб вас знайшли.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-border/60 bg-white/70 p-4 text-[12px] leading-relaxed text-muted-foreground backdrop-blur dark:bg-white/[0.04]">
                            <p className="font-semibold text-foreground">Структура</p>
                            <ol className="mt-2 list-decimal space-y-1 pl-4">
                                <li>Паспорт і обкладинка</li>
                                <li>Текст рукопису</li>
                                <li>SEO</li>
                            </ol>
                            <p className="mt-3 border-t border-border/50 pt-3">
                                Статус: <strong>{post.published ? "опубліковано" : "чернетка"}</strong>
                            </p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
