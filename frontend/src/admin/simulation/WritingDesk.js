import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";

const WritingDesk = forwardRef(function WritingDesk(
    { step = "slug", slug = "", postTitle = "", text = "", busy = false, onStepChange, onClose },
    ref
) {
    const bodyRef = useRef(null);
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
            const lineHeight = parseFloat(computed.lineHeight) || 26;
            const targetIdx = Math.min(targetLine - 1, Math.max(0, lines.length - 1));
            const scrollTarget = Math.max(0, targetIdx * lineHeight - el.clientHeight * 0.3);
            el.scrollTop = scrollTarget;
            el.focus();

            // Place caret at start of requested line if available
            const allLines = (el.value || "").split("\n");
            let charPos = 0;
            for (let i = 0; i < Math.min(targetLine - 1, allLines.length); i++) {
                charPos += allLines[i].length + 1;
            }
            el.setSelectionRange(charPos, charPos);
            setActiveLine(targetLine);
        });
    };

    useImperativeHandle(ref, () => ({
        scrollToBottom,
        scrollToTop,
        jumpToLine,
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
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 mx-auto mt-28 w-[min(760px,calc(100vw-32px))] rounded-[28px] border border-[#0A44CA]/15 bg-white/95 p-6 shadow-[0_24px_70px_rgba(10,68,202,0.14)] backdrop-blur-xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#0A44CA]/10 pb-4">
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A44CA] text-white shadow-sm">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-[15px] font-bold text-[#0A44CA]">
                            Голосовий редактор статті
                        </h2>
                        <p className="text-[11.5px] text-[#0A44CA]/65">
                            Рядок #{activeLine} з {lines.length} • скажіть «рядок 20» або «скрол вниз»
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#0A44CA]/15 bg-white px-3.5 text-[12px] font-semibold text-[#0A44CA] transition hover:bg-[#0A44CA]/5"
                >
                    <X className="h-3.5 w-3.5" />
                    Закрити статтю
                </button>
            </div>

            {/* Step Tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
                {[
                    { id: "slug", label: "1. Слаг (URL)" },
                    { id: "title", label: "2. Заголовок" },
                    { id: "body", label: "3. Текст статті" },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onStepChange?.(tab.id)}
                        className={
                            "rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition " +
                            (step === tab.id
                                ? "bg-[#0A44CA] text-white shadow-sm"
                                : "border border-[#0A44CA]/15 bg-[#F8FAFF] text-[#0A44CA]/75 hover:bg-[#0A44CA]/5")
                        }
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Fields */}
            <div className="mt-4 space-y-3.5">
                <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        SEO Slug
                    </label>
                    <div className="mt-1 rounded-xl border border-[#0A44CA]/12 bg-[#F8FAFF] px-3.5 py-2 font-mono text-[12.5px] text-[#0A44CA]">
                        /{slug || "slug-statti"}
                    </div>
                </div>

                <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        Заголовок статті
                    </label>
                    <div className="mt-1 rounded-xl border border-[#0A44CA]/12 bg-[#F8FAFF] px-3.5 py-2.5 text-[14px] font-bold text-[#0A44CA]">
                        {postTitle || "Заголовок ще не задано…"}
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        <span>Текст статті (рядки та перелік)</span>
                        <span className="font-mono text-[10.5px] text-[#0A44CA]">
                            {busy ? "Диктування…" : `Рядок ${activeLine}`}
                        </span>
                    </div>

                    {/* Line index strip so user can see line numbers & say "рядок 20" */}
                    <div className="mt-1.5 flex max-h-14 gap-1 overflow-x-auto rounded-xl border border-[#0A44CA]/10 bg-[#F2F6FF] px-2.5 py-1.5">
                        {lines.map((lineText, i) => {
                            const lineNum = i + 1;
                            const isCurrent = activeLine === lineNum;
                            return (
                                <button
                                    key={lineNum}
                                    type="button"
                                    onClick={() => jumpToLine(lineNum)}
                                    title={lineText || `Рядок ${lineNum}`}
                                    className={
                                        "shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10.5px] font-semibold transition " +
                                        (isCurrent
                                            ? "bg-[#0A44CA] text-white shadow-2xs"
                                            : "border border-[#0A44CA]/12 bg-white text-[#0A44CA]/75 hover:border-[#0A44CA]/35")
                                    }
                                >
                                    #{lineNum}
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative mt-2 flex overflow-hidden rounded-2xl border border-[#0A44CA]/15 bg-[#F8FAFF]">
                        <div className="select-none border-r border-[#0A44CA]/10 bg-[#EFF4FF] px-2.5 py-3 text-right font-mono text-[11px] leading-[26px] text-[#0A44CA]/45">
                            {lines.map((_, i) => (
                                <div
                                    key={i + 1}
                                    className={activeLine === i + 1 ? "font-bold text-[#0A44CA]" : ""}
                                >
                                    {i + 1}
                                </div>
                            ))}
                        </div>
                        <textarea
                            ref={bodyRef}
                            rows={9}
                            value={text}
                            readOnly
                            placeholder="Текст статті з’являтиметься тут під час диктування…"
                            className="w-full resize-none bg-transparent px-3.5 py-3 font-sans text-[13.5px] leading-[26px] text-[#0A44CA] outline-none"
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
});

export default WritingDesk;
