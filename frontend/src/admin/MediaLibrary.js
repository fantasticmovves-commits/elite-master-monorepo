import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { imgSrc } from "@/admin/fields";

export default function MediaLibrary() {
    const qc = useQueryClient();
    const [busy, setBusy] = useState(false);
    const { data: media = [] } = useQuery({
        queryKey: ["admin-media"],
        queryFn: async () => (await api.get("/admin/media")).data,
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/media/${id}`),
        onSuccess: () => {
            toast.success("Файл видалено");
            qc.invalidateQueries({ queryKey: ["admin-media"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const upload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            await api.post("/admin/upload", fd);
            toast.success("Зображення завантажено");
            qc.invalidateQueries({ queryKey: ["admin-media"] });
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setBusy(false);
            e.target.value = "";
        }
    };

    const copyUrl = (id) => {
        navigator.clipboard.writeText(`${process.env.REACT_APP_BACKEND_URL}/api/media/file/${id}`);
        toast.success("URL скопійовано");
    };

    return (
        <div data-testid="admin-media-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Медіабібліотека</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">Завантажені зображення для сторінок і статей</p>
                </div>
                <label
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover"
                    data-testid="media-upload-button"
                >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {busy ? "Завантажуємо…" : "Завантажити зображення"}
                    <input type="file" accept="image/*" className="hidden" onChange={upload} data-testid="media-upload-input" />
                </label>
            </div>

            {media.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-border bg-white p-12 text-center text-muted-foreground">
                    Поки що порожньо. Завантажені тут зображення зможна вставляти на сторінки через редактор.
                </div>
            ) : (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" data-testid="media-grid">
                    {media.map((m) => (
                        <div key={m.id} className="group overflow-hidden admin-card" data-testid={`media-card-${m.id}`}>
                            <img
                                src={imgSrc(`/api/media/file/${m.id}`)}
                                alt={m.original_filename}
                                loading="lazy"
                                className="aspect-square w-full object-cover"
                            />
                            <div className="p-3">
                                <p className="truncate text-[12.5px] font-medium" title={m.original_filename}>
                                    {m.original_filename}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-muted-foreground">{Math.round((m.size || 0) / 1024)} КБ</p>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    <button
                                        onClick={() => copyUrl(m.id)}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold transition-colors hover:border-accent hover:text-accent"
                                        data-testid={`media-copy-${m.id}`}
                                    >
                                        <Copy className="h-3 w-3" aria-hidden="true" />
                                        URL
                                    </button>
                                    <button
                                        onClick={() => remove.mutate(m.id)}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold text-muted-foreground transition-colors hover:border-red-300 hover:text-red-500"
                                        data-testid={`media-delete-${m.id}`}
                                    >
                                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                                        Видалити
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
