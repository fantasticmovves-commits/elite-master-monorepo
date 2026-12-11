import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useLang } from "@/context/LangContext";

const PRESETS = [
    { id: "glass", label: "Glass", className: "bg-white/20 backdrop-blur-xl border border-white/30" },
    { id: "bento", label: "Bento", className: "bg-white rounded-3xl border border-border shadow" },
    { id: "mesh", label: "Mesh", className: "bg-gradient-to-br from-indigo-500/15 via-purple-500/10 to-pink-500/15 rounded-3xl" },
    { id: "neo", label: "Neo", className: "bg-[#e0e5ec] rounded-3xl shadow-[6px_6px_12px_#b8bdc4,-6px_-6px_12px_#fff]" },
    { id: "minimal", label: "Minimal", className: "bg-white/90 border border-border/40" },
    { id: "aurora", label: "Aurora", className: "bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-violet-600/20 rounded-3xl" },
];

export default function DesignConstructor() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [pageId, setPageId] = useState("");
    const [selected, setSelected] = useState(0);
    const [draft, setDraft] = useState(null);

    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

    const page = useMemo(() => pages.find((p) => p.id === pageId), [pages, pageId]);

    const blocks = draft || page?.blocks || [];
    const block = blocks[selected] || null;

    const save = useMutation({
        mutationFn: (updated) => api.put(`/admin/pages/${updated.id}`, updated),
        onSuccess: () => {
            toast.success("Зміни застосовано на сайт");
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
            setDraft(null);
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const updateLocal = (idx, patch) => {
        setDraft((prev) => {
            const base = prev || page?.blocks || [];
            return base.map((b, i) => (i === idx ? { ...b, ...patch } : b));
        });
    };

    const move = (idx, dir) => {
        const next = [...(draft || page?.blocks || [])];
        const j = idx + dir;
        if (j < 0 || j >= next.length) return;
        [next[idx], next[j]] = [next[j], next[idx]];
        setDraft(next);
        setSelected(j);
    };

    const apply = () => {
        if (!page || !draft) return;
        save.mutate({ ...page, blocks: draft });
    };

    const reset = () => setDraft(null);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium">L.U.N.O.S. Design</h1>
                    <p className="text-sm text-muted-foreground">Симуляція сторінки · зміни застосовуються після підтвердження</p>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={reset} disabled={!draft} className="rounded-full border px-4 py-2 text-sm disabled:opacity-40">Скинути</button>
                    <button type="button" onClick={apply} disabled={!draft || save.isPending} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
                        {save.isPending ? "Застосовуємо…" : "Застосувати на сайт"}
                    </button>
                </div>
            </div>

            <select
                value={pageId}
                onChange={(e) => { setPageId(e.target.value); setSelected(0); setDraft(null); }}
                className="w-full max-w-xs rounded-xl border bg-background px-3 py-2 text-sm"
            >
                <option value="">Оберіть сторінку</option>
                {pages.map((p) => (
                    <option key={p.id} value={p.id}>{pick(p.title) || p.slug}</option>
                ))}
            </select>

            {page ? (
                <div className="overflow-auto rounded-3xl border bg-white" style={{ maxHeight: 640 }}>
                    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/90 px-4 py-2 text-xs text-muted-foreground backdrop-blur">
                        <span>Прев’ю · {pick(page.title) || page.slug}</span>
                        <span>скрол вниз · тягни блоки стрілками</span>
                    </div>
                    <div className="space-y-4 p-6">
                        {blocks.map((b, i) => (
                            <div
                                key={i}
                                onClick={() => setSelected(i)}
                                className={`relative rounded-2xl border-2 p-4 transition-all ${
                                    i === selected ? "border-accent shadow-md" : "border-transparent hover:border-accent/30"
                                } ${b.designClass || "bg-white border-border"}`}
                                style={{ minHeight: b.minHeight || 120 }}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{b.type}</p>
                                        <p className="mt-1 font-medium">{pick(b.title) || pick(b.subtitle) || "Блок"}</p>
                                        {pick(b.subtitle) || pick(b.body) ? (
                                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{pick(b.subtitle) || pick(b.body)}</p>
                                        ) : null}
                                    </div>
                                    <div className="flex shrink-0 flex-col gap-1">
                                        <button type="button" onClick={(e) => { e.stopPropagation(); move(i, -1); }} className="rounded-full border px-2 py-0.5 text-xs">↑</button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); move(i, 1); }} className="rounded-full border px-2 py-0.5 text-xs">↓</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="flex h-64 items-center justify-center rounded-3xl border border-dashed text-sm text-muted-foreground">
                    Оберіть сторінку
                </div>
            )}

            {block ? (
                <div className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-2">
                    <div>
                        <p className="mb-2 text-sm font-semibold">Стиль блоку #{selected + 1}</p>
                        <div className="grid grid-cols-3 gap-2">
                            {PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => updateLocal(selected, { designPreset: p.id, designClass: p.className })}
                                    className={`rounded-lg border px-2 py-1.5 text-xs ${block.designPreset === p.id ? "border-accent bg-accent/10" : "border-border"}`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-3 text-sm">
                        <div>
                            <label className="text-xs text-muted-foreground">Висота блоку</label>
                            <input
                                type="range" min={80} max={600}
                                value={block.minHeight || 120}
                                onChange={(e) => updateLocal(selected, { minHeight: Number(e.target.value) })}
                                className="w-full"
                            />
                            <span className="text-xs">{block.minHeight || 120}px</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => updateLocal(selected, { animated: !block.animated })}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${block.animated ? "bg-accent text-white" : "bg-muted"}`}
                        >
                            Анімація: {block.animated ? "вкл" : "викл"}
                        </button>
                        <p className="text-xs text-muted-foreground">Зміни застосовуються на сайт після кнопки «Застосувати»</p>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
