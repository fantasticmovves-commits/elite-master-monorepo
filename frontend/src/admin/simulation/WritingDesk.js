import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Columns2, Maximize2, Search, X } from "lucide-react";

const STEPS = [
    { key: "slug", label: "1. Слаг (URL)" },
    { key: "title", label: "2. Заголовок" },
    { key: "body", label: "3. Текст статті" },
];

/**
 * Calculates accurate scrollTop inside a textarea so the target character index
 * is smoothly centered and clearly visible inside the viewport.
 */
function scrollTextareaToCharIndex(el, text, charIndex) {
    if (!el) return;
    const clampedIdx = Math.max(0, Math.min(charIndex, text.length));
    const style = window.getComputedStyle(el);
    const mirror = document.createElement("div");

    const propsToCopy = [
        "boxSizing",
        "width",
        "paddingTop",
        "paddingRight",
        "paddingBottom",
        "paddingLeft",
        "borderTopWidth",
        "borderRightWidth",
        "borderBottomWidth",
        "borderLeftWidth",
        "fontStyle",
        "fontVariant",
        "fontWeight",
        "fontStretch",
        "fontSize",
        "lineHeight",
        "fontFamily",
        "letterSpacing",
        "wordSpacing",
        "textIndent",
        "textTransform",
    ];
    propsToCopy.forEach((prop) => {
        mirror.style[prop] = style[prop];
    });

    mirror.style.position = "absolute";
    mirror.style.visibility = "hidden";
    mirror.style.pointerEvents = "none";
    mirror.style.top = "-9999px";
    mirror.style.left = "-9999px";
    mirror.style.whiteSpace = "pre-wrap";
    mirror.style.wordWrap = "break-word";
    mirror.style.overflowWrap = "break-word";
    mirror.style.height = "auto";
    mirror.style.minHeight = "0";
    mirror.style.maxHeight = "none";
    mirror.style.width = `${el.clientWidth}px`;

    const beforeText = text.slice(0, clampedIdx);
    const marker = document.createElement("span");
    marker.textContent = text.slice(clampedIdx, clampedIdx + 1) || "|";

    mirror.textContent = beforeText;
    mirror.appendChild(marker);
    document.body.appendChild(mirror);

    const markerOffsetTop = marker.offsetTop;
    document.body.removeChild(mirror);

    const targetScrollTop = Math.max(0, markerOffsetTop - el.clientHeight * 0.42);
    el.scrollTo({
        top: targetScrollTop,
        behavior: "smooth",
    });
}

/**
 * Live 3-step article composer for L.U.N.O.S. SPACE.
 * Supports half-screen and fullscreen editor modes, accurate auto-scroll to selected words/matches,
 * line jump (1..500), and paragraph jump/select.
 */
