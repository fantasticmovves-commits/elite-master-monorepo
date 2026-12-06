import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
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
            qc.invalidateQueries({ queryKey: ["blog"] });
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

    if (!post) return <div className="p-8 text-muted-foreground">Завантаження…</div>;

    const set = (patch) => setPost((p) => ({ ...p, ...patch }));

    return (
        <div className="mx-auto max-w-3xl" data-testid="blog-editor">
            <div className="admin-subbar -mx-5 flex flex-wrap items-center justify-between gap-4 px-5 py-3 md:-mx-8 md:px-8">
                <div>
                    <Link to="/admin/blog" className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted-foreground hover:text-accent" data-testid="blog-editor-back-link">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        До списку статей
                    </Link>
                    <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight">/blog/{post.slug}</h1>
                </div>
                <button
                    onClick={() => save.mutate()}
                    disabled={save.isPending}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                    data-testid="blog-editor-save-button"
                >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    {save.isPending ? "Зберігаємо…" : "Зберегти"}
                </button>
            </div>

            <div className="mt-6 space-y-5">
                <div className="space-y-4 admin-card p-5">
                    <div className="space-y-1.5">
                        <Label>URL (slug)</Label>
                        <Input value={post.slug} onChange={(e) => set({ slug: e.target.value })} data-testid="blog-editor-slug-input" />
                    </div>
                    <LangField label="Заголовок статті" value={post.title || {}} onChange={(v) => set({ title: v })} />
                    <LangField label="Короткий опис" value={post.excerpt || {}} onChange={(v) => set({ excerpt: v })} textarea />
                    <ImageField value={post.image || ""} onChange={(v) => set({ image: v })} />
                    <LangField label="Текст статті" value={post.body || {}} onChange={(v) => set({ body: v })} rich />
                    <label className="flex items-center gap-2 text-[14px]">
                        <Switch checked={post.published} onCheckedChange={(v) => set({ published: v })} data-testid="blog-editor-published-switch" />
                        Опубліковано
                    </label>
                </div>

                <SeoEditor seo={post.seo || {}} onChange={(v) => set({ seo: v })} />

                <button
                    onClick={() => removePost.mutate()}
                    className="text-[13px] font-semibold text-red-500 hover:underline"
                    data-testid="blog-editor-delete-button"
                >
                    Видалити статтю назавжди
                </button>
            </div>
        </div>
    );
}
