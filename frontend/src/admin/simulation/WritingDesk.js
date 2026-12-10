import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, X } from "lucide-react";

const WritingDesk = forwardRef(function WritingDesk(
    {
        step = "slug",
        slug = "",
        postTitle = "",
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

    const lines = useMemo(() => {
        const splitLines = String(text || "").split("\n");
        return splitLines.length > 0 ? splitLines : [""];
    }, [text]);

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
            const computed = window.getComputedStyle(el);
            const lineHeight = parseFloat(computed.lineHeight) || 24;
            const targetIdx = Math.min(targetLine - 1, Math.max(0, lines.length - 1));
            const scrollTarget = Math.max(0, targetIdx * lineHeight - el.clientHeight * 0.3);
            el.scrollTop = scrollTarget;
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

    const focusWordSearch = () => {
        requestAnimationFrame(() => {
            searchInputRef.current?.focus();
        });
    };

    const findAndJumpToPhrase = (phrase) => {
        const needle = (phrase || "").trim();
        if (!needle) return false;
        onWordSearchQueryChange?.(needle);

        if (step !== "body") {
            onStepChange?.("body");
        }

        requestAnimationFrame(() => {
            const el = bodyRef.current;
            if (!el) return;
            const fullText = el.value || "";
            const idx = fullText.toLowerCase().indexOf(needle.toLowerCase());
            if (idx === -1) {
                onWordSearchMatch?.(needle, false, null);
                return;
            }

            const beforeMatch = fullText.slice(0, idx);
            const lineNum = beforeMatch.split("\n").length;
            const computed = window.getComputedStyle(el);
            const lineHeight = parseFloat(computed.lineHeight) || 24;
            const scrollTarget = Math.max(0, (lineNum - 1) * lineHeight - el.clientHeight * 0.3);

            el.scrollTop = scrollTarget;
            el.focus();
            el.setSelectionRange(idx, idx + needle.length);
            setActiveLine(lineNum);
            onWordSearchMatch?.(needle, true, lineNum);
        });
        return true;
    };

    useImperativeHandle(ref, () => ({
        scrollToBottom,
        scrollToTop,
        jumpToLine,
        focusWordSearch,
        findAndJumpToPhrase,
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
                            Рядок #{activeLine} з {lines.length} • скажіть «рядок 1…500» або «пошук слова»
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

                {/* Word/phrase search input inside article */}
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
                            }
                        }}
                        placeholder="Пошук слова або фрази…"
                        className="w-48 rounded-xl border border-[#0A44CA]/15 bg-[#F8FAFF] py-1.5 pl-8 pr-6 text-[11.5px] font-medium text-[#0A44CA] placeholder-[#0A44CA]/45 outline-none transition focus:border-[#0A44CA]/45 focus:bg-white"
                    />
                    {wordSearchQuery ? (
                        <button
                            type="button"
                            onClick={() => onWordSearchQueryChange?.("")}
                            className="absolute right-2 text-[11px] font-bold text-[#0A44CA]/60 hover:text-[#0A44CA]"
                        >
                            ×
                        </button>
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
