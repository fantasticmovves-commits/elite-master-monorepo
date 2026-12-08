import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    DndContext,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import { GripVertical, Plus, Save, Trash2 } from "lucide-react";
import api, { apiErrorText } from "@/api";

/** Референсний розмір «екрану» симуляції (для перерахунку % ↔ px) */
const PREVIEW_W = 1280;
const PREVIEW_H = 800;

const ZONES = [
    { id: "header", label: "Шапка (як стандартне меню)" },
    { id: "free", label: "Вільна позиція на сторінці (перетягування)" },
    { id: "footer", label: "Футер" },
];

function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function emptyItem() {
    return {
        id: uid(),
        label: { ua: "Новий пункт", ru: "Новый пункт" },
        link: "/",
        children: [],
    };
}

function emptyMenu() {
    return {
        id: uid(),
        name: { ua: "Головне меню", ru: "Главное меню" },
        enabled: false,
        zone: "free",
        // відсотки від ширини/висоти екрану (0–100) — так меню лягає на сайт пропорційно
        xPercent: 20,
        yPercent: 8,
        orientation: "horizontal",
        showTitle: false,
        items: [
            { id: uid(), label: { ua: "Про нас", ru: "О нас" }, link: "/", children: [] },
            { id: uid(), label: { ua: "Контакти", ru: "Контакты" }, link: "/contacts", children: [] },
        ],
    };
}

