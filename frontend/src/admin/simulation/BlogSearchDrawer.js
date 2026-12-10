import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, FileText, Search, Sparkles, X } from "lucide-react";

function getPostTitle(post) {
    if (!post) return "Без назви";
    if (typeof post.title === "string") return post.title || "Без назви";
    return post.title?.ua || post.title?.ru || post.slug || "Без назви";
}

function getPostBody(post) {
    if (!post) return "";
    if (typeof post.body === "string") return post.body;
    return post.body?.ua || post.body?.ru || "";
}

function stripHtml(html) {
    return String(html || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Truncates title to a non-full preview so the user can scan and say the title or index.
 */
function makeShortTitle(fullTitle) {
    const clean = String(fullTitle || "Без назви").trim();
    if (clean.length <= 34) return clean;
    const sliced = clean.slice(0, 34);
    const lastSpace = sliced.lastIndexOf(" ");
    return (lastSpace > 14 ? sliced.slice(0, lastSpace) : sliced).trim() + "…";
}

/**
 * Returns first 30 characters of article text.
 */
function makeThirtyCharsExcerpt(rawBody) {
    const plain = stripHtml(rawBody);
    if (!plain) return "Текст статті ще порожній…";
    if (plain.length <= 30) return plain;
    return plain.slice(0, 30) + "…";
}

const ITEM_STEP_PX = 128;

/**
 * Vertical accordion slide-out drawer for searching & picking blog articles by voice or click.
 * Styled in #FAFBFF / #0A44CA royal-cobalt + frost glass with spring accordion motion.
 */
const BlogSearchDrawer = forwardRef(function BlogSearchDrawer(
    { open = false, posts = [], loading = false, query = "", onQueryChange, onSelectPost, onClose },
    ref
) {
    const listRef = useRef(null);
    const cardRefs = useRef([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [expandedIndex, setExpandedIndex] = useState(0);
    const [scrollFeedback, setScrollFeedback] = useState("");

    const filteredPosts = useMemo(() => {
        const q = (query || "").trim().toLowerCase();
        if (!q) return posts;
        return posts.filter((p) => {
            const title = getPostTitle(p).toLowerCase();
            const body = stripHtml(getPostBody(p)).toLowerCase();
            const slug = String(p.slug || "").toLowerCase();
            return title.includes(q) || body.includes(q) || slug.includes(q);
        });
    }, [posts, query]);

    useEffect(() => {
        setActiveIndex(0);
        setExpandedIndex(0);
        if (listRef.current) {
            listRef.current.scrollTo({ top: 0, behavior: "smooth" });
        }
    }, [query, open]);

    const flashFeedback = (msg) => {
        setScrollFeedback(msg);
        window.clearTimeout(flashFeedback._t);
        flashFeedback._t = window.setTimeout(() => setScrollFeedback(""), 1400);
    };

    const scrollBySteps = (direction, steps = null) => {
        const container = listRef.current;
        if (!container) return;

        const maxIdx = Math.max(0, filteredPosts.length - 1);
        const delta = steps ? steps : 2;

        if (direction === "down") {
            const nextIdx = Math.min(maxIdx, activeIndex + delta);
            setActiveIndex(nextIdx);
            setExpandedIndex(nextIdx);
            const targetCard = cardRefs.current[nextIdx];
            if (targetCard) {
                targetCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                container.scrollBy({ top: ITEM_STEP_PX * delta, behavior: "smooth" });
            }
            flashFeedback(steps ? `Вниз на ${steps}` : "Скрол вниз");
        } else {
            const prevIdx = Math.max(0, activeIndex - delta);
            setActiveIndex(prevIdx);
            setExpandedIndex(prevIdx);
            const targetCard = cardRefs.current[prevIdx];
            if (targetCard) {
                targetCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                container.scrollBy({ top: -ITEM_STEP_PX * delta, behavior: "smooth" });
            }
            flashFeedback(steps ? `Вверх на ${steps}` : "Скрол вверх");
        }
    };

    useImperativeHandle(ref, () => ({
        scrollDown: (steps = null) => scrollBySteps("down", steps),
        scrollUp: (steps = null) => scrollBySteps("up", steps),
        focusIndex: (idx) => {
            if (idx >= 0 && idx < filteredPosts.length) {
                setActiveIndex(idx);
                setExpandedIndex(idx);
                cardRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        },
    }));

    return (
        <AnimatePresence>
            {open ? (
                <motion.aside
                    key="blog-search-drawer"
                    initial={{ x: "-105%", opacity: 0.4 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: "-105%", opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
                    className="fixed bottom-4 left-4 top-28 z-40 flex w-[min(430px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[28px] border border-[#0A44CA]/15 bg-white/92 shadow-[0_28px_90px_rgba(10,68,202,0.18)] backdrop-blur-xl"
                >
                    {/* Top accent ribbon */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-[#0A44CA] via-[#2563EB] to-[#06B6D4]" />

                    {/* Header */}
                    <div className="border-b border-[#0A44CA]/10 bg-gradient-to-b from-[#F4F7FF] to-white/80 px-5 pb-4 pt-4">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0A44CA] text-white shadow-md shadow-[#0A44CA]/25">
                                    <Search className="h-4 w-4" />
                                </span>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-serif text-xl font-semibold leading-none text-[#0A44CA]">
                                            Пошук по блогу
                                        </h3>
                                        <span className="rounded-full bg-[#0A44CA]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#0A44CA]">
                                            {filteredPosts.length}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-[11.5px] text-[#0A44CA]/60">
                                        Скажіть назву або номер статті для правки
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0A44CA]/15 bg-white text-[#0A44CA] transition hover:bg-[#0A44CA]/5"
                                title="Закрити пошук"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Search input */}
                        <div className="relative mt-3.5">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0A44CA]/45" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => onQueryChange?.(e.target.value)}
                                placeholder="Фільтр статей або скажіть голос…"
                                className="w-full rounded-2xl border border-[#0A44CA]/15 bg-white py-2.5 pl-10 pr-9 text-[13px] text-[#0F172A] shadow-inner outline-none transition focus:border-[#0A44CA] focus:ring-2 focus:ring-[#0A44CA]/15"
                            />
                            {query ? (
                                <button
                                    type="button"
                                    onClick={() => onQueryChange?.("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#0A44CA]/50 hover:bg-[#0A44CA]/10 hover:text-[#0A44CA]"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            ) : null}
                        </div>

                        {/* Live voice scroll / selection indicator */}
                        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-medium text-[#0A44CA]/65">
                                <Sparkles className="h-3 w-3 text-[#06B6D4]" />
                                «скроль вниз / вверх», «на 2 вниз»
                            </span>
                            {scrollFeedback ? (
                                <motion.span
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="rounded-full bg-[#0A44CA] px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
                                >
                                    {scrollFeedback}
                                </motion.span>
                            ) : null}
                        </div>
                    </div>

                    {/* Vertical Accordion List */}
                    <div
                        ref={listRef}
                        className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5 scroll-smooth"
                    >
                        {loading ? (
                            <div className="space-y-2.5 py-2">
                                {[0, 1, 2, 3].map((n) => (
                                    <div
                                        key={n}
                                        className="h-20 animate-pulse rounded-2xl border border-[#0A44CA]/10 bg-[#F4F7FF]"
                                    />
                                ))}
                            </div>
                        ) : filteredPosts.length === 0 ? (
                            <div className="flex h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[#0A44CA]/20 bg-[#F8FAFF] px-4 text-center">
                                <FileText className="h-7 w-7 text-[#0A44CA]/35" />
                                <p className="mt-2 text-[13.5px] font-medium text-[#0A44CA]">Статей не знайдено</p>
                                <p className="mt-1 text-[11.5px] text-[#0A44CA]/55">
                                    Спробуйте іншу фразу або очистіть фільтр
                                </p>
                            </div>
                        ) : (
                            filteredPosts.map((post, idx) => {
                                const fullTitle = getPostTitle(post);
                                const shortTitle = makeShortTitle(fullTitle);
                                const thirtyChars = makeThirtyCharsExcerpt(getPostBody(post));
                                const isExpanded = expandedIndex === idx;
                                const isSelected = activeIndex === idx;

                                return (
                                    <motion.div
                                        key={post.id || post._id || post.slug || idx}
                                        ref={(el) => {
                                            cardRefs.current[idx] = el;
                                        }}
                                        layout
                                        initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                        animate={{
                                            opacity: 1,
                                            y: 0,
                                            scale: isSelected ? 1.01 : 1,
                                        }}
                                        transition={{
                                            layout: { type: "spring", stiffness: 360, damping: 28 },
                                            opacity: { duration: 0.25, delay: Math.min(idx * 0.04, 0.28) },
                                        }}
                                        onMouseEnter={() => {
                                            setActiveIndex(idx);
                                            setExpandedIndex(idx);
                                        }}
                                        onClick={() => onSelectPost?.(post, idx)}
                                        className={
                                            "group cursor-pointer rounded-2xl border p-3.5 transition-colors " +
                                            (isSelected
                                                ? "border-[#0A44CA]/45 bg-gradient-to-br from-[#EEF3FF] via-white to-[#F0FAFF] shadow-[0_12px_30px_rgba(10,68,202,0.12)]"
                                                : "border-[#0A44CA]/12 bg-white/85 hover:border-[#0A44CA]/30 hover:bg-[#F8FAFF]")
                                        }
                                    >
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="flex min-w-0 items-start gap-2.5">
                                                <span
                                                    className={
                                                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition " +
                                                        (isSelected
                                                            ? "bg-[#0A44CA] text-white shadow-sm"
                                                            : "bg-[#0A44CA]/10 text-[#0A44CA]")
                                                    }
                                                >
                                                    {idx + 1}
                                                </span>

                                                <div className="min-w-0">
                                                    {/* Non-full title preview */}
                                                    <div className="font-serif text-[17px] font-semibold leading-snug text-[#0F172A] group-hover:text-[#0A44CA]">
                                                        {shortTitle}
                                                    </div>

                                                    {/* 30 characters from article body right underneath */}
                                                    <div className="mt-1 rounded-xl bg-[#0A44CA]/[0.04] px-2.5 py-1 font-mono text-[11.5px] leading-relaxed text-[#0A44CA]/80">
                                                        {thirtyChars}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Accordion expand section */}
                                        <AnimatePresence initial={false}>
                                            {isExpanded ? (
                                                <motion.div
                                                    key="accordion-body"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ type: "spring", stiffness: 340, damping: 30 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-2.5 flex items-center justify-between border-t border-[#0A44CA]/10 pt-2 text-[11px]">
                                                        <span className="truncate font-mono text-[#0A44CA]/55">
                                                            /{post.slug || "article"}
                                                        </span>
                                                        <span className="shrink-0 rounded-full bg-[#0A44CA]/10 px-2.5 py-0.5 font-semibold text-[#0A44CA]">
                                                            Скажіть «{idx + 1}» або натисніть
                                                        </span>
                                                    </div>
                                                </motion.div>
                                            ) : null}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>

                    {/* Bottom quick scroll & close bar */}
                    <div className="flex items-center justify-between border-t border-[#0A44CA]/10 bg-[#F8FAFF] px-4 py-2.5">
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => scrollBySteps("up", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                            >
                                <ArrowUp className="h-3.5 w-3.5" />
                                Вверх
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollBySteps("down", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                            >
                                <ArrowDown className="h-3.5 w-3.5" />
                                Вниз
                            </button>
                        </div>

                        <span className="text-[11px] font-medium text-[#0A44CA]/55">
                            {activeIndex + 1}/{Math.max(filteredPosts.length, 1)}
                        </span>
                    </div>
                </motion.aside>
            ) : null}
        </AnimatePresence>
    );
});

export default BlogSearchDrawer;
