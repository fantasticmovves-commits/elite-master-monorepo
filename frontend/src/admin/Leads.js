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
        return { label: "Холодильник", icon: Refrigerator, tone: "bg-sky-500/10 text-sky-700 border-sky-500/20" };
    }
    if (/пральн|барабан|віджим|люк|злив|стиральн|машинка/.test(text)) {
        return { label: "Пральна машина", icon: WashingMachine, tone: "bg-blue-500/10 text-blue-700 border-blue-500/20" };
    }
    if (/кондиціонер|спліт|кондиционер|охолоджує/.test(text)) {
        return { label: "Кондиціонер", icon: AirVent, tone: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20" };
    }
    if (/посудомийн|посудомоечн/.test(text)) {
        return { label: "Посудомийна", icon: Wrench, tone: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20" };
    }
    if (lead?.appliance) {
        return { label: lead.appliance, icon: Wrench, tone: "bg-slate-500/10 text-slate-700 border-slate-500/20" };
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

function LeadsList() {
    const qc = useQueryClient();
    const [tab, setTab] = useState("all");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("newest"); // newest | urgent | oldest | status
    const [viewMode, setViewMode] = useState("cards"); // cards | compact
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
            {/* Панель пошуку, фільтрів і керування виглядом */}
            <div className="mt-6 rounded-2xl border border-white/70 bg-white/85 p-3.5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-md">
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
                                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all ${
                                        active
                                            ? "bg-[#0A44CA] text-white shadow-[0_4px_14px_rgba(10,68,202,0.28)]"
                                            : "bg-[#F4F5F7]/80 text-muted-foreground hover:bg-[#EAECEF] hover:text-foreground"
                                    }`}
                                    data-testid={`leads-filter-${t.key}`}
                                >
                                    {t.key === "urgent" ? <Flame className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                                    <span>{t.label}</span>
                                    <span
                                        className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                                            active ? "bg-white/20 text-white" : "bg-white text-foreground/80 shadow-2xs"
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
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Пошук: ім'я, телефон, поломка..."
                                className="h-9 w-full rounded-xl border border-border/70 bg-[#F8F9FB] pl-9 pr-8 text-[13px] text-foreground outline-none transition-colors focus:border-[#0A44CA] focus:bg-white"
                                data-testid="leads-search-input"
                            />
                            {search ? (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted-foreground hover:text-foreground"
                                    aria-label="Очистити пошук"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            ) : null}
                        </div>

                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-[#F8F9FB] px-2.5 h-9 text-[12.5px]">
                            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="bg-transparent font-medium text-foreground outline-none cursor-pointer"
                                aria-label="Сортування заявок"
                                data-testid="leads-sort-select"
                            >
                                <option value="newest">Спочатку нові</option>
                                <option value="urgent">Спочатку термінові</option>
                                <option value="status">Спочатку в роботі/нові</option>
                                <option value="oldest">Спочатку старі</option>
                            </select>
                        </div>

                        <div className="inline-flex items-center rounded-xl border border-border/70 bg-[#F8F9FB] p-0.5 h-9" role="group" aria-label="Вид списку">
                            <button
                                type="button"
                                onClick={() => setViewMode("cards")}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                                    viewMode === "cards" ? "bg-white text-[#0A44CA] shadow-2xs" : "text-muted-foreground hover:text-foreground"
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
                                    viewMode === "compact" ? "bg-white text-[#0A44CA] shadow-2xs" : "text-muted-foreground hover:text-foreground"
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

                {/* Рядок масового виділення або статус оновлення */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5 text-[12px] text-muted-foreground">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleSelectAllVisible}
                            className="inline-flex items-center gap-1.5 font-medium text-foreground/80 hover:text-foreground"
                            data-testid="leads-select-all"
                        >
                            {allVisibleSelected ? (
                                <CheckSquare className="h-4 w-4 text-[#0A44CA]" />
                            ) : (
                                <Square className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span>Вибрати видимі ({filtered.length})</span>
                        </button>
                        {isFetching ? <span className="text-[11.5px] text-[#0A44CA]">Оновлення списку...</span> : null}
                    </div>

                    {selectedIds.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2" data-testid="leads-bulk-bar">
                            <span className="font-semibold text-foreground">Вибрано: {selectedIds.length}</span>
                            <button
                                type="button"
                                disabled={bulkBusy}
                                onClick={handleBulkMarkDone}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                data-testid="leads-bulk-done"
                            >
                                <Check className="h-3.5 w-3.5" />
                                Виконано
                            </button>
                            <button
                                type="button"
                                disabled={bulkBusy}
                                onClick={handleBulkDelete}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                                data-testid="leads-bulk-delete"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Видалити
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedIds([])}
                                className="rounded-lg px-2 py-1 text-[12px] text-muted-foreground hover:bg-black/5 hover:text-foreground"
                            >
                                Зняти вибір
                            </button>
                        </div>
                    ) : (
                        <span>Показано: {filtered.length} із {leads.length}</span>
                    )}
                </div>
            </div>

            {/* Список заявок */}
            <div className={`mt-5 ${viewMode === "compact" ? "space-y-2" : "space-y-3.5"}`} data-testid="leads-list">
                {filtered.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-white/90 p-12 text-center">
                        <p className="text-[15px] font-medium text-foreground/80">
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
                                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 text-[12.5px] font-semibold text-foreground hover:border-[#0A44CA] hover:text-[#0A44CA]"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Скинути фільтри
                            </button>
                        ) : null}
                    </div>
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
                                    className={`group relative overflow-hidden rounded-2xl border transition-all ${
                                        isSelected
                                            ? "border-[#0A44CA] bg-[#F4F8FF]/95 shadow-[0_10px_28px_rgba(10,68,202,0.12)]"
                                            : isNew
                                            ? "border-[#0A44CA]/30 bg-white/95 shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:border-[#0A44CA]/55 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]"
                                            : "border-border/70 bg-white/80 opacity-90 hover:bg-white hover:opacity-100"
                                    } ${viewMode === "compact" ? "p-3.5" : "p-5"}`}
                                    data-testid={`lead-row-${lead.id}`}
                                >
                                    {/* Ліва акцентна смуга */}
                                    <span
                                        className={`pointer-events-none absolute inset-y-0 left-0 w-1 ${
                                            urgent ? "bg-amber-500" : isNew ? "bg-[#0A44CA]" : "bg-emerald-500/70"
                                        }`}
                                        aria-hidden="true"
                                    />

                                    <div className="flex flex-col gap-4 pl-2 md:flex-row md:items-start md:justify-between">
                                        <div className="flex items-start gap-3 min-w-0 flex-1">
                                            <button
                                                type="button"
                                                onClick={() => toggleSelectOne(lead.id)}
                                                className="mt-1 shrink-0 rounded-md text-muted-foreground transition-colors hover:text-[#0A44CA]"
                                                aria-label="Вибрати заявку"
                                                data-testid={`lead-select-${lead.id}`}
                                            >
                                                {isSelected ? (
                                                    <CheckSquare className="h-4 w-4 text-[#0A44CA]" />
                                                ) : (
                                                    <Square className="h-4 w-4" />
                                                )}
                                            </button>

                                            <div className="min-w-0 flex-1">
                                                {/* Шапка картки: Ім'я + статуси + прилад + час */}
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-[16px] font-semibold text-foreground" data-testid={`lead-name-${lead.id}`}>
                                                        {lead.name}
                                                    </p>

                                                    {isNew ? (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-full bg-[#0A44CA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0A44CA]"
                                                            data-testid={`lead-badge-new-${lead.id}`}
                                                        >
                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#0A44CA] animate-pulse" />
                                                            нова
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700"
                                                            data-testid={`lead-badge-done-${lead.id}`}
                                                        >
                                                            <Check className="h-3 w-3" />
                                                            виконана
                                                        </span>
                                                    )}

                                                    {urgent ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                                            <Flame className="h-3 w-3 text-amber-600" />
                                                            терміново
                                                        </span>
                                                    ) : null}

                                                    {applianceInfo ? (
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${applianceInfo.tone}`}
                                                            data-testid={`lead-appliance-${lead.id}`}
                                                        >
                                                            <ApplianceIcon className="h-3 w-3" aria-hidden="true" />
                                                            {applianceInfo.label}
                                                        </span>
                                                    ) : null}

                                                    {leadNote ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                                                            <StickyNote className="h-3 w-3" />
                                                            є нотатка
                                                        </span>
                                                    ) : null}
                                                </div>

                                                {/* Телефон + швидке копіювання */}
                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <a
                                                        href={`tel:${cleanPhone}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A44CA]/8 px-2.5 py-1 text-[14.5px] font-bold text-[#0A44CA] transition-colors hover:bg-[#0A44CA]/15"
                                                        data-testid={`lead-phone-${lead.id}`}
                                                    >
                                                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {lead.phone}
                                                    </a>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(lead.phone, `Номер ${lead.phone} скопійовано`)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-white px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:border-[#0A44CA]/40 hover:text-foreground"
                                                        title="Скопіювати номер"
                                                        data-testid={`lead-copy-phone-${lead.id}`}
                                                    >
                                                        <ClipboardCopy className="h-3 w-3" />
                                                        Копіювати
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(buildMasterSummary(lead, leadNote), "Зведення для майстра скопійовано")}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-white px-2.5 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:border-[#0A44CA]/40 hover:text-foreground"
                                                        title="Скопіювати дані заявки для майстра"
                                                    >
                                                        <Sparkles className="h-3 w-3 text-amber-500" />
                                                        Для майстра
                                                    </button>
                                                </div>

                                                {/* Опис поломки */}
                                                {lead.message ? (
                                                    <p
                                                        className={`mt-2.5 max-w-2xl text-[14px] leading-relaxed text-foreground/85 ${
                                                            viewMode === "compact" && !isExpanded ? "line-clamp-1" : ""
                                                        }`}
                                                        data-testid={`lead-message-${lead.id}`}
                                                    >
                                                        {lead.message}
                                                    </p>
                                                ) : null}

                                                {/* Дата й час */}
                                                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground" data-testid={`lead-date-${lead.id}`}>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {new Date(lead.created_at).toLocaleString("uk-UA")}
                                                    </span>
                                                    <span className="rounded-md bg-[#F4F5F7] px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                                        {formatRelativeTime(lead.created_at)}
                                                    </span>
                                                </div>

                                                {/* Розкривна панель нотатки диспетчера */}
                                                {isExpanded ? (
                                                    <div className="mt-3.5 rounded-xl border border-border/70 bg-[#F8F9FB] p-3">
                                                        <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-foreground/80">
                                                            <MessageSquareText className="h-3.5 w-3.5 text-[#0A44CA]" />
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
                                                            className="w-full rounded-lg border border-border bg-white px-3 py-2 text-[13px] text-foreground outline-none focus:border-[#0A44CA]"
                                                        />
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>

                                        {/* Кнопки дій справа */}
                                        <div className="flex shrink-0 items-center justify-end gap-2 pl-7 md:pl-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleExpanded(lead.id)}
                                                className={`inline-flex h-9 items-center gap-1 rounded-full border px-3 text-[12.5px] font-medium transition-colors ${
                                                    isExpanded
                                                        ? "border-[#0A44CA] bg-[#0A44CA]/10 text-[#0A44CA]"
                                                        : "border-border bg-white text-muted-foreground hover:border-foreground/30 hover:text-foreground"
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
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(5,150,105,0.22)] transition-all hover:bg-emerald-700 disabled:opacity-50"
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
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-foreground transition-colors hover:border-[#0A44CA] hover:text-[#0A44CA] disabled:opacity-50"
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
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/70 bg-white/85 p-3.5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    {REVIEW_FILTERS.map((f) => (
                        <button
                            key={f.key}
                            type="button"
                            onClick={() => setFilter(f.key)}
                            className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all ${
                                filter === f.key
                                    ? "bg-[#0A44CA] text-white shadow-[0_4px_14px_rgba(10,68,202,0.25)]"
                                    : "bg-[#F4F5F7]/80 text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                <div className="relative sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Пошук у відгуках..."
                        className="h-9 w-full rounded-xl border border-border/70 bg-[#F8F9FB] pl-9 pr-3 text-[13px] outline-none focus:border-[#0A44CA] focus:bg-white"
                    />
                </div>
            </div>

            <div className="mt-5 space-y-3.5" data-testid="reviews-list">
                {visibleSubs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-white/90 p-12 text-center text-muted-foreground">
                        Нових відгуків немає. Форма «Залишити відгук» — на сторінці /reviews.
                    </div>
                ) : (
                    visibleSubs.map((r) => (
                        <div
                            key={r.id}
                            className={`relative overflow-hidden rounded-2xl border bg-white/95 p-5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] transition-all ${
                                r.status === "new" ? "border-amber-400/50" : "border-border/70"
                            }`}
                            data-testid={`review-row-${r.id}`}
                        >
                            <span
                                className={`pointer-events-none absolute inset-y-0 left-0 w-1 ${
                                    r.status === "published" ? "bg-emerald-500" : "bg-amber-400"
                                }`}
                                aria-hidden="true"
                            />
                            <div className="flex flex-wrap items-start justify-between gap-4 pl-2">
                                <div className="max-w-2xl">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <p className="text-[16px] font-semibold" data-testid={`review-sub-name-${r.id}`}>
                                            {r.name}
                                        </p>
                                        {r.rating ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11.5px] font-bold text-amber-800">
                                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                {r.rating} / 5
                                            </span>
                                        ) : null}
                                        {r.status === "published" ? (
                                            <span
                                                className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700"
                                                data-testid={`review-sub-badge-${r.id}`}
                                            >
                                                опубліковано
                                            </span>
                                        ) : (
                                            <span
                                                className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700"
                                                data-testid={`review-sub-badge-${r.id}`}
                                            >
                                                на модерації
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-foreground/85" data-testid={`review-sub-text-${r.id}`}>
                                        {r.text}
                                    </p>
                                    <p className="mt-2.5 text-[12px] text-muted-foreground">
                                        {new Date(r.created_at).toLocaleString("uk-UA")}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {r.status !== "published" ? (
                                        <button
                                            type="button"
                                            disabled={publish.isPending}
                                            onClick={() => publish.mutate(r.id)}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0A44CA] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(10,68,202,0.22)] transition-colors hover:bg-[#0836a1] disabled:opacity-50"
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
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-muted-foreground transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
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

    const stats = [
        {
            label: "Всього заявок",
            value: leads.length,
            sub: `${newLeads} нових у черзі`,
            testId: "stat-total-leads",
            accent: "from-[#0A44CA]/10 via-white to-white",
            numColor: "text-[#0A44CA]",
        },
        {
            label: "Нові та термінові",
            value: newLeads,
            sub: urgentLeads ? `${urgentLeads} термінових` : "Усі під контролем",
            testId: "stat-new-leads",
            accent: urgentLeads ? "from-amber-500/12 via-white to-white" : "from-sky-500/10 via-white to-white",
            numColor: urgentLeads ? "text-amber-700" : "text-[#0A44CA]",
        },
        {
            label: "Відгуки на модерації",
            value: pendingReviews,
            sub: `Всього надійшло: ${subs.length}`,
            testId: "stat-pending-reviews",
            accent: "from-emerald-500/10 via-white to-white",
            numColor: "text-emerald-700",
        },
    ];

    return (
        <div data-testid="admin-leads-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="admin-accent-bar mb-2.5" aria-hidden="true" />
                    <h1 className="font-serif text-3xl font-medium tracking-tight">
                        {view === "leads" ? "Заявки на ремонт" : "Відгуки на модерації"}
                    </h1>
                </div>

                <div className="flex gap-1 rounded-full border border-border/70 bg-white/90 p-1 shadow-2xs" data-testid="leads-view-switch">
                    {[
                        { key: "leads", label: "Заявки", badge: newLeads },
                        { key: "reviews", label: "Відгуки", badge: pendingReviews },
                    ].map((v) => (
                        <button
                            key={v.key}
                            type="button"
                            onClick={() => setView(v.key)}
                            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13.5px] font-semibold transition-all ${
                                view === v.key
                                    ? "bg-[#0A44CA] text-white shadow-[0_4px_12px_rgba(10,68,202,0.24)]"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                            data-testid={`view-tab-${v.key}`}
                        >
                            <span>{v.label}</span>
                            {v.badge > 0 ? (
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                                        view === v.key ? "bg-white/20 text-white" : "bg-[#0A44CA]/10 text-[#0A44CA]"
                                    }`}
                                >
                                    {v.badge}
                                </span>
                            ) : null}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3" data-testid="admin-stats-row">
                {stats.map((s) => (
                    <div
                        key={s.testId}
                        className={`rounded-2xl border border-white/80 bg-gradient-to-br ${s.accent} p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)] backdrop-blur-md md:p-5`}
                        data-testid={s.testId}
                    >
                        <p className={`font-serif text-3xl font-semibold md:text-4xl ${s.numColor}`}>{s.value}</p>
                        <p className="mt-1 text-[13px] font-semibold text-foreground/85">{s.label}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">{s.sub}</p>
                    </div>
                ))}
            </div>

            {view === "leads" ? <LeadsList /> : <ReviewsList />}
        </div>
    );
}
