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
            toast.success("Статтю створено");
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover"
                    data-testid="create-post-open-button"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Нова стаття
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl">Нова стаття</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>URL (slug), наприклад dohlyad-posudomyika</Label>
                        <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} data-testid="create-post-slug-input" />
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
                        className="w-full rounded-xl bg-accent py-3 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                        data-testid="create-post-submit-button"
                    >
                        Створити
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function BlogAdmin() {
    const qc = useQueryClient();
    const { data: posts = [] } = useQuery({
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

    return (
        <div data-testid="admin-blog-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Блог — корисні поради</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Статті для клієнтів з Word-подібним редактором</p>
                </div>
                <CreatePostDialog />
            </div>

            <div className="mt-6 overflow-hidden admin-card" data-testid="posts-table">
                {posts.length === 0 ? (
                    <p className="p-12 text-center text-muted-foreground">Статей ще немає. Створіть першу кнопкою вище.</p>
                ) : (
                    posts.map((post) => (
                        <div key={post.id} className="flex flex-wrap items-center gap-4 border-b border-border/60 px-5 py-4 last:border-0" data-testid={`post-row-${post.slug}`}>
                            <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                                <p className="text-[15px] font-semibold leading-snug">{post.title?.ua || post.slug}</p>
                                <p className="mt-0.5 truncate text-[13px] text-muted-foreground">/blog/{post.slug}</p>
                            </div>
                            <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
                                <Switch checked={post.published} onCheckedChange={() => save.mutate({ ...post, published: !post.published })} data-testid={`post-published-switch-${post.slug}`} />
                                опубліковано
                            </label>
                            <Link
                                to={`/admin/blog/${post.id}`}
                                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold transition-colors hover:border-accent hover:text-accent"
                                data-testid={`post-edit-button-${post.slug}`}
                            >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Редагувати
                            </Link>
                            <button
                                onClick={() => remove.mutate(post.id)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                                aria-label="Видалити статтю"
                                data-testid={`post-delete-button-${post.slug}`}
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
