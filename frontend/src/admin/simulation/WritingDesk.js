import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Search, Sparkles, X } from "lucide-react";

const WritingDesk = forwardRef(function WritingDesk(
    {
        step = "slug",
        slug = "",
        postTitle = "",
        metaDescription = "",
        text = "",
        busy = false,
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
    const [activeLine, setActiveLine] = useState(1);
    const [matchIndex, setMatchIndex] = useState(0);
    const [totalMatches, setTotalMatches] = useState(0);

    const lines = useMemo(() => {
        const splitLines = String(text || "").split("\n");
        return splitLines.length > 0 ? splitLines : [""];
    }, [text]);

    const scrollToLineIndex = (lineIdx) => {
        const el = bodyRef.current;
        if (!el) return;
        const computed = window.getComputedStyle(el);
        const lineHeight = parseFloat(computed.lineHeight) || 24;
        const clampedIdx = Math.min(Math.max(0, lineIdx), Math.max(0, lines.length - 1));
        const scrollTarget = Math.max(0, clampedIdx * lineHeight - el.clientHeight * 0.3);
        el.scrollTop = scrollTarget;
    };

    const scrollToBottom = () => {
        if (step !== "body") {
            onStepChange?.("body");
        }
        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            el.scrollTop = el.scrollHeight;
            el.focus();
            const len = el.value?.length || 0;
            el.setSelectionRange(len, len);
            setActiveLine(lines.length);
        });
    };

    const scrollToTop = () => {
        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            el.scrollTop = 0;
            el.focus();
            el.setSelectionRange(0, 0);
            setActiveLine(1);
        });
    };

    const jumpToLine = (lineNumber) => {
        const targetLine = Math.max(1, Number(lineNumber) || 1);
        if (step !== "body") {
            onStepChange?.("body");
        }
        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            scrollToLineIndex(targetLine - 1);
            el.focus();

            const allLines = (el.value || "").split("\n");
            let charPos = 0;
            for (let i = 0; i < Math.min(targetLine - 1, allLines.length); i++) {
                charPos += allLines[i].length + 1;
            }
            el.setSelectionRange(charPos, charPos);
            setActiveLine(targetLine);
        });
    };

    const locateParagraphRange = (fullText, indexOrLast) => {
        const paragraphs = fullText.split(/\n\s*\n/);
        if (!paragraphs.length) return null;

        const targetIdx =
            indexOrLast === "last"
                ? paragraphs.length - 1
                : Math.min(Math.max(0, (Number(indexOrLast) || 1) - 1), paragraphs.length - 1);

        let searchFrom = 0;
        for (let i = 0; i < targetIdx; i++) {
            const foundIdx = fullText.indexOf(paragraphs[i], searchFrom);
            searchFrom = foundIdx >= 0 ? foundIdx + paragraphs[i].length : searchFrom;
        }
        const actualStart = fullText.indexOf(paragraphs[targetIdx], searchFrom);
        const safeStart = actualStart >= 0 ? actualStart : 0;
        const safeEnd = safeStart + paragraphs[targetIdx].length;
        return { start: safeStart, end: safeEnd, index: targetIdx + 1 };
    };

    const jumpToParagraph = (indexOrLast, shouldSelect = false) => {
        if (step !== "body") {
            onStepChange?.("body");
        }
        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            const fullText = el.value || "";
            const range = locateParagraphRange(fullText, indexOrLast);
            if (!range) return;

            const lineNum = fullText.slice(0, range.start).split("\n").length;
            scrollToLineIndex(lineNum - 1);
            el.focus();
            if (shouldSelect) {
                el.setSelectionRange(range.start, range.end);
            } else {
                el.setSelectionRange(range.start, range.start);
            }
            setActiveLine(lineNum);
        });
        return true;
    };

    const getSelectionInfo = () => {
        const el = bodyRef.current;
        if (!el) return null;
        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? 0;
        return {
            start,
            end,
            selectedText: end > start ? String(text || "").slice(start, end) : "",
        };
    };

    const focusWordSearch = () => {
        requestAnimationFrame(() => {
            searchInputRef.current?.focus();
        });
    };

    const selectOccurrence = (needle, occurrenceIdx = 0) => {
        const el = bodyRef.current;
        const fullText = String(text || "");
        const cleanNeedle = (needle || "").trim();
        if (!el || !cleanNeedle) return false;

        const lowerText = fullText.toLowerCase();
        const lowerNeedle = cleanNeedle.toLowerCase();
        const positions = [];
        let fromPos = 0;
        while (fromPos < lowerText.length) {
            const found = lowerText.indexOf(lowerNeedle, fromPos);
            if (found === -1) break;
            positions.push(found);
            fromPos = found + Math.max(1, lowerNeedle.length);
        }

        if (!positions.length) {
            setTotalMatches(0);
            setMatchIndex(0);
            onWordSearchMatch?.(cleanNeedle, false, null, 0, 0);
            return false;
        }

        const safeIdx = ((occurrenceIdx % positions.length) + positions.length) % positions.length;
        const pos = positions[safeIdx];
        const lineNum = fullText.slice(0, pos).split("\n").length;

        setTotalMatches(positions.length);
        setMatchIndex(safeIdx);
        scrollToLineIndex(lineNum - 1);
        el.focus();
        el.setSelectionRange(pos, pos + cleanNeedle.length);
        setActiveLine(lineNum);
        onWordSearchMatch?.(cleanNeedle, true, lineNum, safeIdx + 1, positions.length);
        return true;
    };

    const findAndJumpToPhrase = (phrase) => {
        const needle = (phrase || "").trim();
        if (!needle) return false;
        onWordSearchQueryChange?.(needle);

        if (step !== "body") {
            onStepChange?.("body");
        }

        requestAnimationFrame(() => {
            selectOccurrence(needle, 0);
        });
        return true;
    };

    const cycleMatch = (delta = 1) => {
        if (!wordSearchQuery.trim()) return false;
        if (step !== "body") {
            onStepChange?.("body");
        }
        requestAnimationFrame(() => {
            selectOccurrence(wordSearchQuery.trim(), matchIndex + delta);
        });
        return true;
    };

    useImperativeHandle(ref, () => ({
        scrollToBottom,
        scrollToTop,
        jumpToLine,
        jumpToParagraph,
        getSelectionInfo,
        focusWordSearch,
        findAndJumpToPhrase,
        nextMatch: () => cycleMatch(1),
        prevMatch: () => cycleMatch(-1),
    }));

    useEffect(() => {
        const updateCurrentLineFromCaret = () => {
            const el = bodyRef.current;
            if (!el) return;
            const pos = el.selectionStart || 0;
            const lineNum = (el.value || "").slice(0, pos).split("\n").length;
            setActiveLine(lineNum);
        };
        const el = bodyRef.current;
        if (!el) return;
        el.addEventListener("click", updateCurrentLineFromCaret);
        el.addEventListener("keyup", updateCurrentLineFromCaret);
        return () => {
            el.removeEventListener("click", updateCurrentLineFromCaret);
            el.removeEventListener("keyup", updateCurrentLineFromCaret);
        };
    }, [step]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[560px] rounded-[26px] border border-[#0A44CA]/15 bg-white/95 p-5 shadow-[0_22px_60px_rgba(10,68,202,0.14)] backdrop-blur-xl"
        >
            <div className="flex items-center justify-between gap-3 border-b border-[#0A44CA]/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A44CA] text-white shadow-sm">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-[14.5px] font-bold text-[#0A44CA]">
                            Голосовий редактор статті
                        </h2>
                        <p className="text-[11px] text-[#0A44CA]/65">
                            Рядок #{activeLine} з {lines.length} • «стерти слово», «стерти виділене», «скасувати»
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0A44CA]/15 bg-white px-3 text-[11.5px] font-semibold text-[#0A44CA] transition hover:bg-[#0A44CA]/5"
                >
                    <X className="h-3.5 w-3.5" />
                    Закрити статтю
                </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { id: "slug", label: "1. Слаг" },
                        { id: "title", label: "2. Заголовок" },
                        { id: "body", label: "3. Текст" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onStepChange?.(tab.id)}
                            className={
                                "rounded-full px-3 py-1 text-[11.5px] font-semibold transition " +
                                (step === tab.id
                                    ? "bg-[#0A44CA] text-white shadow-sm"
                                    : "border border-[#0A44CA]/15 bg-[#F8FAFF] text-[#0A44CA]/75 hover:bg-[#0A44CA]/5")
                            }
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Word/phrase search input + match cycling inside article */}
                <div className="flex items-center gap-1">
                    <div className="relative flex items-center">
                        <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#0A44CA]/50" />
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={wordSearchQuery}
                            onChange={(e) => {
                                onWordSearchQueryChange?.(e.target.value);
                                if (e.target.value.trim()) {
                                    findAndJumpToPhrase(e.target.value);
                                } else {
                                    setTotalMatches(0);
                                    setMatchIndex(0);
                                }
                            }}
                            placeholder="Пошук слова або фрази…"
                            className="w-44 rounded-xl border border-[#0A44CA]/15 bg-[#F8FAFF] py-1.5 pl-8 pr-6 text-[11.5px] font-medium text-[#0A44CA] placeholder-[#0A44CA]/45 outline-none transition focus:border-[#0A44CA]/45 focus:bg-white"
                        />
                        {wordSearchQuery ? (
                            <button
                                type="button"
                                onClick={() => {
                                    onWordSearchQueryChange?.("");
                                    setTotalMatches(0);
                                    setMatchIndex(0);
                                }}
                                className="absolute right-2 text-[11px] font-bold text-[#0A44CA]/60 hover:text-[#0A44CA]"
                            >
                                ×
                            </button>
                        ) : null}
                    </div>

                    {totalMatches > 0 ? (
                        <div className="flex items-center gap-0.5 rounded-xl border border-[#0A44CA]/15 bg-[#F2F6FF] px-1.5 py-1 text-[10.5px] font-semibold text-[#0A44CA]">
                            <span>{matchIndex + 1}/{totalMatches}</span>
                            <button
                                type="button"
                                onClick={() => cycleMatch(-1)}
                                title="Попередній збіг"
                                className="rounded p-0.5 hover:bg-white"
                            >
                                <ChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => cycleMatch(1)}
                                title="Наступний збіг"
                                className="rounded p-0.5 hover:bg-white"
                            >
                                <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="mt-3.5 space-y-3">
                <div>
                    <label className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        SEO Slug
                    </label>
                    <div className="mt-1 truncate rounded-xl border border-[#0A44CA]/12 bg-[#F8FAFF] px-3 py-1.5 font-mono text-[12px] text-[#0A44CA]">
                        /{slug || "slug-statti"}
                    </div>
                </div>

                <div>
                    <label className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        Заголовок статті
                    </label>
                    <div className="mt-1 rounded-xl border border-[#0A44CA]/12 bg-[#F8FAFF] px-3 py-2 text-[13.5px] font-bold text-[#0A44CA]">
                        {postTitle || "Заголовок ще не задано…"}
                    </div>
                </div>

                {metaDescription ? (
                    <div>
                        <label className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                            SEO Meta Description
                        </label>
                        <div className="mt-1 rounded-xl border border-[#0A44CA]/12 bg-[#F2F6FF] px-3 py-1.5 text-[11.5px] text-[#0A44CA]/85">
                            {metaDescription}
                        </div>
                    </div>
                ) : null}

                <div>
                    <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        <span>Текст статті • Рядків: {lines.length}</span>
                        <span className="font-mono text-[10.5px] text-[#0A44CA]">
                            {busy ? "Диктування…" : `Рядок ${activeLine} / ${lines.length}`}
                        </span>
                    </div>

                    <div className="relative mt-2 flex max-h-[240px] overflow-y-auto rounded-2xl border border-[#0A44CA]/15 bg-[#F8FAFF]">
                        <div className="select-none border-r border-[#0A44CA]/10 bg-[#EFF4FF] px-2.5 py-2.5 text-right font-mono text-[10.5px] leading-[24px] text-[#0A44CA]/50">
                            {lines.map((_, i) => (
                                <div
                                    key={i + 1}
                                    onClick={() => jumpToLine(i + 1)}
                                    className={
                                        "cursor-pointer transition hover:text-[#0A44CA] " +
                                        (activeLine === i + 1 ? "font-bold text-[#0A44CA]" : "")
                                    }
                                >
                                    {i + 1}
                                </div>
                            ))}
                        </div>
                        <textarea
                            ref={bodyRef}
                            rows={Math.max(7, Math.min(lines.length, 10))}
                            value={text}
                            readOnly
                            placeholder="Текст статті з’являтиметься тут під час диктування…"
                            className="w-full resize-none bg-transparent px-3 py-2.5 font-sans text-[13px] leading-[24px] text-[#0A44CA] outline-none"
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
});

export default WritingDesk;
