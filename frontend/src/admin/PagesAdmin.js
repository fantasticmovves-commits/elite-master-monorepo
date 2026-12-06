import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
                            placeholder="remont-pylesosiv"
                            data-testid="create-page-slug-input"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (UA)</Label>
                        <Input value={form.titleUa} onChange={(e) => setForm({ ...form, titleUa: e.target.value })} data-testid="create-page-title-ua-input" />
                    </div>
                    <div className="space-y-1.5">
                        <Label>Заголовок (RU)</Label>
                        <Input value={form.titleRu} onChange={(e) => setForm({ ...form, titleRu: e.target.value })} data-testid="create-page-title-ru-input" />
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

export default function PagesAdmin() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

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

    return (
        <div data-testid="admin-pages-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Сторінки сайту</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Блоки, тексти, SEO та видимість у меню</p>
                </div>
                <CreatePageDialog />
            </div>

            <div className="mt-6 overflow-hidden admin-card" data-testid="pages-table">
                {pages.map((page) => (
                    <div
                        key={page.id}
                        className="flex flex-wrap items-center gap-4 border-b border-border/60 px-5 py-4 last:border-0"
                        data-testid={`page-row-${page.slug.replace(/\//g, "-")}`}
                    >
                        <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                            <p className="text-[15px] font-semibold leading-snug">{pick(page.title)}</p>
                            <p className="mt-0.5 truncate text-[13px] text-muted-foreground" data-testid={`page-slug-${page.slug.replace(/\//g, "-")}`}>
                                /{page.slug === "home" ? "" : page.slug}
                            </p>
                        </div>
                        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
                            <Switch checked={page.inNav} onCheckedChange={() => toggle(page, "inNav")} data-testid={`page-innav-switch-${page.slug.replace(/\//g, "-")}`} />
                            в меню
                        </label>
                        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
                            <Switch checked={page.published} onCheckedChange={() => toggle(page, "published")} data-testid={`page-published-switch-${page.slug.replace(/\//g, "-")}`} />
                            опубліковано
                        </label>
                        <Link
                            to={`/admin/pages/${page.id}`}
                            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent"
                            data-testid={`page-edit-button-${page.slug.replace(/\//g, "-")}`}
                        >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Редагувати
                        </Link>
                        <button
                            onClick={() => remove.mutate(page.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                            aria-label="Видалити сторінку"
                            data-testid={`page-delete-button-${page.slug.replace(/\//g, "-")}`}
                        >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
