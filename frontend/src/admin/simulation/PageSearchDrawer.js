import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowDown,
    ArrowUp,
    CheckCircle2,
    Clock,
    Columns2,
    ExternalLink,
    FileText,
    FolderOpen,
    Globe,
    Search,
    Sparkles,
    X,
} from "lucide-react";

function getTitleText(page) {
    if (!page) return "Без назви";
    if (typeof page.title === "string") return page.title || page.slug || "Без назви";
    return page.title?.ua || page.title?.ru || page.slug || "Без назви";
}

function getBodyRaw(page) {
    if (!page) return "";
    if (typeof page.body === "string") return page.body;
    if (page.body && typeof page.body === "object") return page.body?.ua || page.body?.ru || "";
    if (Array.isArray(page.blocks)) return JSON.stringify(page.blocks, null, 2);
    return "";
}

function getExcerptText(page) {
    if (!page) return "";
    const raw =
        typeof page.excerpt === "string"
            ? page.excerpt
            : page.excerpt?.ua || page.excerpt?.ru || "";
    if (raw) return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (Array.isArray(page.blocks)) {
        return `Блоків: ${page.blocks.length} · /${page.slug || "page"}`;
    }
    return getBodyRaw(page).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function getReadingMinutes(page) {
    const plain = `${getTitleText(page)} ${getBodyRaw(page).replace(/<[^>]+>/g, " ")}`.trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    return Math.max(1, Math.ceil(words / 180));
}

function getPageDateLabel(page) {
    const rawDate = page?.updatedAt || page?.createdAt || page?.publishedAt || page?.date;
    if (!rawDate) return "Сторінка";
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return String(rawDate).slice(0, 10);
    return parsed.toLocaleDateString("uk-UA", { day: "2-digit", month: "short" });
}

function normalizeSearch(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»""'.,!?;:()—–-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

const PageSearchDrawer = forwardRef(function PageSearchDrawer(
    {
        open,
        pages = [],
        loading = false,
        query = "",
        onQueryChange,
        onSelectPage,
        onPublishPage,
        onClose,
        twoColumnsWithMaterials = false,
        onSetTwoColumnsMaterials,
    },
    ref
) {
    const listRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const filteredPages = useMemo(() => {
        const q = normalizeSearch(query);
        if (!q) return pages;
        const tokens = q.split(" ").filter(Boolean);
        return pages.filter((page, idx) => {
            const title = normalizeSearch(getTitleText(page));
            const excerpt = normalizeSearch(getExcerptText(page));
            const slug = normalizeSearch(page.slug || "");
            const numStr = String(idx + 1);
            const hay = `${numStr} ${title} ${excerpt} ${slug}`;
            return tokens.every((tok) => hay.includes(tok));
        });
    }, [pages, query]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query, open, filteredPages.length]);

    const publishedCount = useMemo(
        () => pages.filter((p) => Boolean(p?.published ?? p?.isPublished ?? true)).length,
        [pages]
    );

    const selectedPage = filteredPages[activeIndex] || null;

    const materialItems = useMemo(() => {
        return filteredPages.map((page, idx) => {
            const blocksCount = Array.isArray(page.blocks) ? page.blocks.length : 0;
            const plain = getBodyRaw(page).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
            return {
                id: page.id || page._id || idx,
                index: idx,
                title: getTitleText(page),
                slug: page.slug || "page",
                category: blocksCount ? `${blocksCount} блоків` : "Сторінка",
                chars: plain.length,
                mediaCount: blocksCount,
                page,
            };
        });
    }, [filteredPages]);

    const scrollBySteps = (direction, steps = 1) => {
        const count = Math.max(1, Number(steps) || 1);
        const nextIdx =
            direction === "down"
                ? Math.min(Math.max(filteredPages.length - 1, 0), activeIndex + count)
                : Math.max(0, activeIndex - count);

        setActiveIndex(nextIdx);
        requestAnimationFrame(() => {
            const container = listRef.current;
            if (!container) return;
            const itemEl = container.querySelector(`[data-page-idx="${nextIdx}"]`);
            if (itemEl) {
                itemEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                const delta = (direction === "down" ? 1 : -1) * count * 170;
                container.scrollBy({ top: delta, behavior: "smooth" });
            }
        });
    };

    useImperativeHandle(ref, () => ({
        scrollDown: (steps = 1) => scrollBySteps("down", steps),
        scrollUp: (steps = 1) => scrollBySteps("up", steps),
        selectActive: () => {
            if (selectedPage) {
                onSelectPage?.(selectedPage);
                return selectedPage;
            }
            return null;
        },
        move: (dir) => scrollBySteps(dir > 0 ? "down" : "up", 1),
        toggleColumns: () => onSetTwoColumnsMaterials?.(!twoColumnsWithMaterials),
        publishActivePage: () => {
            if (selectedPage) {
                onPublishPage?.(selectedPage);
                return selectedPage;
            }
            return null;
        },
    }));

    return (
        <AnimatePresence>
            {open ? (
                <motion.aside
                    key="lunos-page-holo-drawer"
                    initial={{
                        opacity: 0,
                        x: -64,
                        scale: 0.9,
                        clipPath: "inset(0% 100% 0% 0% round 26px)",
                        filter: "blur(8px)",
                    }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        clipPath: "inset(0% 0% 0% 0% round 26px)",
                        filter: "blur(0px)",
                    }}
                    exit={{
                        opacity: 0,
                        x: -48,
                        scale: 0.94,
                        clipPath: "inset(0% 100% 0% 0% round 26px)",
                        filter: "blur(6px)",
                        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                    }}
                    transition={{
                        duration: 0.52,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: "left center" }}
                    className={
                        "fixed left-4 top-28 z-40 flex max-h-[82vh] flex-col overflow-hidden rounded-[26px] border border-[#0A44CA]/20 bg-[#F8FAFF]/92 text-[#0A44CA] shadow-[0_22px_60px_rgba(10,68,202,0.16)] backdrop-blur-xl transition-[width] duration-300 " +
                        (twoColumnsWithMaterials
                            ? "w-[min(780px,calc(100vw-32px))]"
                            : "w-[min(450px,calc(100vw-32px))]")
                    }
                >
                    <motion.div
                        aria-hidden="true"
                        initial={{ x: "-115%", opacity: 0.85 }}
                        animate={{ x: "220%", opacity: 0 }}
                        transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute inset-y-0 z-30 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-[#38BDF8]/30 to-transparent"
                    />

                    {/* Top L.U.N.O.S. HUD Header */}
                    <div className="relative z-10 border-b border-[#0A44CA]/12 bg-gradient-to-r from-[#EFF5FF] via-white to-[#F2F7FF] px-4 py-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                                <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0A44CA] text-white shadow-[0_8px_20px_rgba(10,68,202,0.28)]">
                                    <Search className="h-4 w-4" />
                                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#2563EB]" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[14.5px] font-bold tracking-tight text-[#0A44CA]">
                                            Пошук сторінок
                                        </span>
                                        <span className="rounded-full bg-[#0A44CA]/10 px-2 py-0.5 text-[11px] font-bold text-[#0A44CA]">
                                            {filteredPages.length}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-[#0A44CA]/65">
                                        L.U.N.O.S. індекс сторінок • скажіть назву або номер
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => onSetTwoColumnsMaterials?.(!twoColumnsWithMaterials)}
                                    title={
                                        twoColumnsWithMaterials
                                            ? "Перемкнути в 1 колонку"
                                            : "Дві колонки та колонка матеріалів"
                                    }
                                    className={
                                        "inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold shadow-2xs transition " +
                                        (twoColumnsWithMaterials
                                            ? "border-[#0A44CA] bg-[#0A44CA] text-white"
                                            : "border-[#0A44CA]/15 bg-white text-[#0A44CA] hover:border-[#0A44CA]/35 hover:bg-[#0A44CA]/5")
                                    }
                                >
                                    <Columns2 className="h-3.5 w-3.5" />
                                    {twoColumnsWithMaterials ? "1 колонка" : "Дві колонки"}
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Закрити пошук"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#0A44CA]/15 bg-white text-[#0A44CA] shadow-2xs transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Telemetry Bento Strip */}
                        <div className="mt-3 grid grid-cols-3 gap-2">
                            <div className="rounded-xl border border-[#0A44CA]/12 bg-white/90 px-2.5 py-1.5">
                                <div className="text-[10px] font-medium uppercase tracking-wider text-[#0A44CA]/55">
                                    Усього в базі
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[12.5px] font-bold text-[#0A44CA]">
                                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
                                    {pages.length}
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#0A44CA]/12 bg-white/90 px-2.5 py-1.5">
                                <div className="text-[10px] font-medium uppercase tracking-wider text-[#0A44CA]/55">
                                    Активні
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[12.5px] font-bold text-[#0A44CA]">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                    {publishedCount}
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#0A44CA]/12 bg-white/90 px-2.5 py-1.5">
                                <div className="text-[10px] font-medium uppercase tracking-wider text-[#0A44CA]/55">
                                    Позиція HUD
                                </div>
                                <div className="mt-0.5 flex items-center gap-1 text-[12.5px] font-bold text-[#0A44CA]">
                                    <Sparkles className="h-3.5 w-3.5 text-[#0A44CA]" />
                                    {filteredPages.length ? `#${Math.min(activeIndex + 1, filteredPages.length)}` : "—"}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Search Filter Bar */}
                    <div className="border-b border-[#0A44CA]/10 bg-white/80 px-4 py-2.5">
                        <div className="relative flex items-center">
                            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#0A44CA]/50" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => onQueryChange?.(e.target.value)}
                                placeholder="Фільтр сторінок або скажіть голос…"
                                className="w-full rounded-xl border border-[#0A44CA]/15 bg-[#F8FAFF] py-2 pl-8 pr-8 text-[12.5px] font-medium text-[#0A44CA] placeholder-[#0A44CA]/45 outline-none transition focus:border-[#0A44CA]/45 focus:bg-white"
                            />
                            {query ? (
                                <button
                                    type="button"
                                    onClick={() => onQueryChange?.("")}
                                    className="absolute right-2.5 text-[12px] font-bold text-[#0A44CA]/60 hover:text-[#0A44CA]"
                                >
                                    ×
                                </button>
                            ) : null}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#0A44CA]/60">
                            <span>«скроль вниз / вверх», «дві колонки / одна колонка»</span>
                            <span>Голосова активація готова</span>
                        </div>
                    </div>

                    {/* Main Content Area: Pages + Optional Materials Column */}
                    <div className="flex flex-1 min-h-0 overflow-hidden">
                        <div
                            ref={listRef}
                            className={
                                "flex-1 overflow-y-auto px-3.5 py-3 " +
                                (twoColumnsWithMaterials
                                    ? "grid grid-cols-2 gap-2.5 auto-rows-min"
                                    : "space-y-2.5")
                            }
                        >
                            {loading ? (
                                <div className="col-span-2 space-y-2.5 py-2">
                                    {[1, 2, 3, 4].map((n) => (
                                        <div
                                            key={n}
                                            className="h-20 animate-pulse rounded-2xl border border-[#0A44CA]/12 bg-white/80"
                                        />
                                    ))}
                                </div>
                            ) : filteredPages.length === 0 ? (
                                <div className="col-span-2 rounded-2xl border border-[#0A44CA]/15 bg-white px-4 py-8 text-center">
                                    <p className="text-[13px] font-semibold text-[#0A44CA]">
                                        Сторінок не знайдено
                                    </p>
                                    <p className="mt-1 text-[11.5px] text-[#0A44CA]/60">
                                        Спробуйте інший запит або скажіть номер/назву сторінки.
                                    </p>
                                </div>
                            ) : (
                                filteredPages.map((page, idx) => {
                                    const pageId = page.id || page._id || idx;
                                    const isSelected = idx === activeIndex;
                                    const titleText = getTitleText(page);
                                    const excerptText = getExcerptText(page);
                                    const readMins = getReadingMinutes(page);
                                    const dateLabel = getPageDateLabel(page);
                                    const blocksCount = Array.isArray(page.blocks) ? page.blocks.length : 0;
                                    const isPublished = Boolean(page?.published ?? page?.isPublished ?? true);

                                    return (
                                        <motion.div
                                            key={pageId}
                                            data-page-idx={idx}
                                            initial={{
                                                opacity: 0,
                                                x: -24,
                                                y: 14,
                                                scale: 0.94,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                x: 0,
                                                y: 0,
                                                scale: 1,
                                            }}
                                            transition={{
                                                duration: 0.36,
                                                delay: Math.min(idx * 0.045, 0.45),
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            onMouseEnter={() => setActiveIndex(idx)}
                                            className={
                                                "group relative flex flex-col justify-between rounded-2xl border transition-all duration-200 " +
                                                (isSelected
                                                    ? "border-[#0A44CA]/50 bg-white shadow-[0_12px_28px_rgba(10,68,202,0.14)]"
                                                    : "border-[#0A44CA]/14 bg-white/92 hover:border-[#0A44CA]/35 hover:bg-white hover:shadow-[0_8px_20px_rgba(10,68,202,0.08)]")
                                            }
                                        >
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setActiveIndex(idx);
                                                    onSelectPage?.(page);
                                                }}
                                                className="flex w-full flex-1 flex-col justify-between p-3 text-left"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <span
                                                                className={
                                                                    "inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition-colors " +
                                                                    (isSelected
                                                                        ? "bg-[#0A44CA] text-white"
                                                                        : "bg-[#0A44CA]/10 text-[#0A44CA] group-hover:bg-[#0A44CA] group-hover:text-white")
                                                                }
                                                            >
                                                                {idx + 1}
                                                            </span>
                                                            <span className="truncate rounded-md bg-[#0A44CA]/7 px-2 py-0.5 text-[10.5px] font-semibold text-[#0A44CA]/80">
                                                                {blocksCount ? `Блоків: ${blocksCount}` : "Сторінка"}
                                                            </span>
                                                        </div>

                                                        <span
                                                            className={
                                                                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold " +
                                                                (isPublished
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : "bg-amber-50 text-amber-700")
                                                            }
                                                        >
                                                            {isPublished ? "Опубліковано" : "Чернетка"}
                                                        </span>
                                                    </div>

                                                    <div className="mt-2 line-clamp-2 text-[13px] font-bold leading-snug text-[#0A44CA]">
                                                        {titleText}
                                                    </div>

                                                    {excerptText ? (
                                                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#0A44CA]/68">
                                                            {excerptText}
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#0A44CA]/8 pt-2 text-[10.5px] text-[#0A44CA]/60">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="truncate font-mono text-[10px] text-[#0A44CA]/65">
                                                            /{page.slug || "page"}
                                                        </span>
                                                        <span className="inline-flex shrink-0 items-center gap-0.5">
                                                            <Clock className="h-3 w-3" />
                                                            {readMins} хв
                                                        </span>
                                                        <span className="shrink-0">{dateLabel}</span>
                                                    </div>

                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A44CA]/8 px-2 py-0.5 text-[10px] font-semibold text-[#0A44CA]">
                                                        «{idx + 1}»
                                                        <ExternalLink className="h-2.5 w-2.5" />
                                                    </span>
                                                </div>
                                            </button>

                                            {!isPublished && onPublishPage ? (
                                                <div className="flex items-center justify-end border-t border-[#0A44CA]/8 bg-[#F8FAFF] px-3 py-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setActiveIndex(idx);
                                                            onPublishPage?.(page);
                                                        }}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-[#0A44CA] px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-[#0A44CA]/90"
                                                    >
                                                        <Globe className="h-3 w-3" />
                                                        Опублікувати
                                                    </button>
                                                </div>
                                            ) : null}
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>

                        {/* Additional Materials Column when Two Columns mode is active */}
                        <AnimatePresence>
                            {twoColumnsWithMaterials ? (
                                <motion.aside
                                    key="page-materials-column"
                                    initial={{ opacity: 0, x: 24, width: 0 }}
                                    animate={{ opacity: 1, x: 0, width: 220 }}
                                    exit={{ opacity: 0, x: 24, width: 0 }}
                                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                                    className="shrink-0 overflow-y-auto border-l border-[#0A44CA]/15 bg-[#F2F6FF]/95 px-3 py-3"
                                >
                                    <div className="mb-2.5 flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0A44CA]">
                                            <FolderOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                                            Матеріали
                                        </span>
                                        <span className="rounded-full bg-[#0A44CA]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0A44CA]">
                                            {materialItems.length}
                                        </span>
                                    </div>

                                    <div className="space-y-2">
                                        {materialItems.map((item) => (
                                            <button
                                                key={`pmat-${item.id}`}
                                                type="button"
                                                onClick={() => {
                                                    setActiveIndex(item.index);
                                                    onSelectPage?.(item.page);
                                                }}
                                                className="w-full rounded-xl border border-[#0A44CA]/14 bg-white p-2.5 text-left transition hover:border-[#0A44CA]/35 hover:shadow-2xs"
                                            >
                                                <div className="flex items-center justify-between gap-1 text-[10px] font-semibold text-[#0A44CA]/65">
                                                    <span>#{item.index + 1} • {item.category}</span>
                                                    <span>{item.chars} зн.</span>
                                                </div>
                                                <div className="mt-1 line-clamp-1 text-[11.5px] font-bold text-[#0A44CA]">
                                                    {item.title}
                                                </div>
                                                <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#0A44CA]/55">
                                                    <span className="truncate">/{item.slug}</span>
                                                    <span>{item.mediaCount} блоків</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </motion.aside>
                            ) : null}
                        </AnimatePresence>
                    </div>

                    {/* Bottom Navigation Bar */}
                    <div className="flex items-center justify-between border-t border-[#0A44CA]/12 bg-[#F2F6FF] px-3.5 py-2.5">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => scrollBySteps("up", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] transition hover:border-[#0A44CA]/35 hover:bg-[#0A44CA]/5"
                            >
                                <ArrowUp className="h-3.5 w-3.5" />
                                Вверх
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollBySteps("down", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] transition hover:border-[#0A44CA]/35 hover:bg-[#0A44CA]/5"
                            >
                                <ArrowDown className="h-3.5 w-3.5" />
                                Вниз
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            {selectedPage && !(selectedPage.published ?? selectedPage.isPublished) && onPublishPage ? (
                                <button
                                    type="button"
                                    onClick={() => onPublishPage?.(selectedPage)}
                                    className="inline-flex items-center gap-1 rounded-xl bg-[#0A44CA] px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#0A44CA]/90"
                                >
                                    <Globe className="h-3 w-3" />
                                    Опублікувати #{activeIndex + 1}
                                </button>
                            ) : null}
                            <span className="text-[11px] font-semibold text-[#0A44CA]/75">
                                {filteredPages.length > 0
                                    ? `${Math.min(activeIndex + 1, filteredPages.length)} / ${filteredPages.length}`
                                    : "0 / 0"}
                            </span>
                        </div>
                    </div>
                </motion.aside>
            ) : null}
        </AnimatePresence>
    );
});

export default PageSearchDrawer;
