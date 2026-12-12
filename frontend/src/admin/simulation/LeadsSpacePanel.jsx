import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    CheckCircle2,
    Clock,
    Copy,
    FileSpreadsheet,
    Inbox,
    MessageSquare,
    Phone,
    RefreshCw,
    Search,
    Sparkles,
    Trash2,
    User,
    Wrench,
    X,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_META = {
    new: {
        label: "Нова",
        badgeClass: "bg-sky-500/12 text-sky-700 border-sky-500/25",
        dotClass: "bg-sky-500",
    },
    in_progress: {
        label: "В роботі",
        badgeClass: "bg-amber-500/12 text-amber-700 border-amber-500/25",
        dotClass: "bg-amber-500",
    },
    done: {
        label: "Виконано",
        badgeClass: "bg-emerald-500/12 text-emerald-700 border-emerald-500/25",
        dotClass: "bg-emerald-500",
    },
    archived: {
        label: "Архів",
        badgeClass: "bg-slate-500/12 text-slate-600 border-slate-500/20",
        dotClass: "bg-slate-400",
    },
};

function normalizeStatus(rawStatus) {
    const s = String(rawStatus || "").toLowerCase().trim();
    if (["done", "completed", "closed", "resolved", "виконано", "завершено"].includes(s)) {
        return "done";
    }
    if (["in_progress", "processing", "work", "active", "в роботі", "в работе", "прийнято"].includes(s)) {
        return "in_progress";
    }
    if (["archived", "archive", "spam", "rejected", "архів", "відхилено"].includes(s)) {
        return "archived";
    }
    return "new";
}

function formatDate(val) {
    if (!val) return "Щойно";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return new Intl.DateTimeFormat("uk-UA", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    }).format(d);
}

function getLeadId(lead, idx) {
    return lead?._id || lead?.id || `lead-${idx}`;
}

function getLeadName(lead) {
    return (
        lead?.name ||
        lead?.clientName ||
        lead?.client_name ||
        lead?.customer ||
        "Клієнт без імені"
    );
}

function getLeadPhone(lead) {
    return (
        lead?.phone ||
        lead?.tel ||
        lead?.contact ||
        lead?.messenger ||
        ""
    );
}

function getLeadService(lead) {
    return (
        lead?.service ||
        lead?.appliance ||
        lead?.device ||
        lead?.category ||
        lead?.topic ||
        "Запит на сервіс"
    );
}

function getLeadMessage(lead) {
    return (
        lead?.message ||
        lead?.comment ||
        lead?.description ||
        lead?.problem ||
        lead?.notes ||
        ""
    );
}

