import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bot,
    CheckCircle2,
    Loader2,
    Mic,
    MicOff,
    Plus,
    Send,
    Sparkles,
    X,
} from "lucide-react";

import { agentApi, fmtDateTime, runChat } from "@/admin/agent/agentApi";
import { PlanCard } from "@/admin/agent/PlanCard";
import { apiErrorText } from "@/api";

import VoiceOrb from "./VoiceOrb";
import WritingDesk from "./WritingDesk";
import LeadsSpacePanel from "./LeadsSpacePanel";
import VisitorsStatsPanel from "./VisitorsStatsPanel";
import PageSearchDrawer from "./PageSearchDrawer";
import useCommandSpeech from "./useCommandSpeech";
import useVoiceLevel from "./useVoiceLevel";

const SESSION_KEY = "em_agent_session";
const newId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `sim-${Date.now()}`);

export default function SimulationMode({
    initialPanel = null,
    leads = [],
    stats = null,
    statsLoading = false,
    onRefreshStats,
    onOpenFullAnalytics,
    pages = [],
    onPublishPage,
    onClose,
}) {
    // --- Стан голосового вводу (push / free з simulation-updates.md) ---
    const [voiceMode, setVoiceMode] = useState("free"); // "free" | "push"
    const [activePanel, setActivePanel] = useState(initialPanel); // null | "writing" | "leads" | "stats" | "pages" | "agent"
    const [statusLabel, setStatusLabel] = useState("Готовий до команд або запиту AI-агенту");

    // --- Стан редактора статті (WritingDesk) ---
    const writingDeskRef = useRef(null);
    const [writingStep, setWritingStep] = useState("slug");
    const [slug, setSlug] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [metaDescription, setMetaDescription] = useState("");
    const [articleText, setArticleText] = useState("");
    const [wordSearchQuery, setWordSearchQuery] = useState("");

    // --- Стан статистики (VisitorsStatsPanel) ---
    const [statsPeriod, setStatsPeriod] = useState("all");

    // --- Стан AI Agent (1 в 1 як у AgentChat_2.js / адмінці) ---
    const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY) || newId());
    const [sessions, setSessions] = useState([]);
    const [agentInput, setAgentInput] = useState("");
    const [agentBusy, setAgentBusy] = useState(false);
    const [agentStatus, setAgentStatus] = useState("");
    const [agentMessages, setAgentMessages] = useState([]);
    const chatEndRef = useRef(null);

    const { level } = useVoiceLevel();

    // Завантаження сесії та списку діалогів напряму з бекенду адмінки
    const loadAgentSession = useCallback(async () => {
        try {
            const [msgs, list] = await Promise.all([
                agentApi("get", `/sessions/${sessionId}/messages`),
                agentApi("get", "/sessions"),
            ]);
            setAgentMessages(Array.isArray(msgs) ? msgs : []);
            setSessions(Array.isArray(list) ? list : []);
        } catch (err) {
            // тихо ігноруємо при відсутності мережі
        }
    }, [sessionId]);

    useEffect(() => {
        localStorage.setItem(SESSION_KEY, sessionId);
        loadAgentSession();
    }, [sessionId, loadAgentSession]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [agentMessages, agentStatus]);

    // --- Відправка запиту до AI Agent через реальний runChat({ session_id, text }, onEvent) ---
    const sendToAgent = useCallback(
        async (rawText) => {
            const text = String(rawText || "").trim();
            if (!text || agentBusy) return;

            setAgentBusy(true);
            setAgentInput("");
            setAgentStatus("Думаю…");
            setStatusLabel("AI Agent думає…");

            const draftId = `draft-${Date.now()}`;
            setAgentMessages((prev) => [
                ...prev,
                { id: `u-${draftId}`, role: "user", text },
                { id: draftId, role: "assistant", text: "" },
            ]);

            const patch = (fn) =>
                setAgentMessages((prev) => prev.map((m) => (m.id === draftId ? fn(m) : m)));

            try {
                await runChat({ session_id: sessionId, text }, (ev) => {
                    if (ev.type === "delta") {
                        setAgentStatus("");
                        patch((m) => ({ ...m, text: m.text + ev.text }));
                    } else if (ev.type === "status") {
                        const s = `${ev.text}…`;
                        setAgentStatus(s);
                        setStatusLabel(s);
                    } else if (ev.type === "plan") {
                        patch((m) => ({ ...m, plan: ev.plan }));
                    } else if (ev.type === "error") {
                        patch((m) => ({
                            ...m,
                            text: m.text || `Помилка: ${ev.text}`,
                            error: true,
                        }));
                        setStatusLabel(`Помилка: ${ev.text}`);
                    }
                });
                setStatusLabel("AI Agent завершив відповідь");
            } catch (err) {
                const msg = apiErrorText ? apiErrorText(err) : err?.message || "Помилка з’єднання";
                patch((m) => ({ ...m, text: m.text || `Помилка AI Agent: ${msg}`, error: true }));
                setStatusLabel("Помилка з’єднання з AI Agent");
            } finally {
                setAgentBusy(false);
                setAgentStatus("");
                loadAgentSession();
            }
        },
        [agentBusy, sessionId, loadAgentSession]
    );

    // --- Локальна обробка голосових команд + маршрутизація решти в AI Agent ---
    const handleVoiceCommand = useCallback(
        (spoken) => {
            const cmd = String(spoken || "").trim();
            if (!cmd) return;
            const lower = cmd.toLowerCase();

            if (lower.includes("відкрий статтю") || lower.includes("редактор")) {
                setActivePanel("writing");
                setStatusLabel("Відкрито голосовий редактор статті");
                return;
            }
            if (lower.includes("відкрий заявки") || lower.includes("ліди")) {
                setActivePanel("leads");
                setStatusLabel("Відкрито панель заявок");
                return;
            }
            if (lower.includes("відкрий статистику") || lower.includes("відвідувачі")) {
                setActivePanel("stats");
                setStatusLabel("Відкрито статистику відвідувачів");
                return;
            }
            if (lower.includes("пошук сторінок") || lower.includes("знайди сторінку")) {
                setActivePanel("pages");
                setStatusLabel("Відкрито пошук сторінок");
                return;
            }
            if (lower.includes("закрий панель") || lower.includes("закрий вікно")) {
                setActivePanel(null);
                setStatusLabel("Панель закрито");
                return;
            }
            if (lower.includes("відкрий агента") || lower.includes("чат з агентом")) {
                setActivePanel("agent");
                setStatusLabel("Відкрито чат AI Agent");
                return;
            }

            if (activePanel === "writing" && writingStep === "body" && lower.startsWith("додай ")) {
                const payload = cmd.slice(6).trim();
                setArticleText((prev) => (prev ? `${prev} ${payload}` : payload));
                setStatusLabel("Текст додано до статті");
                return;
            }

            // Усе інше передаємо напряму в AI Agent (як в адмінці)
            setActivePanel("agent");
            sendToAgent(cmd);
        },
        [activePanel, writingStep, sendToAgent]
    );

    const { listening, start, stop, supported } = useCommandSpeech({
        mode: voiceMode,
        onCommand: handleVoiceCommand,
    });

    const toggleVoice = () => {
        if (!supported) {
            setStatusLabel("Браузер не підтримує розпізнавання мови");
            return;
        }
        if (listening) stop();
        else start();
    };

    const toggleVoiceMode = () => {
        setVoiceMode((m) => (m === "free" ? "push" : "free"));
    };

    useEffect(() => {
        setStatusLabel(
            listening
                ? voiceMode === "free"
                    ? "Слухаю (вільний режим)…"
                    : "Слухаю (режим натискання)…"
                : "Готовий до команд або запиту AI-агенту"
        );
    }, [listening, voiceMode]);

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#F4F7FF] text-[#0A44CA]">
            <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[#0A44CA]/10 bg-white/80 px-4 py-3 backdrop-blur-xl">
                <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#0A44CA] text-white shadow-sm">
                        <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                        <h1 className="text-[14px] font-bold tracking-tight text-[#0A44CA]">
                            L.U.N.O.S. SPACE — Симуляція + AI Agent
                        </h1>
                        <p className="text-[11px] text-[#0A44CA]/65">
                            Синхронізовано з @/admin/agent/agentApi (runChat + PlanCard)
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    {[
                        { id: "agent", label: "AI Agent" },
                        { id: "writing", label: "Редактор" },
                        { id: "leads", label: "Заявки" },
                        { id: "stats", label: "Статистика" },
                        { id: "pages", label: "Сторінки" },
                    ].map((btn) => (
                        <button
                            key={btn.id}
                            type="button"
                            onClick={() => setActivePanel((p) => (p === btn.id ? null : btn.id))}
                            className={
                                "rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition " +
                                (activePanel === btn.id
                                    ? "bg-[#0A44CA] text-white shadow-sm"
                                    : "border border-[#0A44CA]/15 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5")
                            }
                        >
                            {btn.label}
                        </button>
                    ))}

                    <button
                        type="button"
                        onClick={toggleVoiceMode}
                        className="rounded-full border border-[#0A44CA]/20 bg-[#EFF4FF] px-3 py-1.5 text-[11.5px] font-semibold text-[#0A44CA] transition hover:bg-[#E0EAFF]"
                        title="Перемкнути режим мікрофона"
                    >
                        Режим: {voiceMode === "free" ? "Free" : "Push"}
                    </button>

                    <button
                        type="button"
                        onClick={toggleVoice}
                        className={
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-sm transition " +
                            (listening
                                ? "bg-rose-600 hover:bg-rose-700"
                                : "bg-[#0A44CA] hover:bg-[#0A44CA]/90")
                        }
                    >
                        {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                        {listening ? "Стоп" : "Мікрофон"}
                    </button>

                    {onClose ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0A44CA]/15 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5"
                            title="Вийти із симуляції"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>
            </header>

            <main className="relative z-10 flex min-h-[calc(100vh-64px)] flex-col items-center justify-center p-4">
                <VoiceOrb
                    level={listening ? level : 0}
                    listening={listening}
                    label={statusLabel}
                />

                <AnimatePresence mode="wait">
                    {activePanel === "writing" ? (
                        <div key="writing" className="mt-4 flex w-full justify-center">
                            <WritingDesk
                                ref={writingDeskRef}
                                step={writingStep}
                                slug={slug}
                                postTitle={postTitle}
                                metaDescription={metaDescription}
                                text={articleText}
                                busy={agentBusy}
                                wordSearchQuery={wordSearchQuery}
                                onWordSearchQueryChange={setWordSearchQuery}
                                onStepChange={setWritingStep}
                                onClose={() => setActivePanel(null)}
                            />
                        </div>
                    ) : null}

                    {activePanel === "leads" ? (
                        <div key="leads" className="mt-4 flex w-full justify-center">
                            <LeadsSpacePanel
                                leads={leads}
                                onClose={() => setActivePanel(null)}
                            />
                        </div>
                    ) : null}

                    {activePanel === "stats" ? (
                        <VisitorsStatsPanel
                            key="stats"
                            stats={stats}
                            loading={statsLoading}
                            period={statsPeriod}
                            onChangePeriod={(p) => {
                                setStatsPeriod(p);
                                onRefreshStats?.(p);
                            }}
                            onRefresh={onRefreshStats}
                            onOpenFullAnalytics={onOpenFullAnalytics}
                        />
                    ) : null}

                    {activePanel === "pages" ? (
                        <div key="pages" className="mt-4 flex w-full justify-center">
                            <PageSearchDrawer
                                pages={pages}
                                onPublish={onPublishPage}
                                onClose={() => setActivePanel(null)}
                            />
                        </div>
                    ) : null}

                    {activePanel === "agent" ? (
                        <motion.div
                            key="agent"
                            initial={{ opacity: 0, y: 18, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.98 }}
                            transition={{ duration: 0.25 }}
                            className="mt-4 flex w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border border-[#0A44CA]/15 bg-white/95 shadow-[0_24px_60px_rgba(10,68,202,0.16)] backdrop-blur-xl"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0A44CA]/10 px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A44CA] text-white">
                                        <Bot className="h-4 w-4" />
                                    </span>
                                    <div>
                                        <h2 className="text-[13.5px] font-bold text-[#0A44CA]">
                                            AI Agent (спільна сесія з адмінкою)
                                        </h2>
                                        <p className="flex items-center gap-1 text-[10.5px] font-medium text-emerald-600">
                                            <CheckCircle2 className="h-3 w-3" />
                                            Синхронізовано через runChat / sessions
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <select
                                        value={sessionId}
                                        onChange={(e) => setSessionId(e.target.value)}
                                        disabled={agentBusy}
                                        className="max-w-[200px] truncate rounded-lg border border-[#0A44CA]/15 bg-white px-2.5 py-1 text-[11.5px] text-[#0A44CA] outline-none"
                                    >
                                        {sessions.some((s) => s.id === sessionId) ? null : (
                                            <option value={sessionId}>Новий діалог</option>
                                        )}
                                        {sessions.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {fmtDateTime(s.updated_at)} — {s.title}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => setSessionId(newId())}
                                        disabled={agentBusy}
                                        className="inline-flex h-7 items-center gap-1 rounded-full border border-[#0A44CA]/15 px-2.5 text-[11px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                        title="Новий діалог"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Новий
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActivePanel(null)}
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0A44CA]/15 text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="max-h-[320px] space-y-3 overflow-y-auto p-4">
                                {agentMessages.length === 0 ? (
                                    <p className="py-6 text-center text-[12.5px] text-[#0A44CA]/60">
                                        Історія порожня. Напишіть задачу або скажіть її в мікрофон.
                                    </p>
                                ) : (
                                    agentMessages.map((msg) => {
                                        const mine = msg.role === "user";
                                        return (
                                            <div
                                                key={msg.id}
                                                className={"flex " + (mine ? "justify-end" : "justify-start")}
                                            >
                                                <div className={mine ? "max-w-[85%]" : "w-full max-w-[94%]"}>
                                                    {msg.text ? (
                                                        mine ? (
                                                            <div className="whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#0A44CA] px-3.5 py-2 text-[12.5px] text-white">
                                                                {msg.text}
                                                            </div>
                                                        ) : (
                                                            <div
                                                                className={
                                                                    "rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-[12.5px] leading-relaxed " +
                                                                    (msg.error
                                                                        ? "border-rose-200 bg-rose-50 text-rose-700"
                                                                        : "border-[#0A44CA]/12 bg-[#F4F7FF] text-[#0A44CA]")
                                                                }
                                                            >
                                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                    {msg.text}
                                                                </ReactMarkdown>
                                                            </div>
                                                        )
                                                    ) : null}
                                                    {msg.plan ? (
                                                        <PlanCard
                                                            key={`${msg.plan.id}-${msg.plan.status}`}
                                                            plan={msg.plan}
                                                            onChanged={loadAgentSession}
                                                        />
                                                    ) : null}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                {agentStatus ? (
                                    <div className="flex items-center gap-2 text-[12px] text-[#0A44CA]/65">
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        {agentStatus}
                                    </div>
                                ) : null}
                                <div ref={chatEndRef} />
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    sendToAgent(agentInput);
                                }}
                                className="flex items-center gap-2 border-t border-[#0A44CA]/10 bg-[#F8FAFF] p-3"
                            >
                                <input
                                    type="text"
                                    value={agentInput}
                                    onChange={(e) => setAgentInput(e.target.value)}
                                    placeholder="Напишіть задачу для AI Agent…"
                                    className="flex-1 rounded-xl border border-[#0A44CA]/15 bg-white px-3 py-2 text-[12.5px] text-[#0A44CA] placeholder-[#0A44CA]/45 outline-none focus:border-[#0A44CA]/45"
                                />
                                <button
                                    type="submit"
                                    disabled={agentBusy || !agentInput.trim()}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0A44CA] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[#0A44CA]/90 disabled:opacity-50"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    Надіслати
                                </button>
                            </form>
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </main>
        </div>
    );
}
