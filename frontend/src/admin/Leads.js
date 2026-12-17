import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
    AirVent,
    ArrowUpDown,
    Check,
    CheckSquare,
    ChevronDown,
    ClipboardCopy,
    Clock,
    Flame,
    Globe,
    LayoutGrid,
    List,
    MessageSquareText,
    Phone,
    Refrigerator,
    RotateCcw,
    Search,
    Sparkles,
    Square,
    Star,
    StickyNote,
    Trash2,
    Users,
    WashingMachine,
    Wrench,
    X,
} from "lucide-react";
import { toast } from "sonner";
import api, { apiErrorText } from "@/api";

const TABS = [
    { key: "all", label: "Усі" },
    { key: "new", label: "Нові" },
    { key: "urgent", label: "Термінові" },
    { key: "done", label: "Виконані" },
];

const REVIEW_FILTERS = [
    { key: "all", label: "Усі" },
    { key: "new", label: "На модерації" },
    { key: "published", label: "Опубліковані" },
];

const NOTES_STORAGE_KEY = "em_admin_lead_notes_v1";

function loadNotes() {
    try {
        const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveNotes(notes) {
    try {
        window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
        /* ignore storage quota */
    }
}

function detectAppliance(lead) {
    const text = `${lead?.appliance || ""} ${lead?.message || ""}`.toLowerCase();
    if (/холодильн|морозил|фреон|компресор|не морозить|холодильник|морозилка/.test(text)) {
        return { label: "Холодильник", icon: Refrigerator, tone: "bg-sky-50 text-sky-700 border-sky-200/70" };
    }
    if (/пральн|барабан|віджим|люк|злив|стиральн|машинка/.test(text)) {
        return { label: "Пральна машина", icon: WashingMachine, tone: "bg-blue-50 text-blue-700 border-blue-200/70" };
    }
    if (/кондиціонер|спліт|кондиционер|охолоджує/.test(text)) {
        return { label: "Кондиціонер", icon: AirVent, tone: "bg-cyan-50 text-cyan-700 border-cyan-200/70" };
    }
    if (/посудомийн|посудомоечн/.test(text)) {
        return { label: "Посудомийна", icon: Wrench, tone: "bg-violet-50 text-violet-700 border-violet-200/70" };
    }
    if (lead?.appliance) {
        return { label: lead.appliance, icon: Wrench, tone: "bg-slate-100 text-slate-700 border-slate-200/80" };
    }
    return null;
}

function isUrgentLead(lead) {
    if (lead?.status === "done") return false;
    const text = `${lead?.appliance || ""} ${lead?.message || ""}`.toLowerCase();
    return /термінов|срочн|сьогодні|сегодня|тече|протіка|затоплю|не морозить|не морозит|іскрить|искрит|дим|запах гару|аварійн/.test(text);
}

function formatRelativeTime(isoDate) {
    if (!isoDate) return "";
    const ts = new Date(isoDate).getTime();
    if (Number.isNaN(ts)) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "щойно";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} хв тому`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} год тому`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay} дн тому`;
    return new Date(isoDate).toLocaleDateString("uk-UA");
}

function copyText(text, successMsg = "Скопійовано") {
    if (!text) return;
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(
            () => toast.success(successMsg),
            () => toast.info(text)
        );
    } else {
        toast.info(text);
    }
}

function buildMasterSummary(lead, note = "") {
    const lines = [
        `Заявка: ${lead.name || "Клієнт"}`,
        `Телефон: ${lead.phone || ""}`,
        lead.appliance ? `Техніка: ${lead.appliance}` : null,
        lead.message ? `Опис: ${lead.message}` : null,
        note ? `Нотатка: ${note}` : null,
    ].filter(Boolean);
    return lines.join("\n");
}

function Tile({ children, className = "", delay = 0, testid }) {
    return (
        <div
            className={`em-an-tile relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 shadow-[0_10px_40px_rgba(15,23,42,0.06)] backdrop-blur transition-all duration-500 hover:shadow-[0_16px_48px_rgba(15,23,42,0.09)] ${className}`}
            style={{ animationDelay: `${delay}ms` }}
            data-testid={testid}
        >
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-transparent to-sky-50/70" />
            <div className="relative">{children}</div>
        </div>
    );
}

function Metric({ icon: Icon, label, value, hint, accent = "#0ea5e9", delay = 0, testid }) {
    return (
        <Tile className="p-4 hover:-translate-y-0.5" delay={delay} testid={testid}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
                    <p className="mt-2 text-[1.55rem] font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
                    {hint ? <p className="mt-1 text-[12px] text-slate-500">{hint}</p> : null}
                </div>
                <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{
                        background: `linear-gradient(135deg, ${accent}, ${accent}bb)`,
                        boxShadow: `0 12px 28px ${accent}33`,
                    }}
                >
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </Tile>
    );
}

function LeadsList() {
    const qc = useQueryClient();
    const [tab, setTab] = useState("all");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [viewMode, setViewMode] = useState("cards");
    const [selectedIds, setSelectedIds] = useState([]);
    const [expandedIds, setExpandedIds] = useState({});
    const [notes, setNotes] = useState(loadNotes);
    const [bulkBusy, setBulkBusy] = useState(false);

    useEffect(() => {
        saveNotes(notes);
    }, [notes]);

    const { data: leads = [], isFetching } = useQuery({
        queryKey: ["leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
        refetchInterval: 30_000,
    });

    const setStatus = useMutation({
        mutationFn: ({ id, status }) => api.put(`/admin/leads/${id}`, { status }),
        onSuccess: (_, vars) => {
            toast.success(vars.status === "done" ? "Заявку позначено як виконану" : "Заявку повернуто в нові");
            qc.invalidateQueries({ queryKey: ["leads"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/leads/${id}`),
        onSuccess: (_, id) => {
            toast.success("Заявку видалено");
            setSelectedIds((prev) => prev.filter((x) => x !== id));
            qc.invalidateQueries({ queryKey: ["leads"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const newCount = useMemo(() => leads.filter((l) => l.status === "new").length, [leads]);
    const urgentCount = useMemo(() => leads.filter((l) => isUrgentLead(l)).length, [leads]);
    const doneCount = useMemo(() => leads.filter((l) => l.status === "done").length, [leads]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const base = leads.filter((lead) => {
            if (tab === "new" && lead.status !== "new") return false;
            if (tab === "done" && lead.status !== "done") return false;
            if (tab === "urgent" && !isUrgentLead(lead)) return false;

            if (!q) return true;
            const note = notes[lead.id] || "";
            const haystack = `${lead.name || ""} ${lead.phone || ""} ${lead.appliance || ""} ${lead.message || ""} ${note}`.toLowerCase();
            return haystack.includes(q);
        });

        const sorted = [...base];
        if (sortBy === "oldest") {
            sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        } else if (sortBy === "status") {
            sorted.sort((a, b) => (a.status === b.status ? new Date(b.created_at) - new Date(a.created_at) : a.status === "new" ? -1 : 1));
        } else if (sortBy === "urgent") {
            sorted.sort((a, b) => {
                const ua = isUrgentLead(a) ? 1 : 0;
                const ub = isUrgentLead(b) ? 1 : 0;
                if (ua !== ub) return ub - ua;
                return new Date(b.created_at) - new Date(a.created_at);
            });
        } else {
            sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        return sorted;
    }, [leads, tab, search, sortBy, notes]);

    const allVisibleSelected = filtered.length > 0 && filtered.every((l) => selectedIds.includes(l.id));

    const toggleSelectOne = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const toggleSelectAllVisible = () => {
        if (allVisibleSelected) {
            const visibleSet = new Set(filtered.map((l) => l.id));
            setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
        } else {
            const merged = new Set([...selectedIds, ...filtered.map((l) => l.id)]);
            setSelectedIds(Array.from(merged));
        }
    };

    const toggleExpanded = (id) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleBulkMarkDone = async () => {
        if (!selectedIds.length) return;
        setBulkBusy(true);
        try {
            await Promise.all(selectedIds.map((id) => api.put(`/admin/leads/${id}`, { status: "done" })));
            toast.success(`Оновлено заявок: ${selectedIds.length}`);
            setSelectedIds([]);
            qc.invalidateQueries({ queryKey: ["leads"] });
        } catch (e) {
            toast.error(apiErrorText(e));
        } finally {
            setBulkBusy(false);
        }
    };

    const handleBulkDelete = async () => {
        if (!selectedIds.length) return;
        setBulkBusy(true);
        try {
            await Promise.all(selectedIds.map((id) => api.delete(`/admin/leads/${id}`)));
            toast.success(`Видалено заявок: ${selectedIds.length}`);
            setSelectedIds([]);
            qc.invalidateQueries({ queryKey: ["leads"] });
        } catch (e) {
            toast.error(apiErrorText(e));
        } finally {
            setBulkBusy(false);
        }
    };

    const tabCount = (key) => {
        if (key === "new") return newCount;
        if (key === "urgent") return urgentCount;
        if (key === "done") return doneCount;
        return leads.length;
    };

    return (
        <>
            <Tile className="p-4" delay={90}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5" data-testid="leads-filter">
                        {TABS.map((t) => {
                            const active = tab === t.key;
                            const count = tabCount(t.key);
                            return (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setTab(t.key)}
                                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                                        active
                                            ? "bg-slate-900 text-white shadow-sm"
                                            : "border border-slate-200/80 bg-white text-slate-600 hover:border-sky-300 hover:text-slate-900"
                                    }`}
                                    data-testid={`leads-filter-${t.key}`}
                                >
                                    {t.key === "urgent" ? <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" /> : null}
                                    <span>{t.label}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                                            active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative min-w-[220px] flex-1 sm:w-64">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Пошук: ім'я, телефон, поломка..."
                                className="h-9 w-full rounded-xl border border-slate-200 bg-white/90 pl-9 pr-8 text-[13px] text-slate-800 outline-none transition-colors focus:border-sky-400"
                                data-testid="leads-search-input"
                            />
                            {search ? (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-700"
                                    aria-label="Очистити пошук"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            ) : null}
                        </div>

                        <div className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-2.5 text-[12.5px]">
                            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="cursor-pointer bg-transparent font-medium text-slate-700 outline-none"
                                aria-label="Сортування заявок"
                                data-testid="leads-sort-select"
                            >
                                <option value="newest">Спочатку нові</option>
                                <option value="urgent">Спочатку термінові</option>
                                <option value="status">Спочатку в роботі/нові</option>
                                <option value="oldest">Спочатку старі</option>
                            </select>
                        </div>

                        <div className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white/90 p-0.5" role="group" aria-label="Вид списку">
                            <button
                                type="button"
                                onClick={() => setViewMode("cards")}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                    viewMode === "cards" ? "bg-sky-50 text-sky-600 shadow-2xs" : "text-slate-400 hover:text-slate-700"
                                }`}
                                title="Картки"
                                aria-label="Картки"
                                data-testid="leads-view-cards"
                            >
                                <LayoutGrid className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("compact")}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                    viewMode === "compact" ? "bg-sky-50 text-sky-600 shadow-2xs" : "text-slate-400 hover:text-slate-700"
                                }`}
                                title="Компактний список"
                                aria-label="Компактний список"
                                data-testid="leads-view-compact"
                            >
                                <List className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[12px] text-slate-500">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleSelectAllVisible}
                            className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-sky-600"
                            data-testid="leads-select-all"
                        >
                            {allVisibleSelected ? (
                                <CheckSquare className="h-4 w-4 text-sky-600" />
                            ) : (
                                <Square className="h-4 w-4 text-slate-400" />
                            )}
                            <span>Вибрати видимі ({filtered.length})</span>
                        </button>
                        {isFetching ? <span className="text-[11.5px] text-sky-600">Оновлення списку...</span> : null}
                    </div>

                    {selectedIds.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2" data-testid="leads-bulk-bar">
                            <span className="font-semibold text-slate-800">Вибрано: {selectedIds.length}</span>
                            <button
                                type="button"
                                disabled={bulkBusy}
                                onClick={handleBulkMarkDone}
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                data-testid="leads-bulk-done"
                            >
                                <Check className="h-3.5 w-3.5" />
                                Виконано
                            </button>
                            <button
                                type="button"
                                disabled={bulkBusy}
                                onClick={handleBulkDelete}
                                className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                                data-testid="leads-bulk-delete"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Видалити
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedIds([])}
                                className="rounded-full px-2.5 py-1 text-[12px] text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                                Зняти вибір
                            </button>
                        </div>
                    ) : (
                        <span>Показано: {filtered.length} із {leads.length}</span>
                    )}
                </div>
            </Tile>

            <div className={viewMode === "compact" ? "space-y-2.5" : "space-y-3.5"} data-testid="leads-list">
                {filtered.length === 0 ? (
                    <Tile className="p-10 text-center" delay={120}>
                        <p className="text-[14px] font-medium text-slate-600">
                            {search || tab !== "all"
                                ? "За обраними фільтрами або запитом заявок не знайдено."
                                : "Заявок ще немає. Вони з'являться тут після заповнення форми на сайті."}
                        </p>
                        {search || tab !== "all" ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setTab("all");
                                }}
                                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[12.5px] font-semibold text-slate-700 hover:border-sky-300 hover:text-sky-600"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Скинути фільтри
                            </button>
                        ) : null}
                    </Tile>
                ) : (
                    <AnimatePresence initial={false} mode="popLayout">
                        {filtered.map((lead) => {
                            const isNew = lead.status === "new";
                            const urgent = isUrgentLead(lead);
                            const applianceInfo = detectAppliance(lead);
                            const ApplianceIcon = applianceInfo?.icon || Wrench;
                            const isSelected = selectedIds.includes(lead.id);
                            const isExpanded = Boolean(expandedIds[lead.id]);
                            const leadNote = notes[lead.id] || "";
                            const cleanPhone = (lead.phone || "").replace(/[^\d+]/g, "");

                            return (
                                <motion.div
                                    key={lead.id}
                                    layout="position"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.22 }}
                                    className={`relative overflow-hidden rounded-[22px] border bg-white/90 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur transition-all hover:shadow-[0_14px_42px_rgba(15,23,42,0.08)] ${
                                        isSelected
                                            ? "border-sky-400 ring-2 ring-sky-400/20"
                                            : isNew
                                            ? "border-slate-200/90"
                                            : "border-slate-200/70 opacity-90 hover:opacity-100"
                                    } ${viewMode === "compact" ? "p-3.5" : "p-5"}`}
                                    data-testid={`lead-row-${lead.id}`}
                                >
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-transparent to-sky-50/60" />

                                    <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                        <div className="flex min-w-0 flex-1 items-start gap-3">
                                            <button
                                                type="button"
                                                onClick={() => toggleSelectOne(lead.id)}
                                                className="mt-1 shrink-0 rounded-md text-slate-400 transition-colors hover:text-sky-600"
                                                aria-label="Вибрати заявку"
                                                data-testid={`lead-select-${lead.id}`}
                                            >
                                                {isSelected ? (
                                                    <CheckSquare className="h-4 w-4 text-sky-600" />
                                                ) : (
                                                    <Square className="h-4 w-4" />
                                                )}
                                            </button>

                                            <span
                                                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-violet-100 text-sky-700`}
                                            >
                                                <ApplianceIcon className="h-5 w-5" />
                                                {isNew ? (
                                                    <span
                                                        className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white ${
                                                            urgent ? "bg-amber-500" : "bg-emerald-500"
                                                        }`}
                                                    />
                                                ) : null}
                                            </span>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-[15px] font-semibold text-slate-900" data-testid={`lead-name-${lead.id}`}>
                                                        {lead.name}
                                                    </p>

                                                    {isNew ? (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-bold text-sky-700"
                                                            data-testid={`lead-badge-new-${lead.id}`}
                                                        >
                                                            нова
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700"
                                                            data-testid={`lead-badge-done-${lead.id}`}
                                                        >
                                                            <Check className="h-3 w-3" />
                                                            виконана
                                                        </span>
                                                    )}

                                                    {urgent ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700">
                                                            <Flame className="h-3 w-3" />
                                                            терміново
                                                        </span>
                                                    ) : null}

                                                    {applianceInfo ? (
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${applianceInfo.tone}`}
                                                            data-testid={`lead-appliance-${lead.id}`}
                                                        >
                                                            {applianceInfo.label}
                                                        </span>
                                                    ) : null}

                                                    {leadNote ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10.5px] font-semibold text-violet-700">
                                                            <StickyNote className="h-3 w-3" />
                                                            є нотатка
                                                        </span>
                                                    ) : null}
                                                </div>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <a
                                                        href={`tel:${cleanPhone}`}
                                                        className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[13.5px] font-semibold text-sky-700 transition-colors hover:bg-sky-100"
                                                        data-testid={`lead-phone-${lead.id}`}
                                                    >
                                                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {lead.phone}
                                                    </a>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(lead.phone, `Номер ${lead.phone} скопійовано`)}
                                                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-slate-600 transition-colors hover:border-sky-300 hover:text-slate-900"
                                                        title="Скопіювати номер"
                                                        data-testid={`lead-copy-phone-${lead.id}`}
                                                    >
                                                        <ClipboardCopy className="h-3 w-3" />
                                                        Копіювати
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(buildMasterSummary(lead, leadNote), "Зведення для майстра скопійовано")}
                                                        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-slate-600 transition-colors hover:border-sky-300 hover:text-slate-900"
                                                        title="Скопіювати дані заявки для майстра"
                                                    >
                                                        <Sparkles className="h-3 w-3 text-sky-500" />
                                                        Для майстра
                                                    </button>
                                                </div>

                                                {lead.message ? (
                                                    <p
                                                        className={`mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-slate-700 ${
                                                            viewMode === "compact" && !isExpanded ? "line-clamp-1" : ""
                                                        }`}
                                                        data-testid={`lead-message-${lead.id}`}
                                                    >
                                                        {lead.message}
                                                    </p>
                                                ) : null}

                                                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-slate-500" data-testid={`lead-date-${lead.id}`}>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {new Date(lead.created_at).toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" })}
                                                    </span>
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                                                        {formatRelativeTime(lead.created_at)}
                                                    </span>
                                                </div>

                                                {isExpanded ? (
                                                    <div className="mt-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3">
                                                        <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">
                                                            <MessageSquareText className="h-3.5 w-3.5 text-sky-600" />
                                                            Нотатка диспетчера / майстра (зберігається в браузері)
                                                        </label>
                                                        <textarea
                                                            rows={2}
                                                            value={leadNote}
                                                            onChange={(e) =>
                                                                setNotes((prev) => ({
                                                                    ...prev,
                                                                    [lead.id]: e.target.value,
                                                                }))
                                                            }
                                                            placeholder="Наприклад: передзвонити після 14:00, потрібна деталь або виїзд на Оболонь..."
                                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-sky-400"
                                                        />
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center justify-end gap-2 pl-7 md:pl-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleExpanded(lead.id)}
                                                className={`inline-flex h-9 items-center gap-1 rounded-full border px-3 text-[12.5px] font-medium transition-colors ${
                                                    isExpanded
                                                        ? "border-sky-300 bg-sky-50 text-sky-700"
                                                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                                                }`}
                                                title="Нотатки та деталі"
                                            >
                                                <span>Нотатка</span>
                                                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                            </button>

                                            {isNew ? (
                                                <button
                                                    type="button"
                                                    disabled={setStatus.isPending}
                                                    onClick={() => setStatus.mutate({ id: lead.id, status: "done" })}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 disabled:opacity-50"
                                                    data-testid={`lead-mark-done-${lead.id}`}
                                                >
                                                    <Check className="h-4 w-4" aria-hidden="true" />
                                                    Виконано
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled={setStatus.isPending}
                                                    onClick={() => setStatus.mutate({ id: lead.id, status: "new" })}
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700 disabled:opacity-50"
                                                    data-testid={`lead-mark-new-${lead.id}`}
                                                >
                                                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                                    В нові
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                disabled={remove.isPending}
                                                onClick={() => remove.mutate(lead.id)}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                                                aria-label="Видалити заявку"
                                                data-testid={`lead-delete-${lead.id}`}
                                            >
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </div>
        </>
    );
}

function ReviewsList() {
    const qc = useQueryClient();
    const [filter, setFilter] = useState("all");
    const [query, setQuery] = useState("");

    const { data: subs = [] } = useQuery({
        queryKey: ["review-submissions"],
        queryFn: async () => (await api.get("/admin/review-submissions")).data,
    });

    const publish = useMutation({
        mutationFn: (id) => api.post(`/admin/review-submissions/${id}/publish`),
        onSuccess: () => {
            toast.success("Відгук опубліковано на сторінці /reviews");
            qc.invalidateQueries({ queryKey: ["review-submissions"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const remove = useMutation({
        mutationFn: (id) => api.delete(`/admin/review-submissions/${id}`),
        onSuccess: () => {
            toast.success("Відгук видалено");
            qc.invalidateQueries({ queryKey: ["review-submissions"] });
        },
        onError: (e) => toast.error(apiErrorText(e)),
    });

    const visibleSubs = useMemo(() => {
        const q = query.trim().toLowerCase();
        return subs.filter((r) => {
            if (filter === "new" && r.status === "published") return false;
            if (filter === "published" && r.status !== "published") return false;
            if (!q) return true;
            return `${r.name || ""} ${r.text || ""}`.toLowerCase().includes(q);
        });
    }, [subs, filter, query]);

    return (
        <>
            <Tile className="p-4" delay={90}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                        {REVIEW_FILTERS.map((f) => (
                            <button
                                key={f.key}
                                type="button"
                                onClick={() => setFilter(f.key)}
                                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                                    filter === f.key
                                        ? "bg-slate-900 text-white shadow-sm"
                                        : "border border-slate-200/80 bg-white text-slate-600 hover:border-sky-300 hover:text-slate-900"
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <div className="relative sm:w-64">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Пошук у відгуках..."
                            className="h-9 w-full rounded-xl border border-slate-200 bg-white/90 pl-9 pr-3 text-[13px] text-slate-800 outline-none focus:border-sky-400"
                        />
                    </div>
                </div>
            </Tile>

            <div className="space-y-3.5" data-testid="reviews-list">
                {visibleSubs.length === 0 ? (
                    <Tile className="p-10 text-center" delay={120}>
                        <p className="text-[13.5px] text-slate-500">
                            Нових відгуків немає. Форма «Залишити відгук» — на сторінці /reviews.
                        </p>
                    </Tile>
                ) : (
                    visibleSubs.map((r) => (
                        <div
                            key={r.id}
                            className="relative overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur transition-all hover:shadow-[0_14px_42px_rgba(15,23,42,0.08)]"
                            data-testid={`review-row-${r.id}`}
                        >
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-transparent to-sky-50/60" />
                            <div className="relative flex flex-wrap items-start justify-between gap-4">
                                <div className="max-w-2xl">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-[15px] font-semibold text-slate-900" data-testid={`review-sub-name-${r.id}`}>
                                            {r.name}
                                        </p>
                                        {r.rating ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                {r.rating} / 5
                                            </span>
                                        ) : null}
                                        {r.status === "published" ? (
                                            <span
                                                className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700"
                                                data-testid={`review-sub-badge-${r.id}`}
                                            >
                                                опубліковано
                                            </span>
                                        ) : (
                                            <span
                                                className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700"
                                                data-testid={`review-sub-badge-${r.id}`}
                                            >
                                                на модерації
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-700" data-testid={`review-sub-text-${r.id}`}>
                                        {r.text}
                                    </p>
                                    <p className="mt-2.5 text-[12px] text-slate-500">
                                        {new Date(r.created_at).toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" })}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {r.status !== "published" ? (
                                        <button
                                            type="button"
                                            disabled={publish.isPending}
                                            onClick={() => publish.mutate(r.id)}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:opacity-50"
                                            data-testid={`review-sub-publish-${r.id}`}
                                        >
                                            <Globe className="h-4 w-4" aria-hidden="true" />
                                            Опублікувати
                                        </button>
                                    ) : null}
                                    <button
                                        type="button"
                                        disabled={remove.isPending}
                                        onClick={() => remove.mutate(r.id)}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                                        aria-label="Видалити відгук"
                                        data-testid={`review-sub-delete-${r.id}`}
                                    >
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}

export default function Leads() {
    const [view, setView] = useState("leads");
    const { data: leads = [] } = useQuery({
        queryKey: ["leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
    });
    const { data: subs = [] } = useQuery({
        queryKey: ["review-submissions"],
        queryFn: async () => (await api.get("/admin/review-submissions")).data,
    });

    const newLeads = leads.filter((l) => l.status === "new").length;
    const urgentLeads = leads.filter((l) => isUrgentLead(l)).length;
    const pendingReviews = subs.filter((s) => s.status === "new").length;

    return (
        <div className="relative space-y-6" data-testid="admin-leads-page">
            <style>{`
                @keyframes emAnIn {
                    from { opacity: 0; transform: translateY(12px) scale(.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .em-an-tile { animation: emAnIn .55s cubic-bezier(.22,1,.36,1) both; }
                @keyframes emAnSoft {
                    0%,100% { transform: translate(0,0); }
                    50% { transform: translate(10px,-8px); }
                }
                .em-an-blob { animation: emAnSoft 11s ease-in-out infinite; }
            `}</style>

            <div className="pointer-events-none absolute -left-16 -top-8 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl em-an-blob" />
            <div className="pointer-events-none absolute right-0 top-16 h-64 w-64 rounded-full bg-violet-200/30 blur-3xl em-an-blob" style={{ animationDelay: "1.6s" }} />

            <div className="relative flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-600 shadow-sm">
                        <Sparkles className="h-3.5 w-3.5" />
                        Service requests · Europe/Kyiv
                    </div>
                    <h1 className="font-serif text-4xl font-medium tracking-tight text-slate-900 md:text-[2.75rem]">
                        {view === "leads" ? "Заявки на ремонт" : "Відгуки на модерації"}
                    </h1>
                    <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">
                        Вхідні звернення клієнтів, термінові виклики майстра, нотатки диспетчера та модерація відгуків з сайту.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex gap-1 rounded-full border border-slate-200 bg-white/90 p-1 shadow-sm" data-testid="leads-view-switch">
                        {[
                            { key: "leads", label: "Заявки", badge: newLeads },
                            { key: "reviews", label: "Відгуки", badge: pendingReviews },
                        ].map((v) => (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => setView(v.key)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-all ${
                                    view === v.key
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                                data-testid={`view-tab-${v.key}`}
                            >
                                <span>{v.label}</span>
                                {v.badge > 0 ? (
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                                            view === v.key ? "bg-white/20 text-white" : "bg-sky-50 text-sky-700"
                                        }`}
                                    >
                                        {v.badge}
                                    </span>
                                ) : null}
                            </button>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-[12px] text-slate-600 shadow-sm">
                        <div className="flex items-center gap-2 font-semibold text-emerald-600">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.15)]" />
                            Нових · {newLeads}
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-4" data-testid="admin-stats-row">
                <Metric
                    icon={Users}
                    label="Всього заявок"
                    value={leads.length}
                    hint={`${newLeads} нових у черзі`}
                    accent="#0ea5e9"
                    delay={0}
                    testid="stat-total-leads"
                />
                <Metric
                    icon={Flame}
                    label="Термінові"
                    value={urgentLeads}
                    hint={urgentLeads ? "потребують швидкого дзвінка" : "термінових немає"}
                    accent="#f59e0b"
                    delay={40}
                    testid="stat-urgent-leads"
                />
                <Metric
                    icon={Check}
                    label="Виконано"
                    value={leads.filter((l) => l.status === "done").length}
                    hint="закриті заявки клієнтів"
                    accent="#10b981"
                    delay={80}
                    testid="stat-done-leads"
                />
                <Metric
                    icon={Star}
                    label="Відгуки · модерація"
                    value={pendingReviews}
                    hint={`всього надійшло: ${subs.length}`}
                    accent="#8b5cf6"
                    delay={120}
                    testid="stat-pending-reviews"
                />
            </div>

            {view === "leads" ? <LeadsList /> : <ReviewsList />}
        </div>
    );
}
