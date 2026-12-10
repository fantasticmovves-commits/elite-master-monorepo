import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, ChevronDown, Search, Sparkles, X } from "lucide-react";

function getTitleText(post) {
    if (!post) return "Без назви";
    if (typeof post.title === "string") return post.title || "Без назви";
    return post.title?.ua || post.title?.ru || "Без назви";
}

function getExcerptText(post) {
    if (!post) return "";
    const raw =
        typeof post.excerpt === "string"
            ? post.excerpt
            : post.excerpt?.ua ||
              post.excerpt?.ru ||
              (typeof post.body === "string" ? post.body : post.body?.ua || post.body?.ru || "");
    return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeSearch(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»""'.,!?;:()—–-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

const BlogSearchDrawer = forwardRef(function BlogSearchDrawer(
    { open, posts = [], loading = false, query = "", onQueryChange, onSelectPost, onClose },
    ref
) {
    const listRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [expandedId, setExpandedId] = useState(null);
    const [stretchAxis, setStretchAxis] = useState("balanced"); // "balanced" | "wide" | "tall" | "compact"
    const [pulseKey, setPulseKey] = useState(0);

    const filteredPosts = useMemo(() => {
        const q = normalizeSearch(query);
        if (!q) return posts;
        const tokens = q.split(" ").filter(Boolean);
        return posts.filter((post, idx) => {
            const title = normalizeSearch(getTitleText(post));
            const excerpt = normalizeSearch(getExcerptText(post));
            const slug = normalizeSearch(post.slug || "");
            const numStr = String(idx + 1);
            const hay = `${numStr} ${title} ${excerpt} ${slug}`;
            return tokens.every((tok) => hay.includes(tok));
        });
    }, [posts, query]);

    useEffect(() => {
        setActiveIndex(0);
        const firstPost = filteredPosts[0];
        if (firstPost) {
            const firstId = firstPost.id || firstPost._id || 0;
            setExpandedId(firstId);
        } else {
            setExpandedId(null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query, open, filteredPosts.length]);

    const triggerAccordionFlex = (axis = "balanced", nextIdx = null) => {
        setStretchAxis(axis);
        setPulseKey((k) => k + 1);
        if (typeof nextIdx === "number" && filteredPosts[nextIdx]) {
            const targetId = filteredPosts[nextIdx].id || filteredPosts[nextIdx]._id || nextIdx;
            setExpandedId(targetId);
        }
    };

    const scrollBySteps = (direction, steps = 1) => {
        const count = Math.max(1, Number(steps) || 1);
        const nextIdx =
            direction === "down"
                ? Math.min(Math.max(filteredPosts.length - 1, 0), activeIndex + count)
                : Math.max(0, activeIndex - count);

        setActiveIndex(nextIdx);
        triggerAccordionFlex(direction === "down" ? "tall" : "wide", nextIdx);

        requestAnimationFrame(() => {
            const container = listRef.current;
            if (!container) return;
            const itemEl = container.querySelector(`[data-post-idx="${nextIdx}"]`);
            if (itemEl) {
                itemEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
            } else {
                const delta = (direction === "down" ? 1 : -1) * count * 190;
                container.scrollBy({ top: delta, behavior: "smooth" });
            }
        });
    };

    useImperativeHandle(ref, () => ({
        scrollDown: (steps = 1) => scrollBySteps("down", steps),
        scrollUp: (steps = 1) => scrollBySteps("up", steps),
        flexHorizontal: () => triggerAccordionFlex("wide"),
        flexVertical: () => triggerAccordionFlex("tall"),
        flexBalanced: () => triggerAccordionFlex("balanced"),
    }));

    const panelGeometry = useMemo(() => {
        if (stretchAxis === "wide") {
            return {
                width: "min(620px, calc(100vw - 40px))",
                maxHeight: "min(76vh, 690px)",
                scaleX: 1.03,
                scaleY: 0.985,
                skewX: -0.8,
            };
        }
        if (stretchAxis === "tall") {
            return {
                width: "min(450px, calc(100vw - 40px))",
                maxHeight: "min(86vh, 820px)",
                scaleX: 0.985,
                scaleY: 1.03,
                skewX: 0.7,
            };
        }
        return {
            width: "min(490px, calc(100vw - 40px))",
            maxHeight: "min(82vh, 760px)",
            scaleX: 1,
            scaleY: 1,
            skewX: 0,
        };
    }, [stretchAxis]);

    return (
        <AnimatePresence>
            {open ? (
                <motion.aside
                    key={`accordion-drawer-${pulseKey}`}
                    initial={{
                        opacity: 0,
                        x: -36,
                        y: 12,
                        scaleX: 0.86,
                        scaleY: 0.78,
                        skewX: -2,
                    }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        width: panelGeometry.width,
                        maxHeight: panelGeometry.maxHeight,
                        scaleX: [0.965, panelGeometry.scaleX * 1.015, panelGeometry.scaleX],
                        scaleY: [0.955, panelGeometry.scaleY * 1.02, panelGeometry.scaleY],
                        skewX: [panelGeometry.skewX, -panelGeometry.skewX * 0.5, 0],
                    }}
                    exit={{
                        opacity: 0,
                        x: -28,
                        scaleX: 0.9,
                        scaleY: 0.85,
                        transition: { duration: 0.22, ease: "easeIn" },
                    }}
                    transition={{
                        type: "spring",
                        stiffness: 230,
                        damping: 20,
                        mass: 0.85,
                    }}
                    style={{ transformOrigin: "left top" }}
                    className="fixed left-4 top-28 z-40 flex flex-col overflow-hidden rounded-[28px] border border-[#0A44CA]/20 bg-white/45 text-[#0A44CA] shadow-[0_20px_50px_rgba(10,68,202,0.14)] backdrop-blur-xl"
                >
                    {/* Animated ambient harmonic sheen inside transparent glass */}
                    <motion.div
                        aria-hidden="true"
                        animate={{
                            x: ["-25%", "35%", "-25%"],
                            y: ["-15%", "20%", "-15%"],
                            scale: [1, 1.16, 1],
                            opacity: [0.22, 0.42, 0.22],
                        }}
                        transition={{
                            duration: 5.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-[#3B82F6]/30 via-[#60A5FA]/20 to-transparent blur-2xl"
                    />

                    {/* Header */}
                    <div className="relative z-10 flex items-center justify-between border-b border-[#0A44CA]/12 bg-white/35 px-4 py-3.5 backdrop-blur-md">
                        <div className="flex items-center gap-2.5">
                            <motion.div
                                animate={{
                                    scaleY: [1, 1.18, 0.92, 1],
                                    scaleX: [1, 0.95, 1.06, 1],
                                }}
                                transition={{
                                    duration: 2.6,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0A44CA]/90 text-white shadow-sm"
                            >
                                <Search className="h-4 w-4" />
                            </motion.div>
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-[14px] font-bold tracking-tight text-[#0A44CA]">
                                        Пошук по блогу
                                    </span>
                                    <span className="rounded-full border border-[#0A44CA]/20 bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-[#0A44CA]">
                                        {filteredPosts.length}
                                    </span>
                                </div>
                                <p className="text-[11px] text-[#0A44CA]/70">
                                    Гармошка реагує на голос і розтягується динамічно
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() =>
                                    triggerAccordionFlex(stretchAxis === "wide" ? "tall" : "wide")
                                }
                                title="Розтягнути гармошку"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0A44CA]/15 bg-white/65 text-[#0A44CA] transition hover:bg-white"
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Закрити пошук"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0A44CA]/15 bg-white/65 text-[#0A44CA] transition hover:bg-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Filter input */}
                    <div className="relative z-10 border-b border-[#0A44CA]/10 bg-white/25 px-4 py-2.5 backdrop-blur-sm">
                        <div className="relative flex items-center">
                            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#0A44CA]/55" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => onQueryChange?.(e.target.value)}
                                placeholder="Фільтр статей або скажіть голос…"
                                className="w-full rounded-2xl border border-[#0A44CA]/15 bg-white/75 py-2 pl-8 pr-8 text-[12.5px] font-medium text-[#0A44CA] placeholder-[#0A44CA]/45 outline-none transition focus:border-[#0A44CA]/40 focus:bg-white/95"
                            />
                            {query ? (
                                <button
                                    type="button"
                                    onClick={() => onQueryChange?.("")}
                                    className="absolute right-2.5 text-[11px] font-semibold text-[#0A44CA]/65 hover:text-[#0A44CA]"
                                >
                                    ×
                                </button>
                            ) : null}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#0A44CA]/65">
                            <span>«стаття 2», «скроль вниз/вверх», «на 2 вниз»</span>
                            <span className="font-medium text-[#0A44CA]/80">
                                {stretchAxis === "wide"
                                    ? "↔ Ширше"
                                    : stretchAxis === "tall"
                                      ? "↕ Вище"
                                      : "✦ Гармонія"}
                            </span>
                        </div>
                    </div>

                    {/* Accordion Posts List */}
                    <div
                        ref={listRef}
                        className="relative z-10 flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3"
                    >
                        {loading ? (
                            <div className="space-y-2.5 py-2">
                                {[1, 2, 3, 4].map((n) => (
                                    <motion.div
                                        key={n}
                                        animate={{ opacity: [0.45, 0.85, 0.45], scaleX: [0.98, 1.01, 0.98] }}
                                        transition={{ duration: 1.5, repeat: Infinity, delay: n * 0.12 }}
                                        className="h-16 rounded-2xl border border-[#0A44CA]/15 bg-white/50"
                                    />
                                ))}
                            </div>
                        ) : filteredPosts.length === 0 ? (
                            <div className="rounded-2xl border border-[#0A44CA]/15 bg-white/55 px-4 py-8 text-center">
                                <p className="text-[13px] font-semibold text-[#0A44CA]">
                                    Статей не знайдено
                                </p>
                                <p className="mt-1 text-[11.5px] text-[#0A44CA]/65">
                                    Спробуйте змінити запит або скажіть іншу назву голосом.
                                </p>
                            </div>
                        ) : (
                            filteredPosts.map((post, idx) => {
                                const postId = post.id || post._id || idx;
                                const isSelected = idx === activeIndex;
                                const isExpanded = expandedId === postId || isSelected;
                                const titleText = getTitleText(post);
                                const excerptText = getExcerptText(post);

                                return (
                                    <motion.div
                                        key={postId}
                                        data-post-idx={idx}
                                        layout
                                        initial={{ opacity: 0, y: 10, scaleY: 0.88 }}
                                        animate={{
                                            opacity: 1,
                                            y: 0,
                                            scaleY: isSelected ? [1, 1.035, 1] : [1, 1.01, 1],
                                            scaleX: isSelected ? [1, 1.02, 1] : 1,
                                        }}
                                        transition={{
                                            layout: { type: "spring", stiffness: 260, damping: 24 },
                                            scaleY: {
                                                duration: isSelected ? 2.4 : 3.6 + (idx % 3) * 0.5,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                                delay: idx * 0.14,
                                            },
                                            scaleX: {
                                                duration: 2.8,
                                                repeat: Infinity,
                                                ease: "easeInOut",
                                            },
                                        }}
                                        onMouseEnter={() => {
                                            setActiveIndex(idx);
                                            setExpandedId(postId);
                                        }}
                                        className={
                                            "group overflow-hidden rounded-2xl border transition-colors " +
                                            (isSelected
                                                ? "border-[#0A44CA]/45 bg-white/75 shadow-[0_10px_28px_rgba(10,68,202,0.14)] backdrop-blur-md"
                                                : "border-[#0A44CA]/15 bg-white/45 hover:bg-white/65 backdrop-blur-sm")
                                        }
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setActiveIndex(idx);
                                                setExpandedId(postId);
                                                onSelectPost?.(post);
                                            }}
                                            className="flex w-full items-start justify-between gap-2.5 px-3.5 py-3 text-left"
                                        >
                                            <div className="flex min-w-0 items-start gap-2.5">
                                                <motion.span
                                                    animate={
                                                        isSelected
                                                            ? { scale: [1, 1.12, 1] }
                                                            : { scale: 1 }
                                                    }
                                                    transition={{
                                                        duration: 2,
                                                        repeat: Infinity,
                                                        ease: "easeInOut",
                                                    }}
                                                    className={
                                                        "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold " +
                                                        (isSelected
                                                            ? "bg-[#0A44CA] text-white shadow-sm"
                                                            : "bg-[#0A44CA]/12 text-[#0A44CA]")
                                                    }
                                                >
                                                    {idx + 1}
                                                </motion.span>
                                                <div className="min-w-0 flex-1">
                                                    <div className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#0A44CA]">
                                                        {titleText}
                                                    </div>
                                                    {excerptText ? (
                                                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[#0A44CA]/70">
                                                            {excerptText}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <ChevronDown
                                                className={
                                                    "mt-1 h-4 w-4 shrink-0 text-[#0A44CA]/65 transition-transform duration-300 " +
                                                    (isExpanded ? "rotate-180 text-[#0A44CA]" : "")
                                                }
                                            />
                                        </button>

                                        {/* Accordion expandable action tray */}
                                        <AnimatePresence initial={false}>
                                            {isExpanded ? (
                                                <motion.div
                                                    key="accordion-tray"
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{
                                                        height: { type: "spring", stiffness: 280, damping: 26 },
                                                        opacity: { duration: 0.2 },
                                                    }}
                                                    className="overflow-hidden border-t border-[#0A44CA]/10 bg-white/40"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                                                        <span className="max-w-[190px] truncate font-mono text-[10.5px] text-[#0A44CA]/65">
                                                            /{post.slug || "article"}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => onSelectPost?.(post)}
                                                            className="rounded-xl bg-[#0A44CA] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#0A44CA]/90"
                                                        >
                                                            Скажіть «{idx + 1}» або натисніть
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            ) : null}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer controls */}
                    <div className="relative z-10 flex items-center justify-between border-t border-[#0A44CA]/12 bg-white/35 px-3.5 py-2.5 backdrop-blur-md">
                        <div className="flex items-center gap-1.5">
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.94, scaleY: 0.88 }}
                                onClick={() => scrollBySteps("up", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white/75 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] transition hover:bg-white"
                            >
                                <ArrowUp className="h-3.5 w-3.5" />
                                Вверх
                            </motion.button>
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.94, scaleY: 1.08 }}
                                onClick={() => scrollBySteps("down", 1)}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white/75 px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] transition hover:bg-white"
                            >
                                <ArrowDown className="h-3.5 w-3.5" />
                                Вниз
                            </motion.button>
                        </div>

                        <span className="text-[11px] font-semibold text-[#0A44CA]/75">
                            {filteredPosts.length > 0
                                ? `${Math.min(activeIndex + 1, filteredPosts.length)} / ${filteredPosts.length}`
                                : "0 / 0"}
                        </span>
                    </div>
                </motion.aside>
            ) : null}
        </AnimatePresence>
    );
});

export default BlogSearchDrawer;