export default function LeadsSpacePanel({
    leads = [],
    loading = false,
    onRefresh,
    onUpdateStatus,
    onDeleteLead,
    onExportCsv,
    onClose,
}) {
    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const normalizedList = useMemo(() => {
        if (!Array.isArray(leads)) return [];
        return leads.map((item, idx) => ({
            raw: item,
            id: getLeadId(item, idx),
            name: getLeadName(item),
            phone: getLeadPhone(item),
            service: getLeadService(item),
            message: getLeadMessage(item),
            status: normalizeStatus(item?.status),
            createdAt: item?.createdAt || item?.created_at || item?.date || null,
        }));
    }, [leads]);

    const counts = useMemo(() => {
        const res = { all: normalizedList.length, new: 0, in_progress: 0, done: 0, archived: 0 };
        for (const l of normalizedList) {
            res[l.status] = (res[l.status] || 0) + 1;
        }
        return res;
    }, [normalizedList]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return normalizedList.filter((item) => {
            const matchesStatus = statusFilter === "all" ? item.status !== "archived" : item.status === statusFilter;
            if (!matchesStatus) return false;
            if (!q) return true;
            const hay = `${item.name} ${item.phone} ${item.service} ${item.message}`.toLowerCase();
            return hay.includes(q);
        });
    }, [normalizedList, statusFilter, search]);

    const activeLead = useMemo(() => {
        if (!filtered.length) return null;
        if (selectedId) {
            const found = filtered.find((i) => i.id === selectedId);
            if (found) return found;
        }
        return filtered[0];
    }, [filtered, selectedId]);

    const handleCopyPhone = async (phone) => {
        if (!phone) return;
        try {
            await navigator.clipboard.writeText(phone);
            toast.success(`Скопійовано номер: ${phone}`);
        } catch {
            toast.info(phone);
        }
    };

    const handleStatusChange = async (leadObj, nextStatus) => {
        if (!leadObj || !onUpdateStatus) return;
        setBusyId(leadObj.id);
        try {
            await onUpdateStatus(leadObj.raw, nextStatus);
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (leadObj) => {
        if (!leadObj || !onDeleteLead) return;
        setBusyId(leadObj.id);
        try {
            await onDeleteLead(leadObj.raw);
        } finally {
            setBusyId(null);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 left-1/2 z-30 w-[min(860px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-[28px] border border-[#0A44CA]/15 bg-white/90 p-4 text-[#0A44CA] shadow-[0_24px_75px_-15px_rgba(10,68,202,0.24)] backdrop-blur-2xl sm:p-5"
        >
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#2563EB]/12 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-sky-400/15 blur-2xl" />

            {/* Header */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#0A44CA]/10 pb-3.5">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A44CA] to-[#2563EB] text-white shadow-md shadow-[#0A44CA]/25">
                        <Inbox className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-bold tracking-tight text-[#0A44CA]">
                                Заявки клієнтів
                            </h3>
                            <span className="rounded-full bg-[#0A44CA]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0A44CA]">
                                Нових: {counts.new}
                            </span>
                            <span className="hidden rounded-full bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 sm:inline-flex">
                                В роботі: {counts.in_progress}
                            </span>
                        </div>
                        <p className="text-[11.5px] text-[#0A44CA]/60">
                            Швидка обробка звернень, зміна статусу та дзвінок в один клік
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1.5">
                    {onExportCsv ? (
                        <button
                            type="button"
                            onClick={onExportCsv}
                            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 text-[11px] font-semibold text-[#0A44CA] transition hover:bg-[#0A44CA]/5"
                            title="Експорт заявок у CSV"
                        >
                            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                            <span className="hidden sm:inline">CSV</span>
                        </button>
                    ) : null}

                    <button
                        type="button"
                        onClick={() => onRefresh?.()}
                        disabled={loading}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#0A44CA]/12 bg-white text-[#0A44CA] transition hover:bg-[#0A44CA]/5 disabled:opacity-50"
                        title="Оновити заявки"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                    </button>

                    {onClose ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#0A44CA]/12 bg-white text-[#0A44CA]/75 transition hover:bg-red-50 hover:text-red-600"
                            title="Закрити панель заявок"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[#0A44CA]/12 bg-[#FAFBFF] p-1 text-[11px] font-semibold">
                    {[
                        { id: "all", label: `Активні (${counts.all - counts.archived})` },
                        { id: "new", label: `Нові (${counts.new})` },
                        { id: "in_progress", label: `В роботі (${counts.in_progress})` },
                        { id: "done", label: `Виконано (${counts.done})` },
                        { id: "archived", label: `Архів (${counts.archived})` },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStatusFilter(tab.id)}
                            className={
                                "rounded-xl px-2.5 py-1 transition " +
                                (statusFilter === tab.id
                                    ? "bg-[#0A44CA] text-white shadow-sm"
                                    : "text-[#0A44CA]/70 hover:text-[#0A44CA]")
                            }
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="relative min-w-[200px] flex-1 sm:max-w-[250px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#0A44CA]/45" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Ім’я, телефон, техніка…"
                        className="h-8 w-full rounded-xl border border-[#0A44CA]/12 bg-[#FAFBFF] pl-8 pr-3 text-[11.5px] text-[#0A44CA] placeholder:text-[#0A44CA]/40 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                </div>
            </div>

            {/* Content Grid: Left list + Right detail card */}
            <div className="relative mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
                {/* List */}
                <div className="max-h-[265px] space-y-1.5 overflow-y-auto pr-1 sm:col-span-6">
                    {loading && normalizedList.length === 0 ? (
                        <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-[#0A44CA]/15 bg-[#FAFBFF]/70 text-[12px] text-[#0A44CA]/60">
                            Завантаження заявок…
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-[#0A44CA]/15 bg-[#FAFBFF]/70 p-4 text-center">
                            <Sparkles className="mb-1.5 h-5 w-5 text-[#2563EB]/60" />
                            <p className="text-[12px] font-semibold text-[#0A44CA]/75">
                                Заявок за цим фільтром немає
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#0A44CA]/50">
                                Змініть вкладку статусу або очистіть пошук
                            </p>
                        </div>
                    ) : (
                        filtered.map((item) => {
                            const st = STATUS_META[item.status] || STATUS_META.new;
                            const isSelected = activeLead?.id === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedId(item.id)}
                                    className={
                                        "w-full rounded-2xl border p-2.5 text-left transition " +
                                        (isSelected
                                            ? "border-[#2563EB]/45 bg-[#EFF6FF] shadow-sm"
                                            : "border-[#0A44CA]/10 bg-[#FAFBFF]/85 hover:border-[#0A44CA]/25 hover:bg-white")
                                    }
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`h-2 w-2 shrink-0 rounded-full ${st.dotClass}`} />
                                                <span className="truncate text-[12.5px] font-bold text-[#0A44CA]">
                                                    {item.name}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 truncate text-[11px] font-medium text-[#2563EB]">
                                                {item.service}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.badgeClass}`}
                                        >
                                            {st.label}
                                        </span>
                                    </div>

                                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] text-[#0A44CA]/55">
                                        <span className="truncate">{item.phone || "Без телефону"}</span>
                                        <span className="shrink-0">{formatDate(item.createdAt)}</span>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Detail Inspector Card */}
                <div className="sm:col-span-6">
                    <AnimatePresence mode="wait">
                        {activeLead ? (
                            <motion.div
                                key={activeLead.id}
                                initial={{ opacity: 0, x: 8 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -8 }}
                                transition={{ duration: 0.18 }}
                                className="flex h-full min-h-[245px] flex-col justify-between rounded-2xl border border-[#0A44CA]/12 bg-[#FAFBFF]/95 p-3.5"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0A44CA]/60">
                                                <User className="h-3.5 w-3.5 text-[#2563EB]" />
                                                <span>Клієнт</span>
                                                <span>•</span>
                                                <Clock className="h-3 w-3" />
                                                <span>{formatDate(activeLead.createdAt)}</span>
                                            </div>
                                            <h4 className="mt-0.5 text-[15px] font-extrabold text-[#0A44CA]">
                                                {activeLead.name}
                                            </h4>
                                        </div>

                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                                                (STATUS_META[activeLead.status] || STATUS_META.new).badgeClass
                                            }`}
                                        >
                                            {(STATUS_META[activeLead.status] || STATUS_META.new).label}
                                        </span>
                                    </div>

                                    {/* Phone & Service */}
                                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <div className="rounded-xl border border-[#0A44CA]/10 bg-white px-2.5 py-2">
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0A44CA]/50">
                                                Телефон / Контакт
                                            </div>
                                            <div className="mt-0.5 flex items-center justify-between gap-1.5">
                                                {activeLead.phone ? (
                                                    <>
                                                        <a
                                                            href={`tel:${activeLead.phone.replace(/[^+\d]/g, "")}`}
                                                            className="inline-flex items-center gap-1 truncate text-[12px] font-bold text-[#0A44CA] hover:text-[#2563EB]"
                                                        >
                                                            <Phone className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                                                            <span className="truncate">{activeLead.phone}</span>
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyPhone(activeLead.phone)}
                                                            className="rounded-lg p-1 text-[#0A44CA]/60 hover:bg-[#0A44CA]/5 hover:text-[#0A44CA]"
                                                            title="Скопіювати номер"
                                                        >
                                                            <Copy className="h-3.5 w-3.5" />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-[11.5px] text-[#0A44CA]/45">Не вказано</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="rounded-xl border border-[#0A44CA]/10 bg-white px-2.5 py-2">
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0A44CA]/50">
                                                Послуга / Техніка
                                            </div>
                                            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-bold text-[#0A44CA]">
                                                <Wrench className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                                                <span className="truncate">{activeLead.service}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Message */}
                                    <div className="mt-2.5 rounded-xl border border-[#0A44CA]/10 bg-white p-2.5">
                                        <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#0A44CA]/50">
                                            <MessageSquare className="h-3 w-3 text-[#2563EB]" />
                                            <span>Опис заявки</span>
                                        </div>
                                        <p className="max-h-[76px] overflow-y-auto text-[12px] leading-relaxed text-[#0A44CA]/85">
                                            {activeLead.message || "Клієнт залишив контакти без додаткового коментаря."}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#0A44CA]/10 pt-2.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={busyId === activeLead.id || activeLead.status === "in_progress"}
                                            onClick={() => handleStatusChange(activeLead, "in_progress")}
                                            className="inline-flex h-7 items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-500/20 disabled:opacity-45"
                                        >
                                            В роботу
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === activeLead.id || activeLead.status === "done"}
                                            onClick={() => handleStatusChange(activeLead, "done")}
                                            className="inline-flex h-7 items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-2.5 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-500/20 disabled:opacity-45"
                                        >
                                            <CheckCircle2 className="h-3 w-3" />
                                            Виконано
                                        </button>
                                        {activeLead.status !== "archived" ? (
                                            <button
                                                type="button"
                                                disabled={busyId === activeLead.id}
                                                onClick={() => handleStatusChange(activeLead, "archived")}
                                                className="inline-flex h-7 items-center rounded-xl border border-[#0A44CA]/12 bg-white px-2.5 text-[11px] font-semibold text-[#0A44CA]/70 transition hover:bg-[#0A44CA]/5 disabled:opacity-45"
                                            >
                                                В архів
                                            </button>
                                        ) : null}
                                    </div>

                                    {onDeleteLead ? (
                                        <button
                                            type="button"
                                            disabled={busyId === activeLead.id}
                                            onClick={() => handleDelete(activeLead)}
                                            className="inline-flex h-7 w-7 items-center justify-center rounded-xl border border-red-200 bg-red-50/70 text-red-600 transition hover:bg-red-100 disabled:opacity-45"
                                            title="Видалити заявку"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    ) : null}
                                </div>
                            </motion.div>
                        ) : (
                            <div className="flex h-full min-h-[245px] items-center justify-center rounded-2xl border border-dashed border-[#0A44CA]/15 bg-[#FAFBFF]/70 text-[12px] text-[#0A44CA]/55">
                                Оберіть заявку зі списку зліва
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
}
