import { useMemo, useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useLang } from "@/context/LangContext";

const PRESETS = [
    { id: "glass", label: "Glass", className: "bg-white/20 backdrop-blur-xl border border-white/30 shadow-lg" },
    { id: "bento", label: "Bento", className: "bg-white rounded-3xl border border-border shadow-md" },
    { id: "mesh", label: "Mesh", className: "bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-pink-500/20 rounded-3xl" },
    { id: "neo", label: "Neo", className: "bg-[#e0e5ec] rounded-3xl shadow-[8px_8px_16px_#b8bdc4,-8px_-8px_16px_#ffffff]" },
    { id: "minimal", label: "Minimal", className: "bg-transparent border border-border/40" },
    { id: "aurora", label: "Aurora", className: "bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-violet-600/20 rounded-3xl" },
];

function BlockCard({ block, index, selected, onSelect, onResize, pick }) {
    const ref = useRef(null);
    const resizing = useRef(false);
    const start = useRef({ x: 0, y: 0, w: 0, h: 0 });

    const onPointerDown = (e) => {
        if (e.target.dataset.handle !== "resize") return;
        e.preventDefault();
        resizing.current = true;
        start.current = { x: e.clientX, y: e.clientY, w: block.simW || 320, h: block.simH || 180 };
        const move = (ev) => {
            if (!resizing.current) return;
            const dw = ev.clientX - start.current.x;
            const dh = ev.clientY - start.current.y;
            onResize(index, Math.max(160, start.current.w + dw), Math.max(100, start.current.h + dh));
        };
        const up = () => {
            resizing.current = false;
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };

    return (
        <div
            ref={ref}
            onClick={() => onSelect(index)}
            onPointerDown={onPointerDown}
            className={`relative cursor-move rounded-2xl border-2 p-4 transition-all ${
                selected ? "border-accent shadow-lg" : "border-transparent hover:border-accent/30"
            } ${block.designClass || "bg-white border-border"}`}
            style={{ width: block.simW || 320, minHeight: block.simH || 180 }}
        >
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{block.type}</p>
            <p className="mt-1 font-medium line-clamp-2">{pick(block.title) || pick(block.subtitle) || "Блок"}</p>
            {block.animated ? <span className="mt-2 inline-block text-[10px] text-accent">анімація</span> : null}
            <div
                data-handle="resize"
                className="absolute bottom-1 right-1 h-4 w-4 cursor-se-resize rounded-sm bg-accent/40"
            />
        </div>
    );
}

export default function DesignConstructor() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [pageId, setPageId] = useState("");
    const [selected, setSelected] = useState(0);
    const [sim, setSim] = useState(true);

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

    const updateBlock = (idx, patch) => {
        if (!page) return;
        const next = blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b));
        save.mutate({ ...page, blocks: next });
    };

    const onResize = (idx, w, h) => updateBlock(idx, { simW: w, simH: h, minHeight: h });

    return (
        <div className="space-y-5" data-testid="lunos-design">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium">L.U.N.O.S. Design</h1>
                    <p className="text-sm text-muted-foreground">Симуляція сторінки · перетягування і зміна розміру</p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={sim} onChange={(e) => setSim(e.target.checked)} />
                    Режим симуляції
                </label>
            </div>

            <select
                value={pageId}
                onChange={(e) => { setPageId(e.target.value); setSelected(0); }}
                className="w-full max-w-xs rounded-xl border bg-background px-3 py-2 text-sm"
            >
                <option value="">Оберіть сторінку</option>
                {pages.map((p) => (
                    <option key={p.id} value={p.id}>{pick(p.title) || p.slug}</option>
                ))}
            </select>

            {page && sim ? (
                <div className="relative min-h-[520px] rounded-3xl border bg-gradient-to-br from-slate-50 to-white p-6">
                    <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                        <span>Симуляція · {pick(page.title) || page.slug}</span>
                        <span>тягни за кут щоб змінити розмір</span>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        {blocks.map((b, i) => (
                            <BlockCard
                                key={i}
                                block={b}
                                index={i}
                                selected={i === selected}
                                onSelect={setSelected}
                                onResize={onResize}
                                pick={pick}
                            />
                        ))}
                    </div>
                </div>
            ) : null}

            {block ? (
                <div className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-2">
                    <div>
                        <p className="text-sm font-semibold">Блок #{selected + 1} · {block.type}</p>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                            {PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => updateBlock(selected, { designPreset: p.id, designClass: p.className })}
                                    className={`rounded-lg border px-2 py-1.5 text-xs ${block.designPreset === p.id ? "border-accent bg-accent/10" : "border-border"}`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-muted-foreground">Ширина симуляції</label>
                            <input type="range" min={160} max={900} value={block.simW || 320} onChange={(e) => updateBlock(selected, { simW: Number(e.target.value) })} className="w-full" />
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground">Висота</label>
                            <input type="range" min={100} max={700} value={block.simH || 180} onChange={(e) => updateBlock(selected, { simH: Number(e.target.value), minHeight: Number(e.target.value) })} className="w-full" />
                        </div>
                        <button
                            type="button"
                            onClick={() => updateBlock(selected, { animated: !block.animated })}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${block.animated ? "bg-accent text-white" : "bg-muted"}`}
                        >
                            Анімація: {block.animated ? "вкл" : "викл"}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
