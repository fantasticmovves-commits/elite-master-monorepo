import { useMemo, useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useLang } from "@/context/LangContext";

const PRESETS = [
    { id: "glass", label: "Glass", className: "bg-white/20 backdrop-blur-xl border border-white/30" },
    { id: "bento", label: "Bento", className: "bg-white rounded-3xl border border-border shadow" },
    { id: "mesh", label: "Mesh", className: "bg-gradient-to-br from-indigo-500/15 via-purple-500/10 to-pink-500/15 rounded-3xl" },
    { id: "neo", label: "Neo", className: "bg-[#e0e5ec] rounded-3xl shadow-[6px_6px_12px_#b8bdc4,-6px_-6px_12px_#fff]" },
    { id: "minimal", label: "Minimal", className: "bg-white/80 border border-border/50" },
    { id: "aurora", label: "Aurora", className: "bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-violet-600/20 rounded-3xl" },
];

function DraggableBlock({ block, index, selected, onSelect, onChange, pick }) {
    const ref = useRef(null);
    const drag = useRef(null);

    const x = block.posX ?? 40 + (index % 3) * 30;
    const y = block.posY ?? 40 + Math.floor(index / 3) * 40;
    const w = block.simW || 280;
    const h = block.simH || 160;

    const startDrag = (e, type) => {
        e.stopPropagation();
        e.preventDefault();
        onSelect(index);
        const rect = ref.current.getBoundingClientRect();
        drag.current = {
            type,
            startX: e.clientX,
            startY: e.clientY,
            origX: x,
            origY: y,
            origW: w,
            origH: h,
        };
        const move = (ev) => {
            if (!drag.current) return;
            const dx = ev.clientX - drag.current.startX;
            const dy = ev.clientY - drag.current.startY;
            if (drag.current.type === "move") {
                onChange(index, { posX: Math.max(0, drag.current.origX + dx), posY: Math.max(0, drag.current.origY + dy) });
            } else {
                onChange(index, {
                    simW: Math.max(140, drag.current.origW + dx),
                    simH: Math.max(80, drag.current.origH + dy),
                    minHeight: Math.max(80, drag.current.origH + dy),
                });
            }
        };
        const up = () => {
            drag.current = null;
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
            className={`absolute select-none overflow-hidden rounded-2xl border-2 p-3 text-sm ${
                selected ? "border-accent shadow-xl z-20" : "border-transparent hover:border-accent/40 z-10"
            } ${block.designClass || "bg-white border-border"}`}
            style={{ left: x, top: y, width: w, height: h }}
        >
            <div
                className="absolute inset-0 cursor-move"
                onPointerDown={(e) => startDrag(e, "move")}
            />
            <div className="relative pointer-events-none">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{block.type}</p>
                <p className="mt-1 font-medium leading-snug line-clamp-3">{pick(block.title) || pick(block.subtitle) || "Блок"}</p>
            </div>
            <div
                className="absolute bottom-0 right-0 h-5 w-5 cursor-se-resize bg-accent/50"
                onPointerDown={(e) => startDrag(e, "resize")}
            />
        </div>
    );
}

export default function DesignConstructor() {
    const qc = useQueryClient();
    const { pick } = useLang();
    const [pageId, setPageId] = useState("");
    const [selected, setSelected] = useState(0);
    const canvasRef = useRef(null);

    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

    const page = useMemo(() => pages.find((p) => p.id === pageId), [pages, pageId]);
    const blocks = page?.blocks || [];
    const block = blocks[selected] || null;

    const save = useMutation({
        mutationFn: (updated) => api.put(`/admin/pages/${updated.id}`, updated),
        onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-pages"] }),
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const updateBlock = (idx, patch) => {
        if (!page) return;
        const next = blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b));
        // optimistic local update via query cache
        qc.setQueryData(["admin-pages"], (old = []) => old.map((p) => (p.id === page.id ? { ...p, blocks: next } : p)));
        save.mutate({ ...page, blocks: next });
    };

    return (
        <div className="space-y-4" data-testid="lunos-design">
            <div>
                <h1 className="font-serif text-3xl font-medium">L.U.N.O.S. Design</h1>
                <p className="text-sm text-muted-foreground">Симуляція сторінки · перетягни блок і розтягни за кут</p>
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

            {page ? (
                <div
                    ref={canvasRef}
                    className="relative h-[640px] overflow-hidden rounded-3xl border bg-gradient-to-b from-slate-50 to-white"
                >
                    <div className="absolute left-4 top-3 z-30 text-xs text-muted-foreground">
                        Симуляція · {pick(page.title) || page.slug}
                    </div>
                    {blocks.map((b, i) => (
                        <DraggableBlock
                            key={i}
                            block={b}
                            index={i}
                            selected={i === selected}
                            onSelect={setSelected}
                            onChange={updateBlock}
                            pick={pick}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex h-64 items-center justify-center rounded-3xl border border-dashed text-sm text-muted-foreground">
                    Оберіть сторінку
                </div>
            )}

            {block ? (
                <div className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-2">
                    <div>
                        <p className="text-sm font-semibold mb-2">Стиль блоку #{selected + 1}</p>
                        <div className="grid grid-cols-3 gap-2">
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
                    <div className="space-y-2 text-sm">
                        <p>Позиція: {Math.round(block.posX || 0)} × {Math.round(block.posY || 0)}</p>
                        <p>Розмір: {Math.round(block.simW || 280)} × {Math.round(block.simH || 160)}</p>
                        <button
                            type="button"
                            onClick={() => updateBlock(selected, { animated: !block.animated })}
                            className={`mt-2 rounded-full px-4 py-1.5 text-xs font-semibold ${block.animated ? "bg-accent text-white" : "bg-muted"}`}
                        >
                            Анімація: {block.animated ? "вкл" : "викл"}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