const WritingDesk = forwardRef(function WritingDesk(
    {
        step = "slug",
        slug,
        postTitle,
        metaDescription = "",
        text,
        busy,
        isFullscreen = false,
        onToggleFullscreen,
        wordSearchQuery = "",
        onWordSearchQueryChange,
        onWordSearchMatch,
        onStepChange,
        onClose,
    },
    ref
) {
    const bodyRef = useRef(null);
    const searchInputRef = useRef(null);
    const [activeLine, setActiveLine] = useState(null);
    const [matchIndex, setMatchIndex] = useState(0);

    const lines = useMemo(() => String(text || "").split("\n"), [text]);

    const matchPositions = useMemo(() => {
        const term = (wordSearchQuery || "").trim().toLowerCase();
        if (!term) return [];
        const lower = String(text || "").toLowerCase();
        const positions = [];
        let from = 0;
        while (from < lower.length) {
            const idx = lower.indexOf(term, from);
            if (idx === -1) break;
            positions.push(idx);
            from = idx + Math.max(1, term.length);
        }
        return positions;
    }, [text, wordSearchQuery]);

    // Auto-scroll to bottom when dictating new text (unless searching/selecting a word)
    useEffect(() => {
        if (step === "body" && bodyRef.current && !wordSearchQuery) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [text, step, wordSearchQuery]);

    const jumpToMatchAt = (targetIdx, overrideTerm) => {
        const term = (overrideTerm !== undefined ? overrideTerm : wordSearchQuery || "").trim();
        if (!term) return false;
        const src = String(text || "");
        const lower = src.toLowerCase();
        const positions = [];
        let from = 0;
        while (from < lower.length) {
            const idx = lower.indexOf(term.toLowerCase(), from);
            if (idx === -1) break;
            positions.push(idx);
            from = idx + Math.max(1, term.length);
        }
        if (!positions.length) {
            onWordSearchMatch?.(term, false, null, 0, 0);
            return false;
        }

        const wrappedIdx = ((targetIdx % positions.length) + positions.length) % positions.length;
        setMatchIndex(wrappedIdx);
        const charIdx = positions[wrappedIdx];
        const lineNum = src.slice(0, charIdx).split("\n").length;
        setActiveLine(lineNum);

        if (step !== "body") {
            onStepChange?.("body");
        }
        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            el.focus({ preventScroll: true });
            el.setSelectionRange(charIdx, charIdx + term.length);
            scrollTextareaToCharIndex(el, src, charIdx);
        });
        onWordSearchMatch?.(term, true, lineNum, wrappedIdx + 1, positions.length);
        return true;
    };

    useImperativeHandle(ref, () => ({
        scrollToBottom: () => {
            if (step !== "body") onStepChange?.("body");
            requestAnimationFrame(() => {
                const el = bodyRef.current;
                if (!el) return;
                el.focus({ preventScroll: true });
                const len = el.value.length;
                el.setSelectionRange(len, len);
                el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
            });
        },
        scrollToTop: () => {
            if (step !== "body") onStepChange?.("body");
            requestAnimationFrame(() => {
                const el = bodyRef.current;
                if (!el) return;
                el.focus({ preventScroll: true });
                el.setSelectionRange(0, 0);
                el.scrollTo({ top: 0, behavior: "smooth" });
            });
        },
        jumpToLine: (lineNumber) => {
            if (step !== "body") onStepChange?.("body");
            requestAnimationFrame(() => {
                const el = bodyRef.current;
                if (!el) return;
                const src = String(text || "");
                const allLines = src.split("\n");
                const targetLine = Math.min(Math.max(1, Number(lineNumber) || 1), Math.max(1, allLines.length));
                let charStart = 0;
                for (let i = 0; i < targetLine - 1; i++) {
                    charStart += (allLines[i]?.length || 0) + 1;
                }
                const lineLen = allLines[targetLine - 1]?.length || 0;
                setActiveLine(targetLine);
                el.focus({ preventScroll: true });
                el.setSelectionRange(charStart, charStart + lineLen);
                scrollTextareaToCharIndex(el, src, charStart);
            });
        },
        jumpToParagraph: (indexOrLast, selectWhole = false) => {
            if (step !== "body") onStepChange?.("body");
            requestAnimationFrame(() => {
                const el = bodyRef.current;
                if (!el) return;
                const src = String(text || "");
                const paraRegex = /[^\n]+(?:\n(?!\n)[^\n]+)*/g;
                const blocks = [];
                let m;
                while ((m = paraRegex.exec(src)) !== null) {
                    blocks.push({ start: m.index, end: m.index + m[0].length });
                }
                if (!blocks.length) return;
                const targetIdx =
                    indexOrLast === "last"
                        ? blocks.length - 1
                        : Math.min(Math.max(0, (Number(indexOrLast) || 1) - 1), blocks.length - 1);
                const target = blocks[targetIdx];
                const lineNum = src.slice(0, target.start).split("\n").length;
                setActiveLine(lineNum);
                el.focus({ preventScroll: true });
                el.setSelectionRange(target.start, selectWhole ? target.end : target.start);
                scrollTextareaToCharIndex(el, src, target.start);
            });
        },
        getSelectionInfo: () => {
            const el = bodyRef.current;
            if (!el) return null;
            const start = el.selectionStart ?? 0;
            const end = el.selectionEnd ?? 0;
            return {
                start,
                end,
                selectedText: String(text || "").slice(start, end),
            };
        },
        focusWordSearch: () => {
            searchInputRef.current?.focus();
        },
        findAndJumpToPhrase: (phrase) => {
            const clean = (phrase || "").trim();
            onWordSearchQueryChange?.(clean);
            setMatchIndex(0);
            jumpToMatchAt(0, clean);
        },
        nextMatch: () => jumpToMatchAt(matchIndex + 1),
        prevMatch: () => jumpToMatchAt(matchIndex - 1),
    }));

    return (
        <motion.div
            initial={{ opacity: 0, x: -24, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.98 }}
            transition={{ duration: 0.35 }}
            className={
                "pointer-events-auto flex flex-col border border-[#0A44CA]/15 bg-white/95 shadow-[0_24px_60px_rgba(10,68,202,0.12)] backdrop-blur-xl transition-all duration-300 " +
                (isFullscreen
                    ? "fixed inset-x-3 bottom-3 top-[6.4rem] z-40 rounded-3xl p-4 sm:inset-x-5 sm:p-5 md:pr-[24rem]"
                    : "w-full max-w-[33rem] rounded-3xl p-5")
            }
        >
            {/* Header + screen mode buttons + close button */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#0A44CA]/10 pb-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                    {STEPS.map((s, idx) => {
                        const active = step === s.key;
                        const done =
                            (s.key === "slug" && (step === "title" || step === "body")) ||
                            (s.key === "title" && step === "body");
                        return (
                            <button
                                key={s.key}
                                type="button"
                                onClick={() => onStepChange?.(s.key)}
                                className={
                                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition " +
                                    (active
                                        ? "bg-[#0A44CA] text-white shadow-sm"
                                        : done
                                          ? "bg-emerald-50 text-emerald-700"
                                          : "bg-[#0A44CA]/[0.05] text-[#0A44CA]/60 hover:bg-[#0A44CA]/10")
                                }
                            >
                                {done ? <Check className="h-3 w-3" /> : null}
                                <span>{s.label}</span>
                                {idx < STEPS.length - 1 ? <ChevronRight className="h-3 w-3 opacity-40" /> : null}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onToggleFullscreen?.(false)}
                        title="Голосовий еквівалент: «На пів екрана»"
                        className={
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition " +
                            (!isFullscreen
                                ? "border-[#0A44CA] bg-[#0A44CA] text-white shadow-sm"
                                : "border-[#0A44CA]/20 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5")
                        }
                    >
                        <Columns2 className="h-3.5 w-3.5" />
                        <span>На пів екрана</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onToggleFullscreen?.(true)}
                        title="Голосовий еквівалент: «На весь екран»"
                        className={
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition " +
                            (isFullscreen
                                ? "border-[#0A44CA] bg-[#0A44CA] text-white shadow-sm"
                                : "border-[#0A44CA]/20 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5")
                        }
                    >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>На весь екран</span>
                    </button>

                    {onClose ? (
                        <button
                            type="button"
                            onClick={onClose}
                            title="Закрити статтю («закрити статтю»)"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0A44CA]/15 bg-white text-[#0A44CA]/70 transition hover:bg-red-50 hover:text-red-600"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Word search bar with Next / Prev navigation */}
            <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-[#0A44CA]/15 bg-[#F8FAFF] px-3 py-1.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#0A44CA]/55" />
                <input
                    ref={searchInputRef}
                    type="text"
                    value={wordSearchQuery}
                    onChange={(e) => {
                        const v = e.target.value;
                        onWordSearchQueryChange?.(v);
                        setMatchIndex(0);
                        if (v.trim()) jumpToMatchAt(0, v);
                    }}
                    placeholder="Пошук / виділення слова («виділи слово ...»)"
                    className="w-full bg-transparent text-[12px] text-slate-800 placeholder:text-[#0A44CA]/40 focus:outline-none"
                />
                {matchPositions.length > 0 ? (
                    <div className="flex shrink-0 items-center gap-1">
                        <span className="rounded bg-[#0A44CA]/10 px-1.5 py-0.5 text-[10.5px] font-bold text-[#0A44CA]">
                            {Math.min(matchIndex + 1, matchPositions.length)}/{matchPositions.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => jumpToMatchAt(matchIndex - 1)}
                            title="Попередній збіг"
                            className="rounded p-0.5 text-[#0A44CA] hover:bg-[#0A44CA]/10"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => jumpToMatchAt(matchIndex + 1)}
                            title="Наступний збіг"
                            className="rounded p-0.5 text-[#0A44CA] hover:bg-[#0A44CA]/10"
                        >
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                ) : null}
                {wordSearchQuery ? (
                    <button
                        type="button"
                        onClick={() => {
                            onWordSearchQueryChange?.("");
                            setMatchIndex(0);
                            setActiveLine(null);
                        }}
                        className="text-[#0A44CA]/45 hover:text-[#0A44CA]"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                ) : null}
            </div>

            {/* Step 1: Slug */}
            <div
                onClick={() => onStepChange?.("slug")}
                className={
                    "mb-2 cursor-pointer rounded-2xl border px-3.5 py-2 transition " +
                    (step === "slug"
                        ? "border-[#0A44CA]/40 bg-[#0A44CA]/[0.04]"
                        : "border-transparent bg-slate-50/70 hover:border-[#0A44CA]/15")
                }
            >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                    <span>SEO Слаг (URL)</span>
                    {step === "slug" ? <span className="text-[#0A44CA]">Скажіть «закрити слаг»</span> : null}
                </div>
                <div className="mt-0.5 truncate font-mono text-[12.5px] font-semibold text-[#0A44CA]">
                    {slug ? `/blog/${slug}` : <span className="font-sans font-normal text-[#0A44CA]/35">Надиктуйте слаг…</span>}
                </div>
            </div>

            {/* Step 2: Article Title */}
            <div
                onClick={() => onStepChange?.("title")}
                className={
                    "mb-2 cursor-pointer rounded-2xl border px-3.5 py-2 transition " +
                    (step === "title"
                        ? "border-[#0A44CA]/40 bg-[#0A44CA]/[0.04]"
                        : "border-transparent bg-slate-50/70 hover:border-[#0A44CA]/15")
                }
            >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                    <span>Заголовок статті</span>
                    {step === "title" ? <span className="text-[#0A44CA]">Скажіть «закінчити заголовок»</span> : null}
                </div>
                <div className="mt-0.5 line-clamp-1 text-[14px] font-bold text-[#0F172A]">
                    {postTitle || <span className="font-normal text-[#0A44CA]/35">Назва з’явиться тут…</span>}
                </div>
                {metaDescription ? (
                    <div className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                        Meta: {metaDescription}
                    </div>
                ) : null}
            </div>

            {/* Step 3: Article Body with line indicator + scroll controls */}
            <div
                onClick={() => onStepChange?.("body")}
                className={
                    "flex min-h-0 flex-1 flex-col cursor-pointer rounded-2xl border px-3.5 py-2.5 transition " +
                    (step === "body"
                        ? "border-[#0A44CA]/40 bg-[#0A44CA]/[0.03]"
                        : "border-transparent bg-slate-50/70 hover:border-[#0A44CA]/15")
                }
            >
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#0A44CA]/60">
                    <div className="flex items-center gap-2">
                        <span>Текст статті</span>
                        <span className="rounded bg-[#0A44CA]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#0A44CA]">
                            Рядків: {lines.length}
                            {activeLine ? ` • #${activeLine}` : ""}
                        </span>
                    </div>
                    <span className="text-[10.5px] font-medium normal-case text-[#0A44CA]/65">
                        {busy ? "Записую…" : "«скрол вниз» • «на весь екран»"}
                    </span>
                </div>

                <textarea
                    ref={bodyRef}
                    readOnly
                    value={text}
                    placeholder="Надиктуйте текст статті: «новий абзац», «крапка», «кома», «виділи слово ...»"
                    className={
                        "w-full flex-1 resize-none bg-transparent text-[14px] leading-relaxed text-[#0F172A] placeholder:text-[#0A44CA]/35 focus:outline-none selection:bg-[#2563EB] selection:text-white " +
                        (isFullscreen ? "min-h-[260px]" : "h-40")
                    }
                />
            </div>
        </motion.div>
    );
});

export default WritingDesk;
