import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useLang } from "@/context/LangContext";

const PRESETS = [
    { id: "glass", label: "Glassmorphism", className: "bg-white/20 backdrop-blur-xl border border-white/30 shadow-lg" },
    { id: "bento", label: "Bento", className: "bg-white rounded-3xl border border-border shadow-md" },
    { id: "mesh", label: "Gradient Mesh", className: "bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-pink-500/20 rounded-3xl" },
    { id: "neo", label: "Neomorphism", className: "bg-[#e0e5ec] rounded-3xl shadow-[8px_8px_16px_#b8bdc4,-8px_-8px_16px_#ffffff]" },
    { id: "minimal", label: "Minimal", className: "bg-transparent border border-border/40" },
    { id: "aurora", label: "Aurora", className: "bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-violet-600/20 rounded-3xl" },
];

export default function DesignConstructor() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [pageId, setPageId] = useState("");
    const [selected, setSelected] = useState(0);

    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

    const page = useMemo(() => pages.find((p) => p.id === pageId), [pages, pageId]);
    const blocks = page?.blocks || [];
    const block = blocks[selected] || null;

    const save = useMutation({
        mutationFn: (updated) => api.put(`/admin/pages/${updated.id}`, updated),
        onSuccess: () => {
            toast.success("Збережено");
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const updateBlock = (patch) => {
        if (!page || !block) return;
        const nextBlocks = blocks.map((b, i) => (i === selected ? { ...b, ...patch } : b));
        save.mutate({ ...page, blocks: nextBlocks });
    };

    const move = (dir) => {
        if (!page || selected + dir < 0 || selected + dir >= blocks.length) return;
        const next = [...blocks];
        [next[selected], next[selected + dir]] = [next[selected + dir], next[selected]];
        save.mutate({ ...page, blocks: next });
        setSelected(selected + dir);
    };

    return (
        <div className="space-y-6" data-testid="lunos-design">
            <div>
                <h1 className="font-serif text-3xl font-medium">L.U.N.O.S. Design</h1>
                <p className="mt-1 text-sm text-muted-foreground">Конструктор блоків · переміщення, розмір, стиль, анімація</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
                <div className="space-y-4">
                    <select
                        value={pageId}
                        onChange={(e) => { setPageId(e.target.value); setSelected(0); }}
                        className="w-full rounded-xl border bg-background px-3 py-2 text-sm"
                    >
                        <option value="">Оберіть сторінку</option>
                        {pages.map((p) => (
                            <option key={p.id} value={p.id}>{pick(p.title) || p.slug}</option>
                        ))}
                    </select>

                    <div className="space-y-2 max-h-[480px] overflow-y-auto">
                        {blocks.map((b, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => setSelected(i)}
                                className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                                    i === selected ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"
                                }`}
                            >
                                <span className="font-medium">{b.type || "Блок"}</span>
                                <span className="block text-xs text-muted-foreground truncate">
                                    {pick(b.title) || pick(b.subtitle) || "—"}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {block ? (
                    <div className="space-y-5 rounded-2xl border bg-card p-5">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">Блок #{selected + 1} · {block.type}</p>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => move(-1)} disabled={selected === 0} className="rounded-full border px-3 py-1 text-xs disabled:opacity-40">↑</button>
                                <button type="button" onClick={() => move(1)} disabled={selected === blocks.length - 1} className="rounded-full border px-3 py-1 text-xs disabled:opacity-40">↓</button>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Ширина (col-span)</label>
                                <input
                                    type="range" min={1} max={12} value={block.colSpan || 12}
                                    onChange={(e) => updateBlock({ colSpan: Number(e.target.value) })}
                                    className="w-full"
                                />
                                <span className="text-xs">{block.colSpan || 12}</span>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Висота (px)</label>
                                <input
                                    type="range" min={120} max={800} value={block.minHeight || 280}
                                    onChange={(e) => updateBlock({ minHeight: Number(e.target.value) })}
                                    className="w-full"
                                />
                                <span className="text-xs">{block.minHeight || 280}px</span>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-muted-foreground">Стиль 2026</label>
                            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {PRESETS.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => updateBlock({ designPreset: p.id, designClass: p.className })}
                                        className={`rounded-xl border px-3 py-2 text-xs ${block.designPreset === p.id ? "border-accent bg-accent/10" : "border-border"}`}
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm">Анімація</span>
                            <button
                                type="button"
                                onClick={() => updateBlock({ animated: !block.animated })}
                                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${block.animated ? "bg-accent text-white" : "bg-muted"}`}
                            >
                                {block.animated ? "Увімкнено" : "Вимкнено"}
                            </button>
                        </div>

                        <div className={`mt-4 rounded-2xl p-6 ${block.designClass || "border border-dashed"}`}>
                            <p className="text-sm text-muted-foreground">Попередній перегляд стилю</p>
                            <p className="mt-2 font-medium">{pick(block.title) || block.type}</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center rounded-2xl border border-dashed p-12 text-sm text-muted-foreground">
                        Оберіть сторінку та блок
                    </div>
                )}
            </div>
        </div>
    );
}
