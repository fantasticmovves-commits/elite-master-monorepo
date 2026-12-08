import { useEffect, useMemo, useState } from "react";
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
import {
    ChevronDown,
    ChevronRight,
    GripVertical,
    Link2,
    Plus,
    Save,
    Trash2,
} from "lucide-react";
import api, { apiErrorText } from "@/api";

const ZONES = [
    { id: "header", label: "Шапка (верхня панель)" },
    { id: "left", label: "Ліва бічна панель" },
    { id: "right", label: "Права бічна панель" },
    { id: "footer", label: "Футер (нижня панель)" },
    { id: "free", label: "Вільна позиція (координати)" },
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
        zone: "header",
        x: 24,
        y: 80,
        orientation: "horizontal",
        showTitle: false,
        items: [],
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
                <button
                    type="button"
                    className="mt-2 cursor-grab text-muted-foreground active:cursor-grabbing"
                    {...attributes}
                    {...listeners}
                    aria-label="Перетягнути"
                >
                    <GripVertical className="h-4 w-4" />
                </button>

                <div className="grid min-w-0 flex-1 gap-2 md:grid-cols-2">
                    <label className="text-[12px] font-semibold text-muted-foreground">
                        Назва UA
                        <input
                            className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[13px]"
                            value={item.label?.ua || ""}
                            onChange={(e) => onChange({ ...item, label: { ...item.label, ua: e.target.value } })}
                        />
                    </label>
                    <label className="text-[12px] font-semibold text-muted-foreground">
                        Назва RU
                        <input
                            className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[13px]"
                            value={item.label?.ru || ""}
                            onChange={(e) => onChange({ ...item, label: { ...item.label, ru: e.target.value } })}
                        />
                    </label>
                    <label className="text-[12px] font-semibold text-muted-foreground md:col-span-2">
                        Посилання / сторінка
                        <div className="mt-1 flex flex-wrap gap-2">
                            <input
                                className="min-w-[180px] flex-1 rounded-lg border border-border px-3 py-2 text-[13px]"
                                value={item.link || ""}
                                onChange={(e) => onChange({ ...item, link: e.target.value })}
                                placeholder="/contacts або https://..."
                            />
                            <select
                                className="rounded-lg border border-border px-3 py-2 text-[13px]"
                                value=""
                                onChange={(e) => {
                                    if (!e.target.value) return;
                                    onChange({ ...item, link: e.target.value });
                                }}
                            >
                                <option value="">Сторінка сайту…</option>
                                {pages.map((p) => (
                                    <option key={p.slug} value={p.slug === "home" ? "/" : `/${p.slug}`}>
                                        {p.title?.ua || p.slug} ({p.slug === "home" ? "/" : `/${p.slug}`})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </label>
                </div>

                <div className="flex items-center gap-1">
                    {depth < 2 ? (
                        <button
                            type="button"
                            onClick={() => onAddChild(item.id)}
                            className="rounded-lg border border-border px-2 py-1.5 text-[12px] font-semibold hover:border-accent hover:text-accent"
                            title="Додати підменю"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    ) : null}
                    <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="rounded-lg border border-border px-2 py-1.5 text-muted-foreground hover:border-red-400 hover:text-red-600"
                        title="Видалити"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>

            {(item.children || []).length > 0 ? (
                <div className="mt-3 space-y-2 border-l-2 border-accent/20 pl-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Підменю</p>
                    {item.children.map((child) => (
                        <SortableRow
                            key={child.id}
                            item={child}
                            depth={depth + 1}
                            pages={pages}
                            onChange={(next) => {
                                const children = item.children.map((c) => (c.id === next.id ? next : c));
                                onChange({ ...item, children });
                            }}
                            onRemove={(id) => onChange({ ...item, children: item.children.filter((c) => c.id !== id) })}
                            onAddChild={() => {}}
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
}

function flattenIds(items) {
    const ids = [];
    for (const it of items || []) {
        ids.push(it.id);
        if (it.children?.length) ids.push(...flattenIds(it.children));
    }
    return ids;
}

function updateTree(items, id, updater) {
    return (items || []).map((it) => {
        if (it.id === id) return updater(it);
        if (it.children?.length) return { ...it, children: updateTree(it.children, id, updater) };
        return it;
    });
}

function removeFromTree(items, id) {
    return (items || [])
        .filter((it) => it.id !== id)
        .map((it) => ({ ...it, children: removeFromTree(it.children || [], id) }));
}

function addChildToTree(items, parentId) {
    return (items || []).map((it) => {
        if (it.id === parentId) {
            return { ...it, children: [...(it.children || []), emptyItem()] };
        }
        if (it.children?.length) return { ...it, children: addChildToTree(it.children, parentId) };
        return it;
    });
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
            setMenus(list.length ? list : [emptyMenu()]);
            setActiveId((prev) => prev || (list[0]?.id || null));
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
            toast.success("Меню збережено");
        } catch (err) {
            toast.error(apiErrorText(err));
        } finally {
            setSaving(false);
        }
    };

    if (!active) return null;

    return (
        <div className="space-y-5" data-testid="menu-builder">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-serif text-3xl font-medium tracking-tight">Конструктор меню</h1>
                    <p className="mt-1 text-[13.5px] text-muted-foreground">
                        Створюйте окремі меню, перетягуйте пункти, додавайте підменю. Поточне меню сайту не змінюється, поки не увімкнете нове.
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
                    <button
                        type="button"
                        disabled={saving}
                        onClick={save}
                        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-[13.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" /> {saving ? "Збереження…" : "Зберегти"}
                    </button>
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
                <div className="admin-card space-y-2 p-3">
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
                    <div className="admin-card grid gap-3 p-5 md:grid-cols-2">
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Назва меню UA
                            <input
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={active.name?.ua || ""}
                                onChange={(e) => patchActive({ name: { ...active.name, ua: e.target.value } })}
                            />
                        </label>
                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Назва меню RU
                            <input
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={active.name?.ru || ""}
                                onChange={(e) => patchActive({ name: { ...active.name, ru: e.target.value } })}
                            />
                        </label>

                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Зона розміщення
                            <select
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={active.zone || "header"}
                                onChange={(e) => patchActive({ zone: e.target.value })}
                            >
                                {ZONES.map((z) => (
                                    <option key={z.id} value={z.id}>{z.label}</option>
                                ))}
                            </select>
                        </label>

                        <label className="text-[12px] font-semibold text-muted-foreground">
                            Орієнтація
                            <select
                                className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                value={active.orientation || "horizontal"}
                                onChange={(e) => patchActive({ orientation: e.target.value })}
                            >
                                <option value="horizontal">Горизонтальна</option>
                                <option value="vertical">Вертикальна</option>
                            </select>
                        </label>

                        {active.zone === "free" ? (
                            <>
                                <label className="text-[12px] font-semibold text-muted-foreground">
                                    X (px)
                                    <input
                                        type="number"
                                        className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                        value={active.x ?? 24}
                                        onChange={(e) => patchActive({ x: Number(e.target.value) || 0 })}
                                    />
                                </label>
                                <label className="text-[12px] font-semibold text-muted-foreground">
                                    Y (px)
                                    <input
                                        type="number"
                                        className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-[14px]"
                                        value={active.y ?? 80}
                                        onChange={(e) => patchActive({ y: Number(e.target.value) || 0 })}
                                    />
                                </label>
                            </>
                        ) : null}

                        <label className="flex items-center gap-2 text-[13px] font-semibold md:col-span-2">
                            <input
                                type="checkbox"
                                checked={!!active.enabled}
                                onChange={(e) => patchActive({ enabled: e.target.checked })}
                            />
                            Увімкнути це меню на сайті (інакше лишається стандартне меню)
                        </label>
                        <label className="flex items-center gap-2 text-[13px] font-semibold md:col-span-2">
                            <input
                                type="checkbox"
                                checked={!!active.showTitle}
                                onChange={(e) => patchActive({ showTitle: e.target.checked })}
                            />
                            Показувати назву меню на сайті
                        </label>
                    </div>

                    {active.zone === "free" ? (
                        <div className="admin-card relative h-56 overflow-hidden bg-[linear-gradient(to_right,#eee_1px,transparent_1px),linear-gradient(to_bottom,#eee_1px,transparent_1px)] bg-[size:24px_24px] p-0">
                            <div
                                className="absolute cursor-move rounded-xl border-2 border-accent bg-white px-3 py-2 text-[13px] font-semibold shadow-lg"
                                style={{ left: active.x || 24, top: active.y || 80 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    const startX = e.clientX;
                                    const startY = e.clientY;
                                    const ox = active.x || 24;
                                    const oy = active.y || 80;
                                    const move = (ev) => {
                                        patchActive({
                                            x: Math.max(0, ox + ev.clientX - startX),
                                            y: Math.max(0, oy + ev.clientY - startY),
                                        });
                                    };
                                    const up = () => {
                                        window.removeEventListener("mousemove", move);
                                        window.removeEventListener("mouseup", up);
                                    };
                                    window.addEventListener("mousemove", move);
                                    window.addEventListener("mouseup", up);
                                }}
                            >
                                {active.name?.ua || "Меню"} · перетягніть
                            </div>
                        </div>
                    ) : null}

                    <div className="admin-card p-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-[15px] font-semibold">Пункти меню</p>
                            <button
                                type="button"
                                onClick={() => patchActive({ items: [...(active.items || []), emptyItem()] })}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12.5px] font-semibold hover:border-accent hover:text-accent"
                            >
                                <Plus className="h-3.5 w-3.5" /> Додати пункт
                            </button>
                        </div>

                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                            <SortableContext items={(active.items || []).map((i) => i.id)} strategy={verticalListSortingStrategy}>
                                {(active.items || []).length === 0 ? (
                                    <p className="py-8 text-center text-[13.5px] text-muted-foreground">
                                        Поки немає пунктів. Додайте сторінку або довільне посилання.
                                    </p>
                                ) : (
                                    active.items.map((item) => (
                                        <SortableRow
                                            key={item.id}
                                            item={item}
                                            depth={0}
                                            pages={pages}
                                            onChange={(next) =>
                                                patchActive({
                                                    items: (active.items || []).map((it) => (it.id === next.id ? next : it)),
                                                })
                                            }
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
