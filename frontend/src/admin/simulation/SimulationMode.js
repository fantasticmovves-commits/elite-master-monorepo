import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hand, Mic, MicOff, Radio, X } from "lucide-react";
import VoiceOrb from "./VoiceOrb";
import HintClouds from "./HintClouds";
import WritingDesk from "./WritingDesk";
import EditorFloatingHints from "./EditorFloatingHints";
import PageSearchDrawer from "./PageSearchDrawer";
import { useVoiceLevel } from "./useVoiceLevel";
import { useCommandSpeech } from "./useCommandSpeech";
import {
    EDITOR_FLOATING_HINTS,
    HINT_FOLLOWUPS,
    ROOT_HINTS,
    SECTIONS,
    buildSeoSlug,
    matchCommand,
    matchWriteCommand,
    parseSelectWordCommand,
} from "./commandTree";

export default function SimulationMode() {
    const [section, setSection] = useState(null);
    const [mode, setMode] = useState("navigate"); // navigate | write
    const [writeStep, setWriteStep] = useState("body");
    const [editorFullscreen, setEditorFullscreen] = useState(false);
    const [slugRaw, setSlugRaw] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [draft, setDraft] = useState("");
    const [awaitingWordSearchTerm, setAwaitingWordSearchTerm] = useState(false);
    const [wordSearchQuery, setWordSearchQuery] = useState("");
    const [highlightedHintIds, setHighlightedHintIds] = useState([]);
    const [status, setStatus] = useState("Відкритий мікрофон активний — говоріть");
    const [pageSearchOpen, setPageSearchOpen] = useState(false);
    const [pageSearchQuery, setPageSearchQuery] = useState("");
    const [pages, setPages] = useState([]);
    const [pagesLoading, setPagesLoading] = useState(false);
    const [lang, setLang] = useState("uk-UA");

    const [micMode, setMicMode] = useState("open");
    const [pttHolding, setPttHolding] = useState(false);

    const writingDeskRef = useRef(null);
    const lastCmdAt = useRef(0);

    const generatedSlug = useMemo(() => buildSeoSlug(slugRaw), [slugRaw]);

    const activateRelatedHints = useCallback((triggerId) => {
        const nextIds = HINT_FOLLOWUPS[triggerId] || [];
        setHighlightedHintIds(nextIds);
    }, []);

    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "";
        };
    }, []);

    const hints = useMemo(() => {
        if (mode === "write") return [];
        if (!section) return ROOT_HINTS.filter((h) => h.id !== "exit");
        return SECTIONS[section]?.hints || ROOT_HINTS;
    }, [section, mode]);

    const title = section ? SECTIONS[section]?.title || "" : "L.U.N.O.S. SPACE";

    const applyNavigate = useCallback(
        (cmd) => {
            if (!cmd) return;
            const now = Date.now();
            if (now - lastCmdAt.current < 900) return;
            lastCmdAt.current = now;

            if (cmd.id === "exit") {
                window.location.href = "/admin";
                return;
            }
            if (cmd.id === "back") {
                setSection(null);
                setStatus("Скажіть команду…");
                return;
            }
            if (cmd.id === "search_pages") {
                openPageSearch();
                setStatus("Пошук сторінок");
                return;
            }
            if (cmd.id === "create_post" || cmd.id === "write_body") {
                setSection("create_post");
                setMode("write");
                setWriteStep("body");
                setStatus("Скажіть «виділи слово ...» або «наступний збіг»");
                return;
            }
            if (SECTIONS[cmd.id]) {
                setSection(cmd.id);
                setStatus(`${SECTIONS[cmd.id].title} — оберіть дію`);
            }
        },
        []
    );

    const applyWrite = useCallback(
        (transcript) => {
            const cleanTranscript = (transcript || "").trim();
            if (!cleanTranscript) return;

            const selectWordCmd = parseSelectWordCommand(cleanTranscript);
            if (selectWordCmd?.word) {
                writingDeskRef.current?.findAndJumpToPhrase(selectWordCmd.word);
                activateRelatedHints("select_word");
                setStatus(`Виділено «${selectWordCmd.word}» — скажіть «наступний збіг»`);
                return;
            }

            if (awaitingWordSearchTerm) {
                setAwaitingWordSearchTerm(false);
                writingDeskRef.current?.findAndJumpToPhrase(cleanTranscript);
                activateRelatedHints("find_word");
                setStatus(`Пошук слова: «${cleanTranscript}»`);
                return;
            }

            const inlineSearchMatch = cleanTranscript.match(
                /^(?:пошук слова|пошук слів|знайти слово|знайди слово|шукати слово|пошук фрази|знайти фразу|поиск слова|найти слово|найди слово|искать слово|поиск фразы|найти фразу|де слово|где слово|пошук|поиск)\s+(.+)$/i
            );
            if (inlineSearchMatch?.[1]) {
                const term = inlineSearchMatch[1].trim();
                writingDeskRef.current?.findAndJumpToPhrase(term);
                activateRelatedHints("find_word");
                setStatus(`Перехід до збігу: «${term}»`);
                return;
            }

            const cmd = matchWriteCommand(cleanTranscript);
            if (cmd) {
                const now = Date.now();
                if (now - lastCmdAt.current < 700) return;
                lastCmdAt.current = now;

                activateRelatedHints(cmd.id);

                if (cmd.id === "select_word" || cmd.id === "start_word_search") {
                    setAwaitingWordSearchTerm(true);
                    writingDeskRef.current?.focusWordSearch();
                    setStatus("Скажіть яке слово виділити або знайти");
                    return;
                }
                if (cmd.id === "next_match") {
                    const ok = writingDeskRef.current?.nextMatch();
                    if (!ok) setStatus("Немає активного пошуку слова для переходу далі");
                    return;
                }
                if (cmd.id === "prev_match") {
                    const ok = writingDeskRef.current?.prevMatch();
                    if (!ok) setStatus("Немає активного пошуку слова для переходу назад");
                    return;
                }
            }
        },
        [awaitingWordSearchTerm, activateRelatedHints]
    );

    const onFinal = useCallback(
        (text) => {
            if (mode === "write") {
                applyWrite(text);
                return;
            }
            const pool = !section ? ROOT_HINTS : SECTIONS[section]?.hints || ROOT_HINTS;
            const cmd = matchCommand(text, pool);
            if (cmd) applyNavigate(cmd);
        },
        [mode, section, applyNavigate, applyWrite]
    );

    const { supported, listening, interim, lastHeard, error, start, stop } = useCommandSpeech({
        lang,
        enabled: true,
        onFinal,
    });

    useEffect(() => {
        if (micMode === "open") {
            if (!listening) start();
        } else if (micMode === "ptt") {
            if (pttHolding && !listening) start();
            if (!pttHolding && listening) stop();
        }
    }, [micMode, pttHolding, listening, start, stop]);

    const switchToOpenMic = () => {
        setMicMode("open");
        setPttHolding(false);
        start();
        setStatus("Відкритий мікрофон увімкнено");
    };

    const closeOpenMic = () => {
        setMicMode("ptt");
        setPttHolding(false);
        stop();
        setStatus("Відкритий мікрофон закрито");
    };

    const level = useVoiceLevel(listening);

    const exit = () => {
        window.location.href = "/admin";
    };

    
    const openPageSearch = async () => {
        setPageSearchOpen(true);
        setPagesLoading(true);
        try {
            const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/admin/pages`, { credentials: "include" });
            const data = await res.json();
            setPages(Array.isArray(data) ? data : []);
        } catch (e) {
            setPages([]);
        } finally {
            setPagesLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[200] overflow-hidden bg-white">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 bg-[#FAFBFF]"
            />

            <div className="absolute left-0 right-0 top-14 z-50 flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#0A44CA]/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#0A44CA]">
                        L.U.N.O.S. SPACE
                    </span>
                    {!supported ? (
                        <span className="text-[13px] text-red-500">Голос не підтримується в цьому браузері</span>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-[#0A44CA]/20 bg-white p-1 shadow-sm">
                        <button
                            type="button"
                            onClick={switchToOpenMic}
                            className={
                                "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition " +
                                (micMode === "open"
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : "text-[#0A44CA] hover:bg-[#0A44CA]/5")
                            }
                        >
                            <Radio className={"h-3.5 w-3.5 " + (micMode === "open" && listening ? "animate-pulse" : "")} />
                            <span>Відкритий мікрофон</span>
                        </button>
                        {micMode === "open" ? (
                            <button
                                type="button"
                                onClick={closeOpenMic}
                                className="ml-1 inline-flex h-8 items-center gap-1 rounded-full bg-red-50 px-2.5 text-[11.5px] font-semibold text-red-600 transition hover:bg-red-100"
                            >
                                <MicOff className="h-3.5 w-3.5" />
                                <span>Закрити</span>
                            </button>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        onPointerDown={() => {
                            setMicMode("ptt");
                            setPttHolding(true);
                            start();
                        }}
                        onPointerUp={() => {
                            if (micMode === "ptt") {
                                setPttHolding(false);
                                stop();
                            }
                        }}
                        onPointerLeave={() => {
                            if (micMode === "ptt" && pttHolding) {
                                setPttHolding(false);
                                stop();
                            }
                        }}
                        className={
                            "inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold shadow-sm select-none transition " +
                            (micMode === "ptt" && pttHolding
                                ? "border-[#0A44CA] bg-[#0A44CA] text-white scale-105"
                                : "border-[#0A44CA]/15 bg-white text-[#0A44CA]/75 hover:border-[#0A44CA]/35 hover:text-[#0A44CA]")
                        }
                    >
                        {micMode === "ptt" && pttHolding ? (
                            <Mic className="h-4 w-4 animate-pulse" />
                        ) : (
                            <Hand className="h-4 w-4" />
                        )}
                        <span>{micMode === "ptt" && pttHolding ? "Слухаю…" : "По нажиманню"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setLang((l) => (l === "uk-UA" ? "ru-RU" : "uk-UA"))}
                        className="inline-flex h-11 items-center rounded-full border border-[#0A44CA]/15 bg-white px-3 text-[12px] font-bold text-[#0A44CA] shadow-sm"
                    >
                        {lang === "uk-UA" ? "UK" : "RU"}
                    </button>

                    <button
                        type="button"
                        onClick={exit}
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-[#0A44CA]/15 bg-white px-4 text-[13px] font-semibold text-[#0A44CA] shadow-sm"
                    >
                        <X className="h-4 w-4" />
                        Вийти
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {mode === "navigate" ? <HintClouds key={section || "root"} hints={hints} title={title} /> : null}
            </AnimatePresence>
            <PageSearchDrawer
                open={pageSearchOpen}
                pages={pages}
                loading={pagesLoading}
                query={pageSearchQuery}
                onQueryChange={setPageSearchQuery}
                onSelect={(page) => {
                    setPageSearchOpen(false);
                    setStatus(`Обрано сторінку: ${page.title?.ua || page.slug}`);
                    // можна тут відкрити редагування
                }}
                onClose={() => setPageSearchOpen(false)}
            />


            <AnimatePresence>
                {mode === "write" ? (
                    <EditorFloatingHints
                        key="editor-floating-hints"
                        hints={EDITOR_FLOATING_HINTS}
                        highlightedIds={highlightedHintIds}
                        isFullscreen={editorFullscreen}
                        level={level}
                        onTrigger={(hint) => {
                            if (hint?.phrases?.[0]) applyWrite(hint.phrases[0]);
                        }}
                    />
                ) : null}
            </AnimatePresence>

            <div
                className={
                    "relative z-10 flex h-full w-full items-center justify-center px-4 pt-16 transition-all duration-300 " +
                    (mode === "write" && !editorFullscreen
                        ? "flex-col gap-5 md:flex-row md:items-center md:justify-start md:gap-8 md:pl-8 md:pr-[24%]"
                        : "")
                }
            >
                {mode === "write" ? (
                    <WritingDesk
                        ref={writingDeskRef}
                        key="desk"
                        step={writeStep}
                        slug={generatedSlug}
                        postTitle={postTitle}
                        text={draft}
                        busy={level > 0.08 || Boolean(interim)}
                        isFullscreen={editorFullscreen}
                        onToggleFullscreen={(nextFull) => setEditorFullscreen(Boolean(nextFull))}
                        wordSearchQuery={wordSearchQuery}
                        onWordSearchQueryChange={setWordSearchQuery}
                        onWordSearchMatch={(term, found, lineNum, curIdx, total) => {
                            if (found) {
                                setStatus(`Збіг ${curIdx}/${total} для «${term}» на рядку #${lineNum}`);
                            } else {
                                setStatus(`Слово «${term}» не знайдено`);
                            }
                        }}
                        onStepChange={setWriteStep}
                        onClose={() => {
                            setMode("navigate");
                            setSection("blog");
                        }}
                    />
                ) : null}

                <div className="flex shrink-0 flex-col items-center justify-center">
                    <VoiceOrb level={level} listening={listening} label={listening ? interim || "Слухаю…" : status} />
                    {error ? <p className="mt-3 text-[13px] text-red-500">{error}</p> : null}
                    {lastHeard ? <p className="mt-1.5 text-[12px] text-[#0A44CA]/40">Останнє: {lastHeard}</p> : null}
                </div>
            </div>
        </div>
    );
}