function SortableRow({ item, depth, onChange, onRemove, onAddChild, pages }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        marginLeft: depth * 20,
    };

    return (
        <div ref={setNodeRef} style={style} className="mb-2 rounded-xl border border-border bg-white p-3 shadow-sm">
            <div className="flex flex-wrap items-start gap-2">
                <button type="button" className="mt-2 cursor-grab text-muted-foreground active:cursor-grabbing" {...attributes} {...listeners} aria-label="Перетягнути">
                    <GripVertical className="h-4 w-4" />
                </button>
                <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-2">
                    <label className="text-[12px] font-semibold text-muted-foreground">
                        Назва UA
                        <input className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[13px]" value={item.label?.ua || ""} onChange={(e) => onChange({ ...item, label: { ...item.label, ua: e.target.value } })} />
                    </label>
                    <label className="text-[12px] font-semibold text-muted-foreground">
                        Назва RU
                        <input className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[13px]" value={item.label?.ru || ""} onChange={(e) => onChange({ ...item, label: { ...item.label, ru: e.target.value } })} />
                    </label>
                    <label className="text-[12px] font-semibold text-muted-foreground md:col-span-2">
                        Посилання / сторінка
                        <div className="mt-1 flex flex-wrap gap-2">
                            <input className="min-w-[180px] flex-1 rounded-lg border border-border px-3 py-2 text-[13px]" value={item.link || ""} onChange={(e) => onChange({ ...item, link: e.target.value })} placeholder="/contacts" />
                            <select className="rounded-lg border border-border px-3 py-2 text-[13px]" value="" onChange={(e) => e.target.value && onChange({ ...item, link: e.target.value })}>
                                <option value="">Сторінка…</option>
                                {pages.map((p) => (
                                    <option key={p.slug} value={p.slug === "home" ? "/" : `/${p.slug}`}>
                                        {p.title?.ua || p.slug}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </label>
                </div>
                <div className="flex items-center gap-1">
                    {depth < 2 ? (
                        <button type="button" onClick={() => onAddChild(item.id)} className="rounded-lg border border-border px-2 py-1.5 text-[12px] font-semibold hover:border-accent hover:text-accent" title="Підменю">
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    ) : null}
                    <button type="button" onClick={() => onRemove(item.id)} className="rounded-lg border border-border px-2 py-1.5 text-muted-foreground hover:border-red-400 hover:text-red-600">
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
            {(item.children || []).length > 0 ? (
                <div className="mt-3 space-y-2 border-l-2 border-accent/20 pl-3">
                    {item.children.map((child) => (
                        <SortableRow
                            key={child.id}
                            item={child}
                            depth={depth + 1}
                            pages={pages}
                            onChange={(next) => onChange({ ...item, children: item.children.map((c) => (c.id === next.id ? next : c)) })}
                            onRemove={(id) => onChange({ ...item, children: item.children.filter((c) => c.id !== id) })}
                            onAddChild={() => {}}
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
}

function removeFromTree(items, id) {
    return (items || []).filter((it) => it.id !== id).map((it) => ({ ...it, children: removeFromTree(it.children || [], id) }));
}

function addChildToTree(items, parentId) {
    return (items || []).map((it) => {
        if (it.id === parentId) return { ...it, children: [...(it.children || []), emptyItem()] };
        if (it.children?.length) return { ...it, children: addChildToTree(it.children, parentId) };
        return it;
    });
}

/** Симуляція сайту: перетягування меню по макету сторінки */
function SiteSimulator({ menu, onMove }) {
    const stageRef = useRef(null);
    const [dragging, setDragging] = useState(false);

    const xPct = menu.xPercent ?? 20;
    const yPct = menu.yPercent ?? 8;
    const xPx = Math.round((xPct / 100) * PREVIEW_W);
    const yPx = Math.round((yPct / 100) * PREVIEW_H);

    const startDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const stage = stageRef.current;
        if (!stage) return;
        setDragging(true);
        const rect = stage.getBoundingClientRect();

        const move = (ev) => {
            const relX = ev.clientX - rect.left;
            const relY = ev.clientY - rect.top;
            // координати відносно масштабованого stage → %
            const xPercent = Math.min(95, Math.max(0, (relX / rect.width) * 100));
            const yPercent = Math.min(95, Math.max(0, (relY / rect.height) * 100));
            onMove({ xPercent, yPercent, zone: "free" });
        };
        const up = () => {
            setDragging(false);
            window.removeEventListener("mousemove", move);
            window.removeEventListener("mouseup", up);
            window.removeEventListener("touchmove", move);
            window.removeEventListener("touchend", up);
        };
        window.addEventListener("mousemove", move);
        window.addEventListener("mouseup", up);
        window.addEventListener("touchmove", move, { passive: false });
        window.addEventListener("touchend", up);
        move(e.touches ? e.touches[0] : e);
    };

    const items = menu.items || [];

    return (
        <div className="admin-card overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                    <p className="text-[14px] font-semibold">Симуляція сайту</p>
                    <p className="text-[12.5px] text-muted-foreground">
                        Перетягніть меню мишкою туди, де воно має бути на сторінці. Позиція:{" "}
                        <span className="font-semibold text-foreground">
                            {xPx}px × {yPx}px
                        </span>{" "}
                        ({xPct.toFixed(1)}% / {yPct.toFixed(1)}%)
                    </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${dragging ? "bg-accent text-white" : "bg-muted text-muted-foreground"}`}>
                    {dragging ? "перетягуєте…" : "drag & drop"}
                </span>
            </div>

            {/* viewport simulation */}
            <div className="bg-slate-100/80 p-4">
                <div
                    ref={stageRef}
                    className="relative mx-auto overflow-hidden rounded-xl border border-slate-200 bg-[#F9F8F6] shadow-inner"
                    style={{ width: "100%", maxWidth: 960, aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}
                >
                    {/* fake browser chrome */}
                    <div className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-1.5 border-b border-black/5 bg-white/90 px-3">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                        <span className="ml-3 truncate rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">www.elite-master.com.ua</span>
                    </div>

                    {/* fake header bar */}
                    <div className="absolute inset-x-0 top-8 z-[5] flex h-12 items-center justify-between border-b border-black/5 bg-white/95 px-4">
                        <div className="h-6 w-24 rounded bg-[#0A44CA]/15" />
                        <div className="hidden gap-2 sm:flex">
                            <div className="h-2.5 w-12 rounded bg-slate-200" />
                            <div className="h-2.5 w-14 rounded bg-slate-200" />
                            <div className="h-2.5 w-10 rounded bg-slate-200" />
                        </div>
                        <div className="h-7 w-20 rounded-full bg-[#0A44CA]/80" />
                    </div>

                    {/* fake page content */}
                    <div className="absolute inset-x-0 bottom-0 top-[80px] overflow-hidden p-6">
                        <div className="mb-4 h-8 w-2/3 max-w-md rounded-lg bg-slate-200/80" />
                        <div className="mb-2 h-3 w-full rounded bg-slate-200/50" />
                        <div className="mb-2 h-3 w-5/6 rounded bg-slate-200/50" />
                        <div className="mb-6 h-3 w-4/6 rounded bg-slate-200/50" />
                        <div className="grid grid-cols-3 gap-3">
                            <div className="h-24 rounded-xl bg-white shadow-sm" />
                            <div className="h-24 rounded-xl bg-white shadow-sm" />
                            <div className="h-24 rounded-xl bg-white shadow-sm" />
                        </div>
                        <div className="mt-4 h-32 rounded-2xl bg-gradient-to-br from-[#0A44CA]/10 to-[#D80073]/10" />
                    </div>

                    {/* grid overlay while dragging */}
                    {dragging ? (
                        <div
                            className="pointer-events-none absolute inset-0 z-20 opacity-40"
                            style={{
                                backgroundImage: "linear-gradient(to right, rgba(10,68,202,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,68,202,0.15) 1px, transparent 1px)",
                                backgroundSize: "40px 40px",
                            }}
                        />
                    ) : null}

                    {/* DRAGGABLE MENU */}
                    <div
                        className={`absolute z-30 max-w-[90%] cursor-grab rounded-2xl border-2 bg-white/95 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.15)] backdrop-blur-sm active:cursor-grabbing ${
                            dragging ? "border-accent ring-4 ring-accent/20" : "border-accent/50"
                        }`}
                        style={{
                            left: `${xPct}%`,
                            top: `${yPct}%`,
                            transform: "translate(0, 0)",
                        }}
                        onMouseDown={startDrag}
                        onTouchStart={startDrag}
                        title="Перетягніть меню"
                    >
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                            <GripVertical className="h-3 w-3" />
                            {menu.name?.ua || "Меню"}
                        </div>
                        <div className={`flex ${menu.orientation === "vertical" ? "flex-col gap-1.5" : "flex-row flex-wrap gap-2"}`}>
                            {items.length === 0 ? (
                                <span className="text-[11px] text-muted-foreground">Додайте пункти →</span>
                            ) : (
                                items.slice(0, 6).map((it) => (
                                    <span key={it.id} className="whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                                        {it.label?.ua || "…"}
                                        {(it.children || []).length ? " ▾" : ""}
                                    </span>
                                ))
                            )}
                            {items.length > 6 ? <span className="text-[11px] text-muted-foreground">+{items.length - 6}</span> : null}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function MenuBuilder() {
    const qc = useQueryClient();
    const { data: settings } = useQuery({
        queryKey: ["settings"],
        queryFn: async () => (await api.get("/admin/settings")).data,
    });
    const { data: pages = [] } = useQuery({
        queryKey: ["admin-pages"],
        queryFn: async () => (await api.get("/admin/pages")).data,
    });

    const [menus, setMenus] = useState([]);
    const [activeId, setActiveId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        const list = Array.isArray(settings?.custom_menus) ? settings.custom_menus : [];
        if (!dirty) {
            // міграція старих x/y px → percent якщо треба
            const normalized = (list.length ? list : [emptyMenu()]).map((m) => {
                if (m.xPercent != null && m.yPercent != null) return m;
                if (m.x != null || m.y != null) {
                    return {
                        ...m,
                        xPercent: Math.min(100, Math.max(0, ((m.x ?? 24) / PREVIEW_W) * 100)),
                        yPercent: Math.min(100, Math.max(0, ((m.y ?? 80) / PREVIEW_H) * 100)),
                    };
                }
                return { ...m, xPercent: m.xPercent ?? 20, yPercent: m.yPercent ?? 8 };
            });
            setMenus(normalized);
            setActiveId((prev) => prev || normalized[0]?.id || null);
        }
    }, [settings, dirty]);

    const active = useMemo(() => menus.find((m) => m.id === activeId) || menus[0] || null, [menus, activeId]);
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

    const patchActive = (patch) => {
        if (!active) return;
        setDirty(true);
        setMenus((prev) => prev.map((m) => (m.id === active.id ? { ...m, ...patch } : m)));
    };

    const onDragEnd = ({ active: a, over }) => {
        if (!active || !over || a.id === over.id) return;
        const items = active.items || [];
        const oldIndex = items.findIndex((i) => i.id === a.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        if (oldIndex < 0 || newIndex < 0) return;
        patchActive({ items: arrayMove(items, oldIndex, newIndex) });
    };

    const save = async () => {
        setSaving(true);
        try {
            await api.put("/admin/menus", { custom_menus: menus });
            qc.setQueryData(["settings"], (prev) => ({ ...(prev || {}), custom_menus: menus }));
            qc.invalidateQueries({ queryKey: ["settings"] });
            setDirty(false);
            toast.success("Меню збережено — позиція застосується на сайті");
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setSaving(false);
        }
    };

    if (!active) return null;

    const xPx = Math.round(((active.xPercent ?? 20) / 100) * PREVIEW_W);
    const yPx = Math.round(((active.yPercent ?? 8) / 100) * PREVIEW_H);

    return (
        <div className="space-y-5" data-testid="menu-builder">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Конструктор меню</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">
                        Перетягніть меню на симуляції сайту — воно з’явиться в тому ж місці на реальних сторінках (після збереження й увімкнення).
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            const m = emptyMenu();
                            setMenus((prev) => [...prev, m]);
                            setActiveId(m.id);
                            setDirty(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[13px] font-semibold hover:border-accent hover:text-accent"
                    >
                        <Plus className="h-4 w-4" /> Нове меню
                    </button>
                    <button type="button" disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-[13.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50">
                        <Save className="h-4 w-4" /> {saving ? "Збереження…" : "Зберегти"}
                    </button>
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-[220px_1fr]">
                <div className="admin-card h-fit space-y-2 p-3">
                    {menus.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => setActiveId(m.id)}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                                m.id === active.id ? "bg-accent text-white" : "hover:bg-muted"
                            }`}
                        >
                            <span className="truncate">{m.name?.ua || "Меню"}</span>
                            {m.enabled ? <span className="text-[10px] opacity-80">ON</span> : null}
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    {/* SITE SIMULATOR — головне */}
                    <SiteSimulator menu={active} onMove={(patch) => patchActive(patch)} />

                    <div className="admin-card grid gap-3 p-5 md:grid-cols-2">
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Назва меню UA
                            <input className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]" value={active.name?.ua || ""} onChange={(e) => patchActive({ name: { ...active.name, ua: e.target.value } })} />
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Назва меню RU
                            <input className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]" value={active.name?.ru || ""} onChange={(e) => patchActive({ name: { ...active.name, ru: e.target.value } })} />
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Режим розміщення
                            <select className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]" value={active.zone || "free"} onChange={(e) => patchActive({ zone: e.target.value })}>
                                {ZONES.map((z) => (
                                    <option key={z.id} value={z.id}>{z.label}</option>
                                ))}
                            </select>
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Орієнтація
                            <select className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]" value={active.orientation || "horizontal"} onChange={(e) => patchActive({ orientation: e.target.value })}>
                                <option value="horizontal">Горизонтальна</option>
                                <option value="vertical">Вертикальна</option>
                            </select>
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            X (px на екрані {PREVIEW_W}px)
                            <input
                                type="number"
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={xPx}
                                onChange={(e) => {
                                    const px = Number(e.target.value) || 0;
                                    patchActive({ zone: "free", xPercent: Math.min(100, Math.max(0, (px / PREVIEW_W) * 100)) });
                                }}
                            />
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Y (px на екрані {PREVIEW_H}px)
                            <input
                                type="number"
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={yPx}
                                onChange={(e) => {
                                    const px = Number(e.target.value) || 0;
                                    patchActive({ zone: "free", yPercent: Math.min(100, Math.max(0, (px / PREVIEW_H) * 100)) });
                                }}
                            />
                        </label>
                        <label className="flex items-center gap-2 text-[13px] font-semibold md:col-span-2">
                            <input type="checkbox" checked={!!active.enabled} onChange={(e) => patchActive({ enabled: e.target.checked })} />
                            Увімкнути на сайті (інакше лишається стандартне меню в шапці)
                        </label>
                        <label className="flex items-center gap-2 text-[13px] font-semibold md:col-span-2">
                            <input type="checkbox" checked={!!active.showTitle} onChange={(e) => patchActive({ showTitle: e.target.checked })} />
                            Показувати назву меню
                        </label>
                    </div>

                    <div className="admin-card p-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[15px] font-semibold">Пункти меню</p>
                            <button type="button" onClick={() => patchActive({ items: [...(active.items || []), emptyItem()] })} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12.5px] font-semibold hover:border-accent hover:text-accent">
                                <Plus className="h-3.5 w-3.5" /> Додати пункт
                            </button>
                        </div>
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                            <SortableContext items={(active.items || []).map((i) => i.id)} strategy={verticalListSortingStrategy}>
                                {(active.items || []).length === 0 ? (
                                    <p className="py-8 text-center text-[13.5px] text-muted-foreground">Додайте пункти меню</p>
                                ) : (
                                    active.items.map((item) => (
                                        <SortableRow
                                            key={item.id}
                                            item={item}
                                            depth={0}
                                            pages={pages}
                                            onChange={(next) => patchActive({ items: (active.items || []).map((it) => (it.id === next.id ? next : it)) })}
                                            onRemove={(id) => patchActive({ items: removeFromTree(active.items, id) })}
                                            onAddChild={(parentId) => patchActive({ items: addChildToTree(active.items, parentId) })}
                                        />
                                    ))
                                )}
                            </SortableContext>
                        </DndContext>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                if (menus.length <= 1) {
                                    toast.error("Має залишитись хоча б одне меню");
                                    return;
                                }
                                const next = menus.filter((m) => m.id !== active.id);
                                setMenus(next);
                                setActiveId(next[0]?.id || null);
                                setDirty(true);
                            }}
                            className="rounded-full border border-red-200 px-4 py-2 text-[13px] font-semibold text-red-600 hover:bg-red-50"
                        >
                            Видалити це меню
                        </button>
                        {dirty ? <span className="self-center text-[12.5px] text-amber-700">Є незбережені зміни</span> : null}
                    </div>
                </div>
            </div>
        </div>
    );
}
