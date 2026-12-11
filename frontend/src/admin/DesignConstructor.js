import { useMemo, useState, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";
import { useLang } from "@/context/LangContext";

const PREVIEW_W = 1280;
const PREVIEW_H = 900;

const PRESETS = [
    { id: "glass", label: "Glass", className: "bg-white/20 backdrop-blur-xl border border-white/30" },
    { id: "bento", label: "Bento", className: "bg-white rounded-3xl border border-border shadow" },
    { id: "mesh", label: "Mesh", className: "bg-gradient-to-br from-indigo-500/15 via-purple-500/10 to-pink-500/15 rounded-3xl" },
    { id: "neo", label: "Neo", className: "bg-[#e0e5ec] rounded-3xl shadow-[6px_6px_12px_#b8bdc4,-6px_-6px_12px_#fff]" },
    { id: "minimal", label: "Minimal", className: "bg-white/90 border border-border/40" },
    { id: "aurora", label: "Aurora", className: "bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-violet-600/20 rounded-3xl" },
];

function SitePreview({ blocks, selected, onSelect, onMove, pick }) {
    const stageRef = useRef(null);
    const [dragging, setDragging] = useState(null);

    const startDrag = (e, index) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect(index);
        setDragging(index);
        const stage = stageRef.current;
        if (!stage) return;
        const rect = stage.getBoundingClientRect();

        const move = (ev) => {
            const relX = ev.clientX - rect.left;
            const relY = ev.clientY - rect.top;
            const xPercent = Math.min(90, Math.max(0, (relX / rect.width) * 100));
            const yPercent = Math.min(90, Math.max(0, (relY / rect.height) * 100));
            onMove(index, { xPercent, yPercent });
        };
        const up = () => {
            setDragging(null);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };

    return (
        <div className="overflow-auto rounded-3xl border bg-slate-50">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/90 px-4 py-2 text-xs text-muted-foreground backdrop-blur">
                <span>Симуляція сторінки · перетягни блоки</span>
                <span>скрол вниз</span>
            </div>
            <div
                ref={stageRef}
                className="relative mx-auto bg-white"
                style={{ width: PREVIEW_W, height: PREVIEW_H, transform: "scale(0.55)", transformOrigin: "top left" }}
            >
                {/* Fake header */}
                <div className="absolute left-0 right-0 top-0 flex h-16 items-center justify-between border-b px-8">
                    <div className="h-8 w-32 rounded-lg bg-slate-200" />
                    <div className="flex gap-4">
                        <div className="h-4 w-16 rounded bg-slate-200" />
                        <div className="h-4 w-16 rounded bg-slate-200" />
                        <div className="h-4 w-16 rounded bg-slate-200" />
                    </div>
                    <div className="h-9 w-28 rounded-full bg-blue-600" />
                </div>

                {blocks.map((b, i) => {
                    const x = b.xPercent ?? 10 + (i % 3) * 25;
                    const y = b.yPercent ?? 12 + Math.floor(i / 3) * 18;
                    return (
                        <div
                            key={i}
                            onPointerDown={(e) => startDrag(e, i)}
                            className={`absolute cursor-move rounded-2xl border-2 p-3 text-sm shadow-sm ${
                                i === selected ? "border-accent shadow-lg z-20" : "border-transparent hover:border-accent/40 z-10"
                            } ${b.designClass || "bg-white border-border"}`}
                            style={{
                                left: `${x}%`,
                                top: `${y}%`,
                                width: b.simW || 280,
                                minHeight: b.simH || 100,
                            }}
                        >
                            <p className="text-[10px] font-bold uppercase text-muted-foreground">{b.type}</p>
                            <p className="mt-1 font-medium line-clamp-2">{pick(b.title) || pick(b.subtitle) || "Блок"}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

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
            toast.success("Зміни застосовано");
            qc.invalidateQueries({ queryKey: ["admin-pages"] });
            setDraft(null);
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const updateLocal = (idx, patch) => {
        setDraft((prev) => {
            const base = prev || [...(page?.blocks || [])];
            return base.map((b, i) => (i === idx ? { ...b, ...patch } : b));
        });
    };

    const apply = () => {
        if (!page || !draft) return;
        save.mutate({ ...page, blocks: draft });
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium">L.U.N.O.S. Design</h1>
                    <p className="text-sm text-muted-foreground">Симуляція сторінки · перетягни блоки · застосуй зміни</p>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={() => setDraft(null)} disabled={!draft} className="rounded-full border px-4 py-2 text-sm disabled:opacity-40">Скинути</button>
                    <button type="button" onClick={apply} disabled={!draft || save.isPending} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
                        {save.isPending ? "Застосовуємо…" : "Застосувати"}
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
                <SitePreview
                    blocks={blocks}
                    selected={selected}
                    onSelect={setSelected}
                    onMove={updateLocal}
                    pick={pick}
                />
            ) : (
                <div className="flex h-64 items-center justify-center rounded-3xl border border-dashed text-sm text-muted-foreground">
                    Оберіть сторінку
                </div>
            )}

            {block ? (
                <div className="grid gap-4 rounded-2xl border bg-card p-4 md:grid-cols-2">
                    <div>
                        <p className="mb-2 text-sm font-semibold">Стиль #{selected + 1}</p>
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
                    <div className="text-sm">
                        <p>Позиція: {Math.round(block.xPercent || 0)}% × {Math.round(block.yPercent || 0)}%</p>
                        <button
                            type="button"
                            onClick={() => updateLocal(selected, { animated: !block.animated })}
                            className={`mt-3 rounded-full px-4 py-1.5 text-xs font-semibold ${block.animated ? "bg-accent text-white" : "bg-muted"}`}
                        >
                            Анімація: {block.animated ? "вкл" : "викл"}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
