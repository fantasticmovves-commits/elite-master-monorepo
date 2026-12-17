import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bot,
    Check,
    Copy,
    FolderOpen,
    Image as ImageIcon,
    Mic,
    MicOff,
    RefreshCw,
    Save,
    Send,
    Sliders,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import VoiceOrb from "./VoiceOrb";
import HintClouds from "./HintClouds";
import WritingDesk from "./WritingDesk";
import BlogSearchDrawer from "./BlogSearchDrawer";
import PageSearchDrawer from "./PageSearchDrawer";
import EditorFloatingHints from "./EditorFloatingHints";
import VisitorsStatsPanel from "./VisitorsStatsPanel";
import LeadsSpacePanel from "./LeadsSpacePanel";
import DevToolsSpacePanel from "./DevToolsSpacePanel";
import AiAgentSpaceOverlay from "./AiAgentSpaceOverlay";
import { useVoiceLevel } from "./useVoiceLevel";
import { useCommandSpeech } from "./useCommandSpeech";
import {
    EDITOR_FLOATING_HINTS,
    HINT_FOLLOWUPS,
    ROOT_HINTS,
    SECTIONS,
    auditArticleSeo,
    buildSeoSlug,
    formatSmartPunctuation,
    generateSeoFromBody,
    matchArticleFromVoice,
    matchCommand,
    matchWriteCommand,
    parseDeleteWordsCommand,
    parseInsertAroundWordCommand,
    parseAgentSpaceCommand,
    parseDevToolsExpandCommand,
    parseDevToolsLogSourceCommand,
    parseLanguageSwitchCommand,
    parseLineJumpCommand,
    parseMediaIndexCommand,
    parseParagraphCommand,
    parsePublishSelectedCommand,
    parseReplaceWordCommand,
    parseSearchColumnsCommand,
    parseSearchScrollCommand,
    parseSelectWordCommand,
    parseSettingsVoicePatch,
    parseStepJumpCommand,
} from "./commandTree";
import api, { apiErrorText } from "@/api";
import { toast } from "sonner";

function normalizePostTitle(post) {
    if (!post) return "";
    if (typeof post.title === "string") return post.title;
    return post.title?.ua || post.title?.ru || "";
}

function normalizePostBody(post) {
    if (!post) return "";
    if (typeof post.body === "string") return post.body;
    return post.body?.ua || post.body?.ru || "";
}

function normalizePageTitle(page) {
    if (!page) return "";
    if (typeof page.title === "string") return page.title;
    return page.title?.ua || page.title?.ru || page.slug || "";
}

function normalizePageDraft(page) {
    if (!page) return "";
    if (Array.isArray(page.blocks) && page.blocks.length > 0) {
        return JSON.stringify(page.blocks, null, 2);
    }
    if (typeof page.body === "string") return page.body;
    if (page.body && typeof page.body === "object") return page.body?.ua || page.body?.ru || "";
    return "";
}

function parseBlocksFromDraft(draftText, fallbackBlocks = [], fallbackTitle = "") {
    const raw = String(draftText || "").trim();
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            // Plain text dictated into draft
        }
        if (Array.isArray(fallbackBlocks) && fallbackBlocks.length > 0) {
            return fallbackBlocks;
        }
        return [
            {
                id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
                type: "text",
                title: { ua: fallbackTitle, ru: fallbackTitle },
                body: { ua: raw, ru: raw },
            },
        ];
    }
    return Array.isArray(fallbackBlocks) ? fallbackBlocks : [];
}

function removeLastNWords(text, count) {
    const src = String(text || "");
    if (!src.trim()) return "";
    const n = Math.max(1, Number(count) || 1);

    const tokenRegex = /\S+/g;
    const matches = [];
    let m;
    while ((m = tokenRegex.exec(src)) !== null) {
        matches.push({ start: m.index, end: m.index + m[0].length });
    }
    if (!matches.length) return "";

    const cutFrom = matches[Math.max(0, matches.length - n)].start;
    return src.slice(0, cutFrom).replace(/[ \t]+$/g, "");
}

function deleteRangeClean(src, start, end) {
    const s = Math.max(0, Math.min(start, src.length));
    const e = Math.max(s, Math.min(end, src.length));
    return `${src.slice(0, s)}${src.slice(e)}`.replace(/[ \t]{2,}/g, " ");
}

function insertAroundWord(src, anchorWord, content, position = "after") {
    const text = String(src || "");
    const anchor = String(anchorWord || "").trim();
    const ins = String(content || "").trim();
    if (!text || !anchor || !ins) return { next: text, inserted: false };

    const idx = text.toLowerCase().indexOf(anchor.toLowerCase());
    if (idx === -1) return { next: text, inserted: false };

    if (position === "before") {
        const before = text.slice(0, idx).trimEnd();
        const after = text.slice(idx).trimStart();
        const spacerBefore = before ? " " : "";
        return {
            next: `${before}${spacerBefore}${ins} ${after}`,
            inserted: true,
        };
    }

    const insertAt = idx + anchor.length;
    const before = text.slice(0, insertAt).trimEnd();
    const after = text.slice(insertAt).trimStart();
    const spacerAfter = after ? " " : "";
    return {
        next: `${before} ${ins}${spacerAfter}${after}`,
        inserted: true,
    };
}

function deleteParagraphFromText(text, indexOrLast) {
    const raw = String(text || "");
    const parts = raw.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return "";
    const targetIdx =
        indexOrLast === "last"
            ? parts.length - 1
            : Math.min(Math.max(0, (Number(indexOrLast) || 1) - 1), parts.length - 1);
    return parts.filter((_, i) => i !== targetIdx).join("\n\n");
}

function replaceFirstCaseInsensitive(source, needle, replacement) {
    if (!source || !needle) return { next: source, replaced: false };
    const idx = source.toLowerCase().indexOf(needle.toLowerCase());
    if (idx === -1) return { next: source, replaced: false };
    return {
        next: source.slice(0, idx) + replacement + source.slice(idx + needle.length),
        replaced: true,
    };
}

function matchPageFromVoice(transcript, pageList = []) {
    const clean = (transcript || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-яіїєґ0-9\s-]/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!clean || !pageList.length) return null;

    const numMatch = clean.match(/\b(\d{1,3})\b/);
    if (numMatch) {
        const idx = Number(numMatch[1]) - 1;
        if (idx >= 0 && idx < pageList.length) {
            return { page: pageList[idx], index: idx };
        }
    }

    const tokens = clean.split(" ").filter((w) => w.length >= 2);
    if (!tokens.length) return null;

    let best = null;
    let bestScore = 0;
    pageList.forEach((p, idx) => {
        const hay = `${normalizePageTitle(p)} ${p.slug || ""}`.toLowerCase();
        let score = 0;
        if (hay.includes(clean)) score += 10;
        for (const t of tokens) {
            if (hay.includes(t)) score += 3;
        }
        if (score > bestScore && score >= 3) {
            bestScore = score;
            best = { page: p, index: idx };
        }
    });
    return best;
}

function normalizeVoicePhrase(str) {
    return String(str || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[.,!?;:"'«»()\[\]{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function matchCustomCommand(transcript, customCommands = []) {
    const clean = normalizeVoicePhrase(transcript);
    if (!clean || !Array.isArray(customCommands) || !customCommands.length) return null;

    for (const item of customCommands) {
        const triggerClean = normalizeVoicePhrase(item?.phrase);
        if (!triggerClean) continue;
        if (clean === triggerClean || clean.includes(triggerClean)) {
            return item;
        }
    }
    return null;
}

export default function SimulationMode() {
    const [entered, setEntered] = useState(false);
    const [section, setSection] = useState(null);
    const [agentSpaceOpen, setAgentSpaceOpen] = useState(false);
    const [agentPhase, setAgentPhase] = useState("idle"); // "entering" | "idle" | "thinking" | "confirming" | "applied"
    const [agentPrompt, setAgentPrompt] = useState("");
    const [agentThoughtClouds, setAgentThoughtClouds] = useState([]);
    const [agentResponseText, setAgentResponseText] = useState("");
    const [agentProposedChanges, setAgentProposedChanges] = useState([]);
    const [agentApplying, setAgentApplying] = useState(false);
    const [agentDanceIndex, setAgentDanceIndex] = useState(0);
    const agentThinkTimerRef = useRef(null);

    useEffect(() => {
        if (!agentSpaceOpen) return;
        const t = setTimeout(() => {
            setAgentPhase((prev) => (prev === "entering" ? "idle" : prev));
        }, 1250);
        return () => clearTimeout(t);
    }, [agentSpaceOpen]);

    useEffect(() => {
        return () => {
            if (agentThinkTimerRef.current) clearTimeout(agentThinkTimerRef.current);
        };
    }, []);

    const openAgentSpace = useCallback(() => {
        setSearchOpen(false);
        setPageSearchOpen(false);
        setSection("ai_agent");
        setAgentSpaceOpen(true);
        setAgentPhase("entering");
        setAgentDanceIndex((prev) => (prev + 1) % 4);
        setStatus("AI Agent виходить справа — диктуйте завдання у плаваюче вікно чату");
    }, []);

    const closeAgentSpace = useCallback(() => {
        if (agentThinkTimerRef.current) {
            clearTimeout(agentThinkTimerRef.current);
            agentThinkTimerRef.current = null;
        }
        setAgentSpaceOpen(false);
        setAgentPhase("idle");
        setAgentThoughtClouds([]);
    }, []);

    const buildAgentPlanFromPrompt = useCallback((rawPrompt) => {
        const clean = String(rawPrompt || "").trim();
        const lower = clean.toLowerCase();

        const phoneMatch = clean.match(/([+0-9][0-9()\s-]{7,18})/);
        if (/(телефон|номер|контакт)/.test(lower) && phoneMatch?.[1]) {
            const nextPhone = phoneMatch[1].trim();
            return {
                reply: `Я проаналізував конфігурацію сайту та підготував оновлення контактного телефону на «${nextPhone}». Підтверджуєте застосування цих змін?`,
                changes: [
                    {
                        target: "settings.phone",
                        op: "PATCH",
                        before: "поточний номер у налаштуваннях",
                        after: nextPhone,
                    },
                ],
                applyAction: async () => {
                    await api.put("/admin/settings", { phone: nextPhone, contactPhone: nextPhone }).catch(
                        async () => await api.post("/admin/settings", { phone: nextPhone, contactPhone: nextPhone })
                    );
                    // State will be synced when saveSettings runs or via toast
                    toast.success(`Контактний телефон оновлено на «${nextPhone}»`);
                    setStatus(`AI Agent: оновлено телефон на «${nextPhone}»`);
                },
            };
        }

        if (/(статт[яюі]|блог|пост|пральн|холодильник|кондиціонер|посудомийн)/.test(lower)) {
            const topicTitle = clean.length > 72 ? clean.slice(0, 69) + "…" : clean;
            const slug = buildSeoSlug(topicTitle);
            return {
                reply: `Я сформував чернетку нової статті «${topicTitle}» зі SEO-слагом «${slug}» та базовою структурою розділів. Підтверджуєте створення чернетки у блозі?`,
                changes: [
                    {
                        target: "blog.posts[new]",
                        op: "CREATE_DRAFT",
                        before: "відсутній запис у блозі",
                        after: `title: "${topicTitle}", slug: "${slug}", status: "draft"`,
                    },
                ],
                applyAction: async () => {
                    await api.post("/admin/posts", {
                        title: topicTitle,
                        slug,
                        body: `<p>${clean}</p>`,
                        status: "draft",
                    }).catch(() => {});
                    setStatus(`AI Agent: створено чернетку статті «${topicTitle}»`);
                },
            };
        }

        return {
            reply: `Я розібрав запит «${clean}» і підготував синхронізацію стану панелі L.U.N.O.S. SPACE. Підтверджуєте виконання цієї дії?`,
            changes: [
                {
                    target: "lunos.agent.task",
                    op: "EXECUTE",
                    before: "очікування задачі",
                    after: clean,
                },
            ],
            applyAction: async () => {
                setStatus(`AI Agent виконав задачу: «${clean}»`);
            },
        };
    }, []);

    const handleSendAgentPrompt = useCallback((overridePrompt) => {
        const taskText = String(overridePrompt ?? agentPrompt).trim();
        if (!taskText) {
            setStatus("Спочатку продиктуйте або введіть текст завдання для агента");
            return;
        }

        if (agentThinkTimerRef.current) {
            clearTimeout(agentThinkTimerRef.current);
            agentThinkTimerRef.current = null;
        }

        setAgentPrompt(taskText);
        setAgentResponseText("");
        setAgentProposedChanges([]);
        setAgentPhase("thinking");
        setStatus("AI Agent думає та розсилає нейронні хмаринки думок по екрану…");

        const positions = [
            { left: "12%", top: "17%", tag: "INTENT PARSER" },
            { left: "44%", top: "14%", tag: "CONTEXT SCAN" },
            { left: "68%", top: "20%", tag: "NEURAL GRAPH" },
            { left: "18%", top: "56%", tag: "DIFF PLANNER" },
            { left: "46%", top: "64%", tag: "SEO & SCHEMA" },
            { left: "70%", top: "68%", tag: "SAFETY CHECK" },
        ];

        const thoughts = [
            `Парсю намір із запиту: «${taskText.slice(0, 64)}»`,
            "Перевіряю поточну секцію та стан MongoDB/API…",
            "Будую дерево можливих змін для узгодження…",
            "Перевіряю коректність полів і формат даних…",
            "Формую текст відповіді та diff (- / +) змін…",
            "Готую запит підтвердження дії для користувача…",
        ];

        setAgentThoughtClouds(
            thoughts.map((text, idx) => ({
                id: `thought-${Date.now()}-${idx}`,
                left: positions[idx % positions.length].left,
                top: positions[idx % positions.length].top,
                tag: positions[idx % positions.length].tag,
                text,
            }))
        );

        agentThinkTimerRef.current = setTimeout(() => {
            const plan = buildAgentPlanFromPrompt(taskText);
            setAgentResponseText(plan.reply);
            setAgentProposedChanges(plan.changes);
            setAgentThoughtClouds([]);
            setAgentPhase("confirming");
            setStatus("AI Agent очікує підтвердження: скажіть «підтвердити» або «відхилити»");
        }, 2800);
    }, [agentPrompt, buildAgentPlanFromPrompt]);

    const handleConfirmAgentChanges = useCallback(async () => {
        if (agentApplying) return;
        setAgentApplying(true);
        try {
            const plan = buildAgentPlanFromPrompt(agentPrompt);
            if (typeof plan.applyAction === "function") {
                await plan.applyAction();
            }
            if (Array.isArray(plan.changes) && plan.changes[0]?.target === "settings.phone") {
                setSettingsData((prev) => ({ ...prev, phone: plan.changes[0].after }));
            }
            setAgentPhase("applied");
            toast.success("Зміни підтверджено та застосовано AI-агентом");
            setTimeout(() => {
                setAgentPrompt("");
                setAgentProposedChanges([]);
                setAgentPhase("idle");
            }, 1800);
        } catch (err) {
            setStatus(apiErrorText(err, "Помилка застосування змін агентом"));
            setAgentPhase("confirming");
        } finally {
            setAgentApplying(false);
        }
    }, [agentApplying, agentPrompt, buildAgentPlanFromPrompt]);

    const handleRejectAgentChanges = useCallback(() => {
        setAgentPhase("idle");
        setAgentProposedChanges([]);
        setAgentResponseText("");
        setStatus("Зміни відхилено — продиктуйте нове завдання або скажіть «відіслати повідомлення»");
    }, []);
    const [mode, setMode] = useState("navigate");
    const [writeStep, setWriteStep] = useState("slug");
    const [editingPostId, setEditingPostId] = useState(null);
    const [editingPageId, setEditingPageId] = useState(null);
    const [editingPageBlocks, setEditingPageBlocks] = useState([]);
    const [editingPageMeta, setEditingPageMeta] = useState({ inNav: false, order: 0, navLabel: {}, seo: {} });
    const [pageMode, setPageMode] = useState(false);
    const [slugRaw, setSlugRaw] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [metaDescription, setMetaDescription] = useState("");
    const [draft, setDraft] = useState("");
    const [undoStack, setUndoStack] = useState([]);
    const [awaitingWordSearchTerm, setAwaitingWordSearchTerm] = useState(false);
    const [wordSearchQuery, setWordSearchQuery] = useState("");
    const [highlightedHintIds, setHighlightedHintIds] = useState([]);
    const [hintsVisible, setHintsVisible] = useState(true);
    const [status, setStatus] = useState("Натисніть мікрофон і говоріть");
    const [lang, setLang] = useState("uk-UA");

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [blogPosts, setBlogPosts] = useState([]);
    const [pages, setPages] = useState([]);
    const [pageSearchOpen, setPageSearchOpen] = useState(false);
    const [pageSearchQuery, setPageSearchQuery] = useState("");
    const [loadingPages, setLoadingPages] = useState(false);
    const [loadingPosts, setLoadingPosts] = useState(false);
    const [twoColumnsWithMaterials, setTwoColumnsWithMaterials] = useState(false);
    const [visitorsSummary, setVisitorsSummary] = useState(null);
    const [loadingVisitors, setLoadingVisitors] = useState(false);
    const [leads, setLeads] = useState([]);
    const [loadingLeads, setLoadingLeads] = useState(false);

    const [mediaItems, setMediaItems] = useState([]);
    const [loadingMedia, setLoadingMedia] = useState(false);
    const [uploadingMedia, setUploadingMedia] = useState(false);
    const [selectedMediaId, setSelectedMediaId] = useState(null);
    const [copiedMediaUrl, setCopiedMediaUrl] = useState("");
    const mediaFileInputRef = useRef(null);

    const [settingsData, setSettingsData] = useState({
        siteName: "",
        phone: "",
        email: "",
        telegramChatId: "",
        themeSeason: "default",
        editorTheme: "light",
        adminBg: "default",
    });
    const [loadingSettings, setLoadingSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [testingTelegram, setTestingTelegram] = useState(false);

    const [dtApiMs, setDtApiMs] = useState(null);
    const [dtPinging, setDtPinging] = useState(false);
    const [dtBusy, setDtBusy] = useState("");
    const [dtLogSource, setDtLogSource] = useState("page");
    const [dtRemoteLogs, setDtRemoteLogs] = useState([]);
    const [dtLogsLoading, setDtLogsLoading] = useState(false);
    const [dtSecStatus, setDtSecStatus] = useState(null);
    const [dtSettingsSnapshot, setDtSettingsSnapshot] = useState(null);
    const [dtExpanded, setDtExpanded] = useState(false);
    const [customCommands, setCustomCommands] = useState(() => {
        try {
            const raw = localStorage.getItem("lunos_custom_commands_v1");
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch {}
        return [];
    });
    const [unknownCommandDraft, setUnknownCommandDraft] = useState(null);
    const [customPhraseInput, setCustomPhraseInput] = useState("");
    const [customTargetType, setCustomTargetType] = useState("navigate");
    const [customTargetId, setCustomTargetId] = useState("blog");
    const [customWriteAction, setCustomWriteAction] = useState("period");
    const [showCustomCmdManager, setShowCustomCmdManager] = useState(false);

    const [orbPositions, setOrbPositions] = useState(() => {
        try {
            const raw = localStorage.getItem("lunos_orb_positions_v1");
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === "object") {
                    return parsed;
                }
            }
            // Backward compatibility with previous single DevTools position
            const legacyRaw = localStorage.getItem("lunos_devtools_orb_pos");
            if (legacyRaw) {
                const legacyParsed = JSON.parse(legacyRaw);
                if (typeof legacyParsed?.x === "number" && typeof legacyParsed?.y === "number") {
                    return { "navigate:devtools:false": { x: legacyParsed.x, y: legacyParsed.y } };
                }
            }
        } catch {}
        return {};
    });
    const orbDragRef = useRef(null);
    const orbMovedRef = useRef(false);
    const [dtPageLogs, setDtPageLogs] = useState(() => [
        { t: new Date().toISOString(), level: "ok", logger: "lunos-space", msg: "L.U.N.O.S. DevTools ready" },
    ]);

    const pushDtLog = useCallback((msg, level = "info", logger = "lunos-space") => {
        setDtPageLogs((prev) => [{ t: new Date().toISOString(), msg, level, logger }, ...prev].slice(0, 120));
    }, []);

    const searchDrawerRef = useRef(null);
    const pageSearchRef = useRef(null);
    const writingDeskRef = useRef(null);
    const lastCmdAt = useRef(0);

    const generatedSlug = useMemo(() => buildSeoSlug(slugRaw), [slugRaw]);

    const activateRelatedHints = useCallback((triggerId) => {
        const nextIds = HINT_FOLLOWUPS[triggerId] || [];
        setHighlightedHintIds(nextIds);
    }, []);

    const pushUndoSnapshot = useCallback(() => {
        setUndoStack((prev) => [
            ...prev.slice(-14),
            {
                slugRaw,
                postTitle,
                metaDescription,
                draft,
                writeStep,
            },
        ]);
    }, [slugRaw, postTitle, metaDescription, draft, writeStep]);

    const handleUndo = useCallback(() => {
        setUndoStack((prev) => {
            if (!prev.length) {
                setStatus("Немає дій для скасування");
                return prev;
            }
            const last = prev[prev.length - 1];
            setSlugRaw(last.slugRaw);
            setPostTitle(last.postTitle);
            setMetaDescription(last.metaDescription);
            setDraft(last.draft);
            setWriteStep(last.writeStep || "body");
            setStatus("Скасовано останню зміну");
            return prev.slice(0, -1);
        });
    }, []);

    useEffect(() => {
        const t = requestAnimationFrame(() => setEntered(true));
        document.body.style.overflow = "hidden";
        return () => {
            cancelAnimationFrame(t);
            document.body.style.overflow = "";
        };
    }, []);

    const fetchBlogPosts = useCallback(async () => {
        setLoadingPosts(true);
        try {
            const res = await api.get("/admin/posts");
            const items = Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.data?.items)
                  ? res.data.items
                  : Array.isArray(res.data?.posts)
                    ? res.data.posts
                    : [];
            setBlogPosts(items);
            return items;
        } catch (e) {
            toast.error(apiErrorText(e));
            return [];
        } finally {
            setLoadingPosts(false);
        }
    }, []);

    const fetchPages = useCallback(async () => {
        setLoadingPages(true);
        try {
            const res = await api.get("/admin/pages");
            const items = Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.data?.items)
                  ? res.data.items
                  : Array.isArray(res.data?.pages)
                    ? res.data.pages
                    : [];
            setPages(items);
            return items;
        } catch (e) {
            toast.error(apiErrorText(e));
            setPages([]);
            return [];
        } finally {
            setLoadingPages(false);
        }
    }, []);

    const fetchVisitorsStats = useCallback(async (period = "all") => {
        setLoadingVisitors(true);
        try {
            const res = await api.get("/admin/analytics/overview");
            const data = res.data || {};

            let extra = {};
            try {
                const detailRes = await api.get("/admin/analytics");
                if (detailRes?.data && typeof detailRes.data === "object") {
                    extra = detailRes.data;
                }
            } catch {
                // Optional endpoint
            }

            const merged = { ...extra, ...data };
            const total = merged.total ?? null;
            const today = merged.today ?? null;
            const week = merged.week ?? null;
            const online = merged.online ?? null;

            const activeCount =
                period === "today" ? today : period === "week" ? week : total;
            const periodLabel =
                period === "today" ? "сьогодні" : period === "week" ? "7 днів" : "усього";

            setVisitorsSummary({
                ...merged,
                period,
                total,
                today,
                week,
                online,
            });
            setStatus(
                activeCount !== null && activeCount !== undefined
                    ? `Відвідувачі (${periodLabel}): ${activeCount}${online ? ` • онлайн: ${online}` : ""}`
                    : "Відвідувачі — статистику оновлено"
            );
            return merged;
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Відвідувачі — не вдалося завантажити аналітику");
            return null;
        } finally {
            setLoadingVisitors(false);
        }
    }, []);

    const fetchLeads = useCallback(async () => {
        setLoadingLeads(true);
        try {
            let res;
            try {
                res = await api.get("/admin/leads");
            } catch {
                res = await api.get("/admin/requests");
            }
            const raw = res?.data;
            const items = Array.isArray(raw)
                ? raw
                : Array.isArray(raw?.items)
                  ? raw.items
                  : Array.isArray(raw?.leads)
                    ? raw.leads
                    : Array.isArray(raw?.data)
                      ? raw.data
                      : [];
            setLeads(items);
            setStatus(`Заявки — завантажено ${items.length}`);
            return items;
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Заявки — не вдалося завантажити список");
            return [];
        } finally {
            setLoadingLeads(false);
        }
    }, []);

    const updateLeadStatus = useCallback(
        async (lead, nextStatus) => {
            const id = lead?._id || lead?.id;
            if (!id) {
                toast.error("Не знайдено ID заявки");
                return;
            }
            try {
                try {
                    await api.patch(`/admin/leads/${id}`, { status: nextStatus });
                } catch {
                    await api.put(`/admin/leads/${id}`, { ...lead, status: nextStatus });
                }
                setLeads((prev) =>
                    prev.map((item) =>
                        (item?._id || item?.id) === id ? { ...item, status: nextStatus } : item
                    )
                );
                const statusLabel =
                    nextStatus === "in_progress"
                        ? "В роботі"
                        : nextStatus === "done"
                          ? "Виконано"
                          : nextStatus === "archived"
                            ? "Архів"
                            : "Нова";
                toast.success(`Статус заявки змінено на «${statusLabel}»`);
                setStatus(`Заявку переведено у статус «${statusLabel}»`);
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка зміни статусу заявки");
            }
        },
        []
    );

    const deleteLead = useCallback(async (lead) => {
        const id = lead?._id || lead?.id;
        if (!id) {
            toast.error("Не знайдено ID заявки");
            return;
        }
        try {
            await api.delete(`/admin/leads/${id}`);
            setLeads((prev) => prev.filter((item) => (item?._id || item?.id) !== id));
            toast.success("Заявку видалено");
            setStatus("Заявку видалено");
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Помилка видалення заявки");
        }
    }, []);

    const resolveMediaUrl = useCallback((item) => {
        if (!item) return "";
        return (
            item.url ||
            item.path ||
            item.fileUrl ||
            item.file_url ||
            item.src ||
            (item.filename ? `/uploads/${item.filename}` : "")
        );
    }, []);

    const resolveMediaName = useCallback((item, idx = 0) => {
        if (!item) return `Файл #${idx + 1}`;
        return item.name || item.originalName || item.original_name || item.filename || item.title || `Файл #${idx + 1}`;
    }, []);

    const fetchMediaItems = useCallback(async () => {
        setLoadingMedia(true);
        try {
            let res;
            try {
                res = await api.get("/admin/media");
            } catch {
                res = await api.get("/admin/uploads");
            }
            const raw = res?.data;
            const list = Array.isArray(raw)
                ? raw
                : Array.isArray(raw?.items)
                  ? raw.items
                  : Array.isArray(raw?.files)
                    ? raw.files
                    : Array.isArray(raw?.media)
                      ? raw.media
                      : [];
            setMediaItems(list);
            if (list.length > 0) {
                const firstId = list[0]._id || list[0].id || resolveMediaUrl(list[0]) || "0";
                setSelectedMediaId((prev) => prev || firstId);
            }
            setStatus(`Медіа — завантажено файлів: ${list.length}`);
            return list;
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Медіа — не вдалося завантажити бібліотеку");
            return [];
        } finally {
            setLoadingMedia(false);
        }
    }, [resolveMediaUrl]);

    const uploadMediaFile = useCallback(
        async (file) => {
            if (!file) return null;
            setUploadingMedia(true);
            try {
                const formData = new FormData();
                formData.append("file", file);
                let res;
                try {
                    res = await api.post("/admin/media/upload", formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });
                } catch {
                    res = await api.post("/admin/media", formData, {
                        headers: { "Content-Type": "multipart/form-data" },
                    });
                }
                const created = res?.data?.item || res?.data?.file || res?.data;
                toast.success(`Завантажено файл: ${file.name}`);
                setStatus(`Завантажено у медіа: ${file.name}`);
                await fetchMediaItems();
                if (created) {
                    const cid = created._id || created.id || resolveMediaUrl(created);
                    if (cid) setSelectedMediaId(cid);
                }
                return created;
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка завантаження файлу");
                return null;
            } finally {
                setUploadingMedia(false);
            }
        },
        [fetchMediaItems, resolveMediaUrl]
    );

    const selectedMediaItem = useMemo(() => {
        if (!mediaItems.length) return null;
        return (
            mediaItems.find(
                (m, i) => (m._id || m.id || resolveMediaUrl(m) || String(i)) === selectedMediaId
            ) || mediaItems[0]
        );
    }, [mediaItems, selectedMediaId, resolveMediaUrl]);

    const copyMediaUrl = useCallback(
        async (item = null) => {
            const target = item || selectedMediaItem;
            const url = resolveMediaUrl(target);
            if (!url) {
                toast.info("Немає посилання для копіювання");
                return;
            }
            const fullUrl = url.startsWith("http")
                ? url
                : `${window.location.origin}${url.startsWith("/") ? "" : "/"}${url}`;
            try {
                await navigator.clipboard.writeText(fullUrl);
                setCopiedMediaUrl(fullUrl);
                toast.success("Посилання скопійовано");
                setStatus("Скопійовано посилання на файл");
            } catch {
                setCopiedMediaUrl(fullUrl);
                toast.info(fullUrl);
            }
        },
        [selectedMediaItem, resolveMediaUrl]
    );

    const deleteMediaItem = useCallback(
        async (item = null) => {
            const target = item || selectedMediaItem;
            if (!target) {
                toast.info("Оберіть файл для видалення");
                return;
            }
            const id = target._id || target.id || encodeURIComponent(resolveMediaName(target));
            try {
                try {
                    await api.delete(`/admin/media/${id}`);
                } catch {
                    await api.delete("/admin/media", {
                        data: { id, filename: target.filename, url: resolveMediaUrl(target) },
                    });
                }
                toast.success("Файл видалено з медіа");
                setStatus("Файл видалено");
                await fetchMediaItems();
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка видалення файлу");
            }
        },
        [selectedMediaItem, resolveMediaName, resolveMediaUrl, fetchMediaItems]
    );

    const fetchSettingsData = useCallback(async () => {
        setLoadingSettings(true);
        try {
            let res;
            try {
                res = await api.get("/admin/settings");
            } catch {
                res = await api.get("/settings");
            }
            const raw = res?.data?.settings || res?.data || {};
            setSettingsData((prev) => ({
                ...prev,
                ...raw,
                siteName: raw.siteName ?? raw.site_name ?? prev.siteName ?? "",
                phone: raw.phone ?? raw.contactPhone ?? prev.phone ?? "",
                email: raw.email ?? raw.contactEmail ?? prev.email ?? "",
                telegramChatId: raw.telegramChatId ?? raw.telegram_chat_id ?? prev.telegramChatId ?? "",
                themeSeason: raw.themeSeason ?? raw.activeSeason ?? prev.themeSeason ?? "default",
                editorTheme: raw.editorTheme ?? raw.themeMode ?? prev.editorTheme ?? "light",
                adminBg: raw.adminBg ?? raw.backgroundPreset ?? prev.adminBg ?? "default",
            }));
            setStatus("Налаштування — завантажено");
            return raw;
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Налаштування — не вдалося завантажити");
            return null;
        } finally {
            setLoadingSettings(false);
        }
    }, []);

    const saveSettingsData = useCallback(
        async (overridePatch = null) => {
            setSavingSettings(true);
            const payload = overridePatch ? { ...settingsData, ...overridePatch } : settingsData;
            try {
                try {
                    await api.put("/admin/settings", payload);
                } catch {
                    await api.post("/admin/settings", payload);
                }
                setSettingsData(payload);
                toast.success("Налаштування збережено");
                setStatus("Налаштування збережено на сервері");
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка збереження налаштувань");
            } finally {
                setSavingSettings(false);
            }
        },
        [settingsData]
    );

    const testTelegramNotification = useCallback(async () => {
        setTestingTelegram(true);
        try {
            try {
                await api.post("/admin/settings/telegram-test", {
                    chatId: settingsData.telegramChatId,
                });
            } catch {
                await api.post("/admin/telegram/test", {
                    chatId: settingsData.telegramChatId,
                });
            }
            toast.success("Тестове повідомлення Telegram надіслано");
            setStatus("Тест Telegram виконано успішно");
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Не вдалося надіслати тест Telegram");
        } finally {
            setTestingTelegram(false);
        }
    }, [settingsData.telegramChatId]);

    const exportLeadsCsv = useCallback(() => {
        if (!leads.length) {
            toast.info("Немає заявок для експорту");
            return;
        }
        const headers = ["ID", "Ім'я", "Телефон", "Послуга", "Статус", "Коментар", "Дата"];
        const rows = leads.map((l, idx) => {
            const cols = [
                l?._id || l?.id || idx + 1,
                l?.name || l?.clientName || l?.client_name || "",
                l?.phone || l?.tel || l?.contact || "",
                l?.service || l?.appliance || l?.device || l?.topic || "",
                l?.status || "new",
                l?.message || l?.comment || l?.description || "",
                l?.createdAt || l?.created_at || l?.date || "",
            ];
            return cols
                .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
                .join(",");
        });
        const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `leads-${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success("Експортовано заявки у CSV");
        setStatus("Експортовано заявки у CSV");
    }, [leads]);

    const pingDevToolsApi = useCallback(async () => {
        setDtPinging(true);
        const t0 = performance.now();
        try {
            const res = await api.get("/admin/settings");
            const ms = Math.round(performance.now() - t0);
            setDtApiMs(ms);
            if (res?.data && typeof res.data === "object") {
                setDtSettingsSnapshot(res.data);
            }
            pushDtLog(`API ping OK · ${ms} ms`, "ok", "api");
            setStatus(`DevTools: API відповідає за ${ms} мс`);
            return ms;
        } catch (e) {
            setDtApiMs(null);
            pushDtLog(`API ping FAIL · ${apiErrorText(e)}`, "err", "api");
            setStatus("DevTools: API не відповідає");
            return null;
        } finally {
            setDtPinging(false);
        }
    }, [pushDtLog]);

    const fetchDevToolsLogs = useCallback(
        async (targetSource = "server") => {
            if (targetSource === "page") {
                setDtLogSource("page");
                return [];
            }
            setDtLogSource(targetSource);
            setDtLogsLoading(true);
            try {
                const { data } = await api.get("/admin/devtools/logs", {
                    params: { source: targetSource, limit: 200 },
                });
                const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
                setDtRemoteLogs(items);
                pushDtLog(`Loaded ${items.length} ${targetSource} logs`, "ok", "logs");
                return items;
            } catch (e) {
                setDtRemoteLogs([]);
                pushDtLog(`Logs error (${targetSource}): ${apiErrorText(e)}`, "err", "logs");
                return [];
            } finally {
                setDtLogsLoading(false);
            }
        },
        [pushDtLog]
    );

    const fetchDevToolsOverview = useCallback(async () => {
        await pingDevToolsApi();
        if (!blogPosts.length) {
            try {
                const pr = await api.get("/admin/posts");
                const pItems = Array.isArray(pr.data) ? pr.data : pr.data?.items || pr.data?.posts || [];
                setBlogPosts(pItems);
            } catch {}
        }
        if (!pages.length) {
            try {
                const gr = await api.get("/admin/pages");
                const gItems = Array.isArray(gr.data) ? gr.data : gr.data?.items || gr.data?.pages || [];
                setPages(gItems);
            } catch {}
        }
        if (!leads.length) {
            try {
                const lr = await api.get("/admin/leads");
                const lItems = Array.isArray(lr.data) ? lr.data : lr.data?.items || lr.data?.leads || [];
                setLeads(lItems);
            } catch {}
        }
        try {
            const sr = await api.get("/admin/security/status");
            setDtSecStatus(sr.data || null);
        } catch {}
    }, [pingDevToolsApi, blogPosts.length, pages.length, leads.length]);

    const downloadDevToolsBackup = useCallback(() => {
        setDtBusy("backup");
        try {
            const s = dtSettingsSnapshot || settingsData || {};
            const payload = {
                exported_at: new Date().toISOString(),
                type: "elite-master-settings-backup",
                settings: {
                    brand: s?.brand,
                    phones: s?.phones,
                    email: s?.email,
                    support_email: s?.support_email,
                    notify_email: s?.notify_email,
                    address: s?.address,
                    hours: s?.hours,
                    custom_code: s?.custom_code,
                    custom_menus: s?.custom_menus,
                    admin_bg: s?.admin_bg,
                    admin_sidebar_bg: s?.admin_sidebar_bg,
                },
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `elite-master-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
            a.click();
            URL.revokeObjectURL(url);
            pushDtLog("Settings backup downloaded", "ok", "backup");
            toast.success("Бекап завантажено");
            setStatus("DevTools: бекап налаштувань завантажено");
        } catch (e) {
            pushDtLog(`Backup failed: ${e}`, "err", "backup");
            toast.error("Помилка бекапу");
        } finally {
            setDtBusy("");
        }
    }, [dtSettingsSnapshot, settingsData, pushDtLog]);

    const exportDevToolsLogs = useCallback(() => {
        const items =
            dtLogSource === "page"
                ? dtPageLogs.map((r) => ({
                      t: r.t,
                      level: r.level === "ok" ? "INFO" : r.level === "err" ? "ERROR" : "INFO",
                      logger: r.logger || "lunos-space",
                      msg: r.msg,
                  }))
                : dtRemoteLogs;
        const blob = new Blob(
            [JSON.stringify({ source: dtLogSource, exported_at: new Date().toISOString(), items }, null, 2)],
            { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `logs-${dtLogSource}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
        a.click();
        URL.revokeObjectURL(url);
        pushDtLog(`Exported ${dtLogSource} logs (${items.length})`, "ok", "logs");
        toast.success("Логи експортовано");
        setStatus(`DevTools: експортовано логи (${dtLogSource})`);
    }, [dtLogSource, dtPageLogs, dtRemoteLogs, pushDtLog]);

    const copyDevToolsCustomCode = useCallback(
        async (kind) => {
            const s = dtSettingsSnapshot || {};
            const text = kind === "css" ? s?.custom_code?.css || "" : s?.custom_code?.js || "";
            if (!text.trim()) {
                toast.message(`${kind.toUpperCase()} порожній`);
                setStatus(`DevTools: ${kind.toUpperCase()} порожній`);
                return;
            }
            try {
                await navigator.clipboard.writeText(text);
                pushDtLog(`Copied custom ${kind.toUpperCase()}`, "ok", "code");
                toast.success(`${kind.toUpperCase()} скопійовано`);
                setStatus(`DevTools: ${kind.toUpperCase()} скопійовано`);
            } catch {
                toast.error("Немає доступу до буфера");
            }
        },
        [dtSettingsSnapshot, pushDtLog]
    );

    const clearDevToolsCaches = useCallback(() => {
        setDtBusy("cache");
        try {
            let n = 0;
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (!k || /auth|token|session|em_sid/i.test(k)) continue;
                localStorage.removeItem(k);
                n += 1;
            }
            pushDtLog(`Cleared ${n} localStorage keys`, "ok", "cache");
            toast.success(`Очищено ${n} ключів`);
            setStatus(`DevTools: очищено ${n} ключів кешу`);
        } finally {
            setDtBusy("");
        }
    }, [pushDtLog]);

    const refreshDevToolsAll = useCallback(async () => {
        setDtBusy("refresh");
        try {
            await fetchDevToolsOverview();
            if (dtLogSource !== "page") {
                await fetchDevToolsLogs(dtLogSource);
            }
            pushDtLog("Refreshed DevTools metrics + logs", "ok", "devtools");
            toast.success("DevTools оновлено");
            setStatus("DevTools: метрики та логи оновлено");
        } finally {
            setDtBusy("");
        }
    }, [fetchDevToolsOverview, fetchDevToolsLogs, dtLogSource, pushDtLog]);

    const openBlogSearch = useCallback(async () => {
        setPageSearchOpen(false);
        setPageMode(false);
        setSection("blog");
        setSearchOpen(true);
        setStatus("Пошук по блогу — скажіть назву або номер статті");
        await fetchBlogPosts();
    }, [fetchBlogPosts]);

    const openPageSearch = useCallback(async () => {
        setSearchOpen(false);
        setSection("pages");
        setPageSearchOpen(true);
        setStatus("Пошук сторінок — скажіть назву або номер сторінки");
        await fetchPages();
    }, [fetchPages]);

    const closeEditorToContext = useCallback(async () => {
        const wasPage = pageMode || Boolean(editingPageId);
        setEditingPostId(null);
        setEditingPageId(null);
        setEditingPageBlocks([]);
        setEditingPageMeta({ inNav: false, order: 0, navLabel: {}, seo: {} });
        setPageMode(false);
        setSlugRaw("");
        setPostTitle("");
        setMetaDescription("");
        setDraft("");
        setUndoStack([]);
        setHighlightedHintIds([]);
        setAwaitingWordSearchTerm(false);
        setWordSearchQuery("");
        setWriteStep("slug");
        setMode("navigate");

        if (wasPage) {
            setSection("pages");
            setPageSearchOpen(true);
            setStatus("Пошук сторінок — оберіть сторінку для правки");
            await fetchPages();
        } else {
            setSection("blog");
            setSearchOpen(true);
            setStatus("Пошук по блогу — оберіть статтю для правки");
            await fetchBlogPosts();
        }
    }, [pageMode, editingPageId, fetchPages, fetchBlogPosts]);

    const openPostForEditing = useCallback((post) => {
        if (!post) return;
        const id = post.id || post._id || null;
        const titleText = normalizePostTitle(post);
        const bodyText = normalizePostBody(post);
        const slugText = post.slug || buildSeoSlug(titleText);

        setPageMode(false);
        setEditingPageId(null);
        setEditingPageBlocks([]);
        setEditingPageMeta({ inNav: false, order: 0, navLabel: {}, seo: {} });
        setEditingPostId(id);
        setSlugRaw(slugText);
        setPostTitle(titleText);
        setMetaDescription(
            typeof post.excerpt === "string"
                ? post.excerpt
                : post.excerpt?.ua || post.excerpt?.ru || ""
        );
        setDraft(bodyText);
        setUndoStack([]);
        setHighlightedHintIds([]);
        setAwaitingWordSearchTerm(false);
        setWordSearchQuery("");
        setWriteStep("body");
        setMode("write");
        setSearchOpen(false);
        setPageSearchOpen(false);
        setSection("create_post");
        setStatus(`Редагування: «${titleText || slugText}»`);
        toast.success(`Відкрито статтю для правки: ${titleText || slugText}`);
    }, []);

    const publishPostFromSearch = useCallback(
        async (post) => {
            if (!post) return;
            const id = post.id || post._id;
            const titleText = normalizePostTitle(post) || "Стаття";
            const bodyText = normalizePostBody(post);
            const slugText = post.slug || buildSeoSlug(titleText);

            if (!id) {
                toast.error("Не знайдено ID статті для публікації");
                return;
            }

            try {
                await api.put(`/admin/posts/${id}`, {
                    slug: slugText,
                    title: typeof post.title === "object" && post.title !== null ? post.title : { ua: titleText, ru: titleText },
                    excerpt: typeof post.excerpt === "object" && post.excerpt !== null ? post.excerpt : {},
                    body: typeof post.body === "object" && post.body !== null ? post.body : { ua: bodyText, ru: bodyText },
                    image: post.image || "",
                    seo: typeof post.seo === "object" && post.seo !== null ? post.seo : {},
                    published: true,
                });
                toast.success(`Статтю «${titleText}» переведено в статус «Опубліковано»`);
                setStatus(`Опубліковано на сайті: «${titleText}»`);
                await fetchBlogPosts();
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка публікації статті");
            }
        },
        [fetchBlogPosts]
    );

    const publishPageFromSearch = useCallback(
        async (page) => {
            if (!page) return;
            const id = page.id || page._id;
            const titleText = normalizePageTitle(page) || "Сторінка";
            const slugText = page.slug || buildSeoSlug(titleText) || "page-" + Date.now();

            if (!id) {
                toast.error("Не знайдено ID сторінки для публікації");
                return;
            }

            try {
                await api.put(`/admin/pages/${id}`, {
                    slug: slugText,
                    title: typeof page.title === "object" && page.title !== null ? page.title : { ua: titleText, ru: titleText },
                    navLabel: typeof page.navLabel === "object" && page.navLabel !== null ? page.navLabel : { ua: titleText, ru: titleText },
                    inNav: Boolean(page.inNav),
                    order: Number(page.order ?? 0),
                    seo: typeof page.seo === "object" && page.seo !== null ? page.seo : {},
                    blocks: Array.isArray(page.blocks) ? page.blocks : [],
                    published: true,
                });
                toast.success(`Сторінку «${titleText}» переведено в статус «Опубліковано»`);
                setStatus(`Опубліковано сторінку: «${titleText}»`);
                await fetchPages();
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка публікації сторінки");
            }
        },
        [fetchPages]
    );

    const hints = useMemo(() => {
        if (mode === "write") return [];
        if (!section) return ROOT_HINTS.filter((h) => h.id !== "exit");
        return SECTIONS[section]?.hints || ROOT_HINTS;
    }, [section, mode]);

    const title = section
        ? SECTIONS[section]?.title || (pageMode ? "Редактор сторінки" : "")
        : "L.U.N.O.S. SPACE";

    const availableNavigateTargets = useMemo(() => {
        const map = new Map();
        const addItem = (item) => {
            if (!item?.id || map.has(item.id)) return;
            map.set(item.id, {
                id: item.id,
                label: item.label || item.id,
            });
        };
        ROOT_HINTS.forEach(addItem);
        Object.values(SECTIONS || {}).forEach((sec) => {
            (sec?.hints || []).forEach(addItem);
        });
        return Array.from(map.values());
    }, []);

    const availableWriteActions = useMemo(
        () => [
            { id: "step_slug", label: "Крок редактора: Слаг" },
            { id: "step_title", label: "Крок редактора: Заголовок" },
            { id: "step_body", label: "Крок редактора: Текст" },
            { id: "close_slug", label: "Закрити слаг → Заголовок" },
            { id: "finish_title", label: "Закінчити заголовок → Текст" },
            { id: "period", label: "Поставити крапку (.)" },
            { id: "comma", label: "Поставити кому (,)" },
            { id: "exclamation", label: "Поставити знак оклику (!)" },
            { id: "question", label: "Поставити знак питання (?)" },
            { id: "colon", label: "Поставити двокрапку (:)" },
            { id: "semicolon", label: "Поставити крапку з комою (;)" },
            { id: "new_paragraph", label: "Новий абзац" },
            { id: "delete_word", label: "Стерти 1 слово" },
            { id: "delete_sentence", label: "Стерти останнє речення" },
            { id: "delete_selected", label: "Стерти виділене слово/фрагмент" },
            { id: "undo_action", label: "Скасувати останню дію" },
            { id: "start_word_search", label: "Пошук слова / фрази" },
            { id: "next_match", label: "Наступний збіг слова" },
            { id: "prev_match", label: "Попередній збіг слова" },
            { id: "generate_seo", label: "Згенерувати SEO з тексту" },
            { id: "audit_seo", label: "SEO аудит статті" },
            { id: "toggle_hints", label: "Показати / сховати підказки" },
            { id: "scroll_top", label: "Прокрутити вгору" },
            { id: "scroll_bottom", label: "Прокрутити вниз" },
            { id: "save_post", label: "Зберегти чернетку / сторінку" },
            { id: "publish_post", label: "Опублікувати статтю / сторінку" },
            { id: "close_article", label: "Закрити редактор" },
            { id: "back", label: "Назад" },
        ],
        []
    );

    const openCustomCommandModal = useCallback(
        (spokenPhrase = "") => {
            const cleaned = normalizeVoicePhrase(spokenPhrase) || String(spokenPhrase || "").trim();
            setCustomPhraseInput(cleaned);
            if (mode === "write") {
                setCustomTargetType("write");
                setCustomWriteAction("period");
            } else {
                setCustomTargetType("navigate");
                const defaultNav =
                    availableNavigateTargets.find((t) => t.id === (section || "blog"))?.id ||
                    availableNavigateTargets[0]?.id ||
                    "blog";
                setCustomTargetId(defaultNav);
            }
            setUnknownCommandDraft({
                rawPhrase: spokenPhrase || cleaned,
                contextMode: mode,
                contextSection: section || "root",
            });
        },
        [mode, section, availableNavigateTargets]
    );

    const saveCustomCommand = useCallback(
        (e) => {
            if (e?.preventDefault) e.preventDefault();
            const phrase = String(customPhraseInput || "").trim();
            if (!phrase) {
                toast.error("Введіть або промовте фразу команди");
                return;
            }
            const normKey = normalizeVoicePhrase(phrase);
            const isWrite = customTargetType === "write";
            const targetId = isWrite ? customWriteAction : customTargetId;
            const targetLabel = isWrite
                ? availableWriteActions.find((a) => a.id === targetId)?.label || targetId
                : availableNavigateTargets.find((t) => t.id === targetId)?.label || targetId;

            const newEntry = {
                id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                phrase,
                normalizedPhrase: normKey,
                targetType: customTargetType,
                targetId,
                targetLabel,
                createdAt: new Date().toISOString(),
            };

            setCustomCommands((prev) => {
                const filtered = (prev || []).filter(
                    (c) => normalizeVoicePhrase(c.phrase) !== normKey
                );
                const next = [newEntry, ...filtered];
                try {
                    localStorage.setItem("lunos_custom_commands_v1", JSON.stringify(next));
                } catch {}
                return next;
            });

            setUnknownCommandDraft(null);
            setCustomPhraseInput("");
            toast.success(`Додано команду «${phrase}» → ${targetLabel}`);
            setStatus(`Додано команду: «${phrase}» → ${targetLabel}`);
        },
        [
            customPhraseInput,
            customTargetType,
            customWriteAction,
            customTargetId,
            availableWriteActions,
            availableNavigateTargets,
        ]
    );

    const deleteCustomCommand = useCallback((id) => {
        setCustomCommands((prev) => {
            const next = (prev || []).filter((c) => c.id !== id);
            try {
                localStorage.setItem("lunos_custom_commands_v1", JSON.stringify(next));
            } catch {}
            return next;
        });
        toast.success("Користувацьку команду видалено");
    }, []);


    const savePost = useCallback(
        async (published = false) => {
            const firstLine = draft.split("\n")[0]?.trim() || "Стаття з L.U.N.O.S. SPACE";
            const finalTitle = postTitle.trim() || firstLine;
            const finalSlug = generatedSlug || buildSeoSlug(finalTitle) || "post-" + Date.now();
            const payload = {
                slug: finalSlug,
                title: { ua: finalTitle, ru: finalTitle },
                body: { ua: draft, ru: draft },
                ...(metaDescription ? { excerpt: { ua: metaDescription, ru: metaDescription } } : {}),
                published,
            };

            try {
                if (editingPostId) {
                    await api.put(`/admin/posts/${editingPostId}`, payload);
                } else {
                    await api.post("/admin/posts", payload);
                }
                toast.success(
                    editingPostId
                        ? published
                            ? "Зміни збережено та опубліковано"
                            : "Зміни до статті збережено"
                        : published
                          ? "Статтю опубліковано"
                          : "Статтю збережено"
                );
                setStatus(published ? "Опубліковано" : "Збережено");
                setEditingPostId(null);
                setSlugRaw("");
                setPostTitle("");
                setMetaDescription("");
                setDraft("");
                setUndoStack([]);
                setHighlightedHintIds([]);
                setWriteStep("slug");
                setMode("navigate");
                setSection("blog");
                await fetchBlogPosts();
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка збереження");
            }
        },
        [postTitle, draft, generatedSlug, editingPostId, metaDescription, fetchBlogPosts]
    );

    const startArticleFlow = useCallback(() => {
        setSearchOpen(false);
        setPageSearchOpen(false);
        setPageMode(false);
        setEditingPageId(null);
        setEditingPageBlocks([]);
        setEditingPageMeta({ inNav: false, order: 0, navLabel: {}, seo: {} });
        setEditingPostId(null);
        setSlugRaw("");
        setPostTitle("");
        setMetaDescription("");
        setDraft("");
        setUndoStack([]);
        setHighlightedHintIds([]);
        setAwaitingWordSearchTerm(false);
        setWordSearchQuery("");
        setSection("create_post");
        setMode("write");
        setWriteStep("slug");
        setStatus("Нова стаття — Крок 1: надиктуйте слаг, потім «закрити слаг»");
    }, []);

    const startPageFlow = useCallback((existingPage = null) => {
        setPageSearchOpen(false);
        setSearchOpen(false);
        setEditingPostId(null);
        setUndoStack([]);
        setHighlightedHintIds([]);
        setAwaitingWordSearchTerm(false);
        setWordSearchQuery("");

        if (existingPage) {
            const pageTitle = normalizePageTitle(existingPage);
            setEditingPageId(existingPage.id || existingPage._id || null);
            setEditingPageBlocks(Array.isArray(existingPage.blocks) ? existingPage.blocks : []);
            setEditingPageMeta({
                inNav: Boolean(existingPage.inNav),
                order: Number(existingPage.order ?? 0),
                navLabel: typeof existingPage.navLabel === "object" && existingPage.navLabel !== null ? existingPage.navLabel : {},
                seo: typeof existingPage.seo === "object" && existingPage.seo !== null ? existingPage.seo : {},
            });
            setSlugRaw(existingPage.slug || buildSeoSlug(pageTitle));
            setPostTitle(pageTitle);
            setMetaDescription(
                typeof existingPage.seo?.ua?.description === "string"
                    ? existingPage.seo.ua.description
                    : typeof existingPage.excerpt === "string"
                      ? existingPage.excerpt
                      : existingPage.excerpt?.ua || existingPage.excerpt?.ru || ""
            );
            setDraft(normalizePageDraft(existingPage));
            setWriteStep("title");
            setStatus(`Редагування сторінки: «${pageTitle || existingPage.slug}»`);
        } else {
            setEditingPageId(null);
            setEditingPageBlocks([]);
            setEditingPageMeta({ inNav: false, order: 0, navLabel: {}, seo: {} });
            setSlugRaw("");
            setPostTitle("");
            setMetaDescription("");
            setDraft("");
            setWriteStep("slug");
            setStatus("Нова сторінка — Крок 1: надиктуйте слаг, потім «закрити слаг»");
        }

        setPageMode(true);
        setSection("pages");
        setMode("write");
    }, []);

    const savePage = useCallback(
        async (published = false) => {
            const firstLine = draft.split("\n")[0]?.trim() || "Нова сторінка";
            const finalTitle = postTitle.trim() || firstLine;
            const finalSlug = generatedSlug || buildSeoSlug(finalTitle) || "page-" + Date.now();
            const nextBlocks = parseBlocksFromDraft(draft, editingPageBlocks, finalTitle);

            const nextSeo = {
                ...editingPageMeta.seo,
                ...(metaDescription
                    ? {
                          ua: {
                              ...(editingPageMeta.seo?.ua || {}),
                              title: editingPageMeta.seo?.ua?.title || finalTitle,
                              description: metaDescription,
                          },
                      }
                    : {}),
            };

            const payload = {
                slug: finalSlug,
                title: { ua: finalTitle, ru: finalTitle },
                navLabel:
                    editingPageMeta.navLabel?.ua || editingPageMeta.navLabel?.ru
                        ? editingPageMeta.navLabel
                        : { ua: finalTitle, ru: finalTitle },
                inNav: editingPageMeta.inNav,
                order: editingPageMeta.order,
                seo: nextSeo,
                blocks: nextBlocks,
                published,
            };

            try {
                if (editingPageId) {
                    await api.put(`/admin/pages/${editingPageId}`, payload);
                    toast.success(
                        published ? "Зміни до сторінки збережено та опубліковано" : "Зміни до сторінки збережено"
                    );
                } else {
                    await api.post("/admin/pages", payload);
                    toast.success(published ? "Сторінку створено та опубліковано" : "Сторінку створено");
                }
                setStatus(published ? "Сторінку опубліковано" : "Сторінку збережено");
                setEditingPageId(null);
                setEditingPageBlocks([]);
                setEditingPageMeta({ inNav: false, order: 0, navLabel: {}, seo: {} });
                setPageMode(false);
                setSlugRaw("");
                setPostTitle("");
                setMetaDescription("");
                setDraft("");
                setUndoStack([]);
                setHighlightedHintIds([]);
                setWriteStep("slug");
                setMode("navigate");
                setSection("pages");
                await fetchPages();
            } catch (e) {
                toast.error(apiErrorText(e));
                setStatus("Помилка збереження сторінки");
            }
        },
        [editingPageId, editingPageBlocks, editingPageMeta, generatedSlug, postTitle, draft, metaDescription, fetchPages]
    );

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
            if (cmd.id === "search_blog") {
                openBlogSearch();
                return;
            }
            if (cmd.id === "search_pages") {
                openPageSearch();
                return;
            }
            if (cmd.id === "ai_agent") {
                openAgentSpace();
                return;
            }
            if (cmd.id === "devtools") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection("devtools");
                setStatus("DevTools — завантаження діагностики та логів…");
                fetchDevToolsOverview();
                return;
            }
            if (cmd.id === "devtools_ping") {
                setSection("devtools");
                pingDevToolsApi();
                return;
            }
            if (cmd.id === "devtools_backup") {
                setSection("devtools");
                downloadDevToolsBackup();
                return;
            }
            if (cmd.id === "devtools_logs_page") {
                setSection("devtools");
                fetchDevToolsLogs("page");
                setStatus("DevTools: логи цієї сторінки");
                return;
            }
            if (cmd.id === "devtools_logs_server") {
                setSection("devtools");
                fetchDevToolsLogs("server");
                setStatus("DevTools: завантаження логів сервера…");
                return;
            }
            if (cmd.id === "devtools_logs_db") {
                setSection("devtools");
                fetchDevToolsLogs("database");
                setStatus("DevTools: завантаження логів бази…");
                return;
            }
            if (cmd.id === "devtools_export_logs") {
                setSection("devtools");
                exportDevToolsLogs();
                return;
            }
            if (cmd.id === "devtools_clear_cache") {
                setSection("devtools");
                clearDevToolsCaches();
                return;
            }
            if (cmd.id === "devtools_expand") {
                setSection("devtools");
                setDtExpanded((prev) => {
                    const next = !prev;
                    setStatus(next ? "DevTools: розгорнуто повну версію" : "DevTools: згорнуто панель");
                    return next;
                });
                return;
            }
            if (cmd.id === "devtools_refresh") {
                setSection("devtools");
                refreshDevToolsAll();
                return;
            }
            if (cmd.id === "devtools_open_admin") {
                window.location.href = "/admin/devtools";
                return;
            }
            if (cmd.id === "visitors") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection("visitors");
                setStatus("Відвідувачі — завантаження статистики…");
                fetchVisitorsStats("all");
                return;
            }
            if (cmd.id === "leads" || cmd.id === "new_leads" || cmd.id === "leads_refresh") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection("leads");
                setStatus("Заявки — завантаження…");
                fetchLeads();
                return;
            }
            if (cmd.id === "leads_in_progress") {
                const target = leads[0];
                if (target) updateLeadStatus(target, "in_progress");
                else setStatus("Немає активної заявки для переведення в роботу");
                return;
            }
            if (cmd.id === "leads_done") {
                const target = leads[0];
                if (target) updateLeadStatus(target, "done");
                else setStatus("Немає активної заявки для позначення виконаною");
                return;
            }
            if (cmd.id === "leads_export") {
                exportLeadsCsv();
                return;
            }
            if (cmd.id === "agent_create_post") {
                startArticleFlow();
                return;
            }
            if (cmd.id === "agent_create_page") {
                startPageFlow();
                return;
            }
            if (cmd.id === "agent_audit_seo") {
                const audit = auditArticleSeo({
                    slug: generatedSlug,
                    postTitle,
                    metaDescription,
                    text: draft,
                });
                setStatus(audit.summary);
                toast.info(audit.summary);
                return;
            }
            if (cmd.id === "agent_open_admin") {
                window.location.href = "/admin/agent";
                return;
            }
            if (cmd.id === "visitors_refresh") {
                fetchVisitorsStats(visitorsSummary?.period || "all");
                return;
            }
            if (cmd.id === "visitors_today") {
                fetchVisitorsStats("today");
                return;
            }
            if (cmd.id === "visitors_week") {
                fetchVisitorsStats("week");
                return;
            }
            if (cmd.id === "visitors_open_admin") {
                window.location.href = "/admin/analytics";
                return;
            }
            if (cmd.id === "back") {
                if (searchOpen) {
                    setSearchOpen(false);
                    setStatus("Блог — оберіть дію");
                    return;
                }
                if (pageSearchOpen) {
                    setPageSearchOpen(false);
                    setStatus("Сторінки — оберіть дію");
                    return;
                }
                if (section === "create_post") {
                    setSection("blog");
                    setStatus("Блог — оберіть дію");
                    return;
                }
                if (
                    section === "ai_agent" ||
                    section === "visitors" ||
                    section === "leads" ||
                    section === "media" ||
                    section === "settings" ||
                    section === "devtools"
                ) {
                    setSection(null);
                    setStatus("Скажіть команду…");
                    return;
                }
                setSection(null);
                setStatus("Скажіть команду…");
                return;
            }
            if (cmd.id === "media") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection("media");
                setStatus("Медіа — завантаження бібліотеки…");
                fetchMediaItems();
                return;
            }
            if (cmd.id === "media_upload") {
                setSection("media");
                mediaFileInputRef.current?.click();
                setStatus("Оберіть файл для завантаження у медіа");
                return;
            }
            if (cmd.id === "media_gallery") {
                setSection("media");
                fetchMediaItems();
                return;
            }
            if (cmd.id === "media_copy_url") {
                copyMediaUrl();
                return;
            }
            if (cmd.id === "media_delete") {
                deleteMediaItem();
                return;
            }
            if (cmd.id === "settings") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection("settings");
                setStatus("Налаштування — завантаження…");
                fetchSettingsData();
                return;
            }
            if (cmd.id === "settings_save") {
                saveSettingsData();
                return;
            }
            if (cmd.id === "settings_theme_season") {
                const order = ["default", "winter", "spring", "summer", "autumn"];
                const curIdx = order.indexOf(settingsData.themeSeason || "default");
                const nextSeason = order[(curIdx + 1) % order.length];
                saveSettingsData({ themeSeason: nextSeason });
                return;
            }
            if (cmd.id === "settings_editor_theme") {
                const nextTheme = settingsData.editorTheme === "dark" ? "light" : "dark";
                saveSettingsData({ editorTheme: nextTheme });
                return;
            }
            if (cmd.id === "settings_bg") {
                const bgOrder = ["default", "glass", "nordic"];
                const curBg = bgOrder.indexOf(settingsData.adminBg || "default");
                const nextBg = bgOrder[(curBg + 1) % bgOrder.length];
                saveSettingsData({ adminBg: nextBg });
                return;
            }
            if (cmd.id === "settings_telegram_test") {
                testTelegramNotification();
                return;
            }
            if (cmd.id === "blog" || cmd.id === "pages" || cmd.id === "leads") {
                setSearchOpen(false);
                setPageSearchOpen(false);
                setSection(cmd.id);
                setStatus(`${SECTIONS[cmd.id].title} — оберіть дію`);
                return;
            }
            if (cmd.id === "create_page") {
                startPageFlow();
                return;
            }
            if (cmd.id === "edit_page") {
                openPageSearch();
                return;
            }
            if (cmd.id === "save_page") {
                savePage(false);
                return;
            }
            if (cmd.id === "publish_page") {
                if (pageSearchOpen) {
                    const publishedPage = pageSearchRef.current?.publishActivePage();
                    if (!publishedPage) setStatus("Оберіть сторінку у списку для публікації");
                    return;
                }
                savePage(true);
                return;
            }
            if (cmd.id === "create_post" || cmd.id === "write_body") {
                startArticleFlow();
                return;
            }
            if (cmd.id === "save_post") {
                if (pageMode) savePage(false);
                else savePost(false);
                return;
            }
            if (cmd.id === "publish_post") {
                if (pageMode) {
                    savePage(true);
                    return;
                }
                if (searchOpen) {
                    const publishedPost = searchDrawerRef.current?.publishActivePost();
                    if (!publishedPost) setStatus("Оберіть статтю у списку для публікації");
                    return;
                }
                savePost(true);
                return;
            }
            setStatus(`L.U.N.O.S. SPACE: «${cmd.label}» (демо)`);
        },
        [
            section,
            searchOpen,
            pageSearchOpen,
            pageMode,
            generatedSlug,
            postTitle,
            metaDescription,
            draft,
            visitorsSummary,
            leads,
            settingsData,
            fetchLeads,
            updateLeadStatus,
            exportLeadsCsv,
            savePost,
            savePage,
            startArticleFlow,
            startPageFlow,
            openBlogSearch,
            openPageSearch,
            openAgentSpace,
            fetchVisitorsStats,
            fetchMediaItems,
            copyMediaUrl,
            deleteMediaItem,
            fetchSettingsData,
            saveSettingsData,
            testTelegramNotification,
            fetchDevToolsOverview,
            pingDevToolsApi,
            downloadDevToolsBackup,
            fetchDevToolsLogs,
            exportDevToolsLogs,
            clearDevToolsCaches,
            refreshDevToolsAll,
        ]
    );

    const applyWrite = useCallback(
        (transcript) => {
            const cleanTranscript = (transcript || "").trim();
            if (!cleanTranscript) return;

            const langCmd = parseLanguageSwitchCommand(cleanTranscript);
            if (langCmd?.lang) {
                setLang(langCmd.lang);
                setStatus(langCmd.lang === "ru-RU" ? "Мову розпізнавання змінено на RU" : "Мову розпізнавання змінено на UK");
                return;
            }

            const stepCmd = parseStepJumpCommand(cleanTranscript);
            if (stepCmd?.step) {
                setWriteStep(stepCmd.step);
                setStatus(
                    stepCmd.step === "slug"
                        ? "Перейшли до кроку 1: Слаг"
                        : stepCmd.step === "title"
                          ? "Перейшли до кроку 2: Заголовок"
                          : "Перейшли до кроку 3: Текст"
                );
                return;
            }

            const selectWordCmd = parseSelectWordCommand(cleanTranscript);
            if (selectWordCmd?.word) {
                writingDeskRef.current?.findAndJumpToPhrase(selectWordCmd.word);
                activateRelatedHints("select_word");
                setStatus(`Виділено «${selectWordCmd.word}» — можете сказати «стерти виділене слово»`);
                return;
            }

            if (awaitingWordSearchTerm) {
                setAwaitingWordSearchTerm(false);
                writingDeskRef.current?.findAndJumpToPhrase(cleanTranscript);
                activateRelatedHints("find_word");
                setStatus(`Пошук слова/фрази: «${cleanTranscript}» — підсвічено наступні дії`);
                return;
            }

            const inlineSearchMatch = cleanTranscript.match(
                /^(?:пошук слова|пошук слів|знайти слово|пошук фрази|поиск слова|найти слово)\s+(.+)$/i
            );
            if (inlineSearchMatch?.[1]) {
                const term = inlineSearchMatch[1].trim();
                writingDeskRef.current?.findAndJumpToPhrase(term);
                activateRelatedHints("find_word");
                setStatus(`Курсор переведено на: «${term}»`);
                return;
            }

            const insertCmd = parseInsertAroundWordCommand(cleanTranscript);
            if (insertCmd) {
                pushUndoSnapshot();
                setDraft((prev) => {
                    const res = insertAroundWord(prev, insertCmd.anchorWord, insertCmd.content, insertCmd.position);
                    if (res.inserted) {
                        setStatus(
                            insertCmd.position === "before"
                                ? `Вставлено перед «${insertCmd.anchorWord}»`
                                : `Вставлено після «${insertCmd.anchorWord}»`
                        );
                        return res.next;
                    }
                    setStatus(`Слово «${insertCmd.anchorWord}» не знайдено для вставки`);
                    return prev;
                });
                return;
            }

            const replaceCmd = parseReplaceWordCommand(cleanTranscript);
            if (replaceCmd) {
                const target = replaceCmd.targetPhrase || wordSearchQuery.trim();
                if (!target) {
                    setStatus("Спочатку скажіть «пошук слова» або вкажіть «замінити старе на нове»");
                    return;
                }
                pushUndoSnapshot();
                setDraft((prev) => {
                    const res = replaceFirstCaseInsensitive(prev, target, replaceCmd.replacement);
                    if (res.replaced) {
                        setWordSearchQuery(replaceCmd.replacement);
                        setStatus(`Замінено «${target}» на «${replaceCmd.replacement}»`);
                        return res.next;
                    }
                    setStatus(`Не знайдено «${target}» для заміни`);
                    return prev;
                });
                return;
            }

            const paraCmd = parseParagraphCommand(cleanTranscript);
            if (paraCmd) {
                if (paraCmd.action === "jump_index") {
                    writingDeskRef.current?.jumpToParagraph(paraCmd.index, false);
                    setStatus(`Перехід до абзацу #${paraCmd.index}`);
                    return;
                }
                if (paraCmd.action === "jump_last") {
                    writingDeskRef.current?.jumpToParagraph("last", false);
                    setStatus("Перехід до останнього абзацу");
                    return;
                }
                if (paraCmd.action === "select_index") {
                    writingDeskRef.current?.jumpToParagraph(paraCmd.index, true);
                    activateRelatedHints("select_word");
                    setStatus(`Виділено абзац #${paraCmd.index}`);
                    return;
                }
                if (paraCmd.action === "select_last") {
                    writingDeskRef.current?.jumpToParagraph("last", true);
                    activateRelatedHints("select_word");
                    setStatus("Виділено останній абзац");
                    return;
                }
                if (paraCmd.action === "delete_index") {
                    pushUndoSnapshot();
                    setDraft((d) => deleteParagraphFromText(d, paraCmd.index));
                    activateRelatedHints("delete_sentence");
                    setStatus(`Стерто абзац #${paraCmd.index}`);
                    return;
                }
                if (paraCmd.action === "delete_last") {
                    pushUndoSnapshot();
                    setDraft((d) => deleteParagraphFromText(d, "last"));
                    activateRelatedHints("delete_sentence");
                    setStatus("Стерто останній абзац");
                    return;
                }
            }

            const lineCmd = parseLineJumpCommand(cleanTranscript);
            if (lineCmd) {
                writingDeskRef.current?.jumpToLine(lineCmd.lineNumber);
                setStatus(`Перехід до рядка #${lineCmd.lineNumber}`);
                return;
            }

            const delWordsCmd = parseDeleteWordsCommand(cleanTranscript);
            if (delWordsCmd) {
                pushUndoSnapshot();
                const count = delWordsCmd.count;
                if (writeStep === "slug") {
                    setSlugRaw((s) => removeLastNWords(s, count));
                } else if (writeStep === "title") {
                    setPostTitle((t) => removeLastNWords(t, count));
                } else {
                    setDraft((d) => removeLastNWords(d, count));
                }
                activateRelatedHints("delete_word");
                setStatus(`Стерто ${count} ${count === 1 ? "слово" : count < 5 ? "слова" : "слів"}`);
                return;
            }

            const cmd = matchWriteCommand(cleanTranscript);
            if (cmd) {
                const now = Date.now();
                if (now - lastCmdAt.current < 700) return;
                lastCmdAt.current = now;

                activateRelatedHints(cmd.id);

                if (cmd.id === "select_word") {
                    setAwaitingWordSearchTerm(true);
                    writingDeskRef.current?.focusWordSearch();
                    setStatus("Скажіть яке слово виділити (наприклад: «автомобіль»)");
                    return;
                }
                if (cmd.id === "delete_selected") {
                    const sel = writingDeskRef.current?.getSelectionInfo?.();
                    if (sel && sel.end > sel.start) {
                        pushUndoSnapshot();
                        setDraft((d) => deleteRangeClean(d, sel.start, sel.end));
                        setWordSearchQuery("");
                        setStatus(`Стерто виділене слово: «${sel.selectedText.slice(0, 28)}»`);
                        return;
                    }
                    if (wordSearchQuery.trim()) {
                        pushUndoSnapshot();
                        setDraft((prev) => {
                            const res = replaceFirstCaseInsensitive(prev, wordSearchQuery.trim(), "");
                            if (res.replaced) {
                                const cleaned = res.next.replace(/[ \t]{2,}/g, " ").trim();
                                setWordSearchQuery("");
                                setStatus(`Стерто виділене слово: «${wordSearchQuery.trim()}»`);
                                return cleaned;
                            }
                            setStatus(`Не знайдено «${wordSearchQuery.trim()}» для видалення`);
                            return prev;
                        });
                        return;
                    }
                    setStatus("Спочатку скажіть «виділи слово ...» або «пошук слова»");
                    return;
                }
                if (cmd.id === "undo_action") {
                    handleUndo();
                    return;
                }
                if (cmd.id === "audit_seo") {
                    const audit = auditArticleSeo({
                        slug: generatedSlug,
                        postTitle,
                        metaDescription,
                        text: draft,
                    });
                    setStatus(audit.summary);
                    toast.info(audit.summary);
                    return;
                }
                if (cmd.id === "toggle_hints") {
                    setHintsVisible((prev) => {
                        const next = !prev;
                        setStatus(next ? "Підказки увімкнено" : "Підказки сховано");
                        return next;
                    });
                    return;
                }
                if (cmd.id === "generate_seo") {
                    pushUndoSnapshot();
                    const seo = generateSeoFromBody(draft, postTitle);
                    if (!seo.slug && !seo.title) {
                        setStatus("Спочатку надиктуйте текст для генерації SEO");
                        return;
                    }
                    if (seo.title) setPostTitle(seo.title);
                    if (seo.slug) setSlugRaw(seo.slug);
                    if (seo.metaDescription) setMetaDescription(seo.metaDescription);
                    setStatus("Згенеровано заголовок, SEO-слаг та опис");
                    toast.success("SEO-дані згенеровано з тексту");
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
                if (cmd.id === "start_word_search") {
                    setAwaitingWordSearchTerm(true);
                    writingDeskRef.current?.focusWordSearch();
                    setStatus("Скажіть слово або словосполучення для пошуку");
                    return;
                }
                if (cmd.id === "close_article") {
                    closeEditorToContext();
                    return;
                }
                if (cmd.id === "create_new_article") {
                    if (pageMode) startPageFlow();
                    else startArticleFlow();
                    return;
                }
                if (cmd.id === "scroll_bottom") {
                    writingDeskRef.current?.scrollToBottom();
                    setStatus("Прокручено вниз до курсору");
                    return;
                }
                if (cmd.id === "scroll_top") {
                    writingDeskRef.current?.scrollToTop();
                    setStatus("Прокручено вгору");
                    return;
                }
                if (cmd.id === "close_slug") {
                    setWriteStep("title");
                    setStatus("Крок 2: скажіть назву, потім «закінчити заголовок»");
                    return;
                }
                if (cmd.id === "finish_title") {
                    setWriteStep("body");
                    setStatus("Крок 3: диктуйте текст");
                    return;
                }
                if (cmd.id === "delete_sentence") {
                    if (writeStep === "body") {
                        pushUndoSnapshot();
                        setDraft((d) => d.replace(/[^.!?]*[.!?]?$/, "").trim());
                        setStatus("Стерто останнє речення");
                    }
                    return;
                }
                if (cmd.id === "clear_all") {
                    pushUndoSnapshot();
                    if (writeStep === "slug") setSlugRaw("");
                    else if (writeStep === "title") setPostTitle("");
                    else setDraft("");
                    setStatus("Очищено поточне поле");
                    return;
                }
                if (cmd.id === "period" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + ".");
                    return;
                }
                if (cmd.id === "comma" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + ",");
                    return;
                }
                if (cmd.id === "exclamation" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + "!");
                    return;
                }
                if (cmd.id === "question" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + "?");
                    return;
                }
                if (cmd.id === "colon" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + ":");
                    return;
                }
                if (cmd.id === "semicolon" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + ";");
                    return;
                }
                if (cmd.id === "new_paragraph" && writeStep === "body") {
                    setDraft((d) => d.trimEnd() + "\n\n");
                    return;
                }
                if (cmd.id === "done" || cmd.id === "save_post") {
                    if (pageMode) savePage(false);
                    else savePost(false);
                    return;
                }
                if (cmd.id === "publish_post") {
                    if (pageMode) savePage(true);
                    else savePost(true);
                    return;
                }
                if (cmd.id === "back") {
                    if (writeStep === "body") {
                        setWriteStep("title");
                        setStatus("Повернулись до заголовку");
                        return;
                    }
                    if (writeStep === "title") {
                        setWriteStep("slug");
                        setStatus("Повернулись до слагу");
                        return;
                    }
                    setMode("navigate");
                    setStatus(pageMode ? "Сторінки" : "Нова стаття");
                    return;
                }
            }

            if (writeStep === "slug") {
                setSlugRaw((prev) => (prev ? prev + " " + cleanTranscript : cleanTranscript));
                return;
            }
            if (writeStep === "title") {
                setPostTitle((prev) => {
                    const combined = prev ? prev + " " + cleanTranscript : cleanTranscript;
                    return combined.charAt(0).toUpperCase() + combined.slice(1);
                });
                return;
            }

            setDraft((d) => formatSmartPunctuation(d, cleanTranscript));
        },
        [
            awaitingWordSearchTerm,
            wordSearchQuery,
            draft,
            postTitle,
            metaDescription,
            generatedSlug,
            writeStep,
            pageMode,
            activateRelatedHints,
            pushUndoSnapshot,
            handleUndo,
            savePost,
            savePage,
            closeEditorToContext,
            startArticleFlow,
            startPageFlow,
        ]
    );

    const executeWriteActionById = useCallback(
        (actionId, fallbackTranscript = "") => {
            if (!actionId) return false;
            const actionPhraseMap = {
                step_slug: "перейти до слагу",
                step_title: "перейти до заголовку",
                step_body: "перейти до тексту",
                close_slug: "закрити слаг",
                finish_title: "закінчити заголовок",
                period: "крапка",
                comma: "кома",
                exclamation: "знак оклику",
                question: "знак питання",
                colon: "двокрапка",
                semicolon: "крапка з комою",
                new_paragraph: "новий абзац",
                delete_word: "стерти слово",
                delete_sentence: "стерти речення",
                delete_selected: "стерти виділене слово",
                undo_action: "скасувати дію",
                start_word_search: "пошук слова",
                next_match: "наступний збіг",
                prev_match: "попередній збіг",
                generate_seo: "згенерувати seo",
                audit_seo: "seo аудит",
                toggle_hints: "сховати підказки",
                scroll_top: "вгору",
                scroll_bottom: "вниз",
                save_post: "зберегти",
                publish_post: "опублікувати",
                close_article: "закрити статтю",
                back: "назад",
            };

            if (actionId === "step_slug") {
                setMode("write");
                setWriteStep("slug");
                setStatus("Перейшли до кроку 1: Слаг");
                return true;
            }
            if (actionId === "step_title") {
                setMode("write");
                setWriteStep("title");
                setStatus("Перейшли до кроку 2: Заголовок");
                return true;
            }
            if (actionId === "step_body") {
                setMode("write");
                setWriteStep("body");
                setStatus("Перейшли до кроку 3: Текст");
                return true;
            }

            if (actionPhraseMap[actionId] && typeof applyWrite === "function") {
                // Ensure we are in write mode for write actions that edit text/steps
                if (mode !== "write") {
                    setMode("write");
                }
                applyWrite(actionPhraseMap[actionId]);
                return true;
            }

            if (fallbackTranscript) {
                applyWrite(fallbackTranscript);
                return true;
            }
            return false;
        },
        [mode, applyWrite]
    );

    const onFinal = useCallback(
        (text) => {
            if (pageSearchOpen && mode === "navigate") {
                const publishCmd = parsePublishSelectedCommand(text);
                if (publishCmd?.type === "publish_selected") {
                    const publishedPage = pageSearchRef.current?.publishActivePage();
                    if (!publishedPage) setStatus("Оберіть сторінку у списку для публікації");
                    return;
                }

                const colCmd = parseSearchColumnsCommand(text);
                if (colCmd?.type === "two_columns") {
                    setTwoColumnsWithMaterials(true);
                    setStatus("Увімкнено дві колонки та колонку матеріалів");
                    return;
                }
                if (colCmd?.type === "one_column") {
                    setTwoColumnsWithMaterials(false);
                    setStatus("Переключено пошук сторінок на 1 колонку");
                    return;
                }

                const scrollCmd = parseSearchScrollCommand(text);
                if (scrollCmd) {
                    if (scrollCmd.type === "close") {
                        setPageSearchOpen(false);
                        setStatus("Пошук сторінок закрито");
                        return;
                    }
                    if (scrollCmd.direction === "down") {
                        pageSearchRef.current?.scrollDown(scrollCmd.steps);
                        setStatus(scrollCmd.steps ? `Гортаємо вниз на ${scrollCmd.steps}` : "Гортаємо список вниз");
                    } else {
                        pageSearchRef.current?.scrollUp(scrollCmd.steps);
                        setStatus(scrollCmd.steps ? `Гортаємо вверх на ${scrollCmd.steps}` : "Гортаємо список вверх");
                    }
                    return;
                }

                const matchedPage = matchPageFromVoice(text, pages);
                if (matchedPage) {
                    startPageFlow(matchedPage.page);
                    return;
                }
            }

            if (searchOpen && mode === "navigate") {
                const publishCmd = parsePublishSelectedCommand(text);
                if (publishCmd?.type === "publish_selected") {
                    const publishedPost = searchDrawerRef.current?.publishActivePost();
                    if (!publishedPost) setStatus("Оберіть статтю у списку для публікації");
                    return;
                }

                const colCmd = parseSearchColumnsCommand(text);
                if (colCmd?.type === "two_columns") {
                    setTwoColumnsWithMaterials(true);
                    setStatus("Увімкнено дві колонки та колонку матеріалів");
                    return;
                }
                if (colCmd?.type === "one_column") {
                    setTwoColumnsWithMaterials(false);
                    setStatus("Переключено пошук по блогу на 1 колонку");
                    return;
                }

                const scrollCmd = parseSearchScrollCommand(text);
                if (scrollCmd) {
                    if (scrollCmd.type === "close") {
                        setSearchOpen(false);
                        setStatus("Пошук закрито");
                        return;
                    }
                    if (scrollCmd.direction === "down") {
                        searchDrawerRef.current?.scrollDown(scrollCmd.steps);
                        setStatus(scrollCmd.steps ? `Гортаємо вниз на ${scrollCmd.steps}` : "Гортаємо список вниз");
                    } else {
                        searchDrawerRef.current?.scrollUp(scrollCmd.steps);
                        setStatus(scrollCmd.steps ? `Гортаємо вверх на ${scrollCmd.steps}` : "Гортаємо список вверх");
                    }
                    return;
                }

                const matched = matchArticleFromVoice(text, blogPosts);
                if (matched) {
                    openPostForEditing(matched.post);
                    return;
                }
            }

            if (mode === "write") {
                const customHit = matchCustomCommand(text, customCommands);
                if (customHit) {
                    if (customHit.targetType === "write") {
                        executeWriteActionById(customHit.targetId, text);
                    } else {
                        setMode("navigate");
                        applyNavigate({ id: customHit.targetId, label: customHit.targetLabel || customHit.phrase });
                    }
                    return;
                }
                applyWrite(text);
                return;
            }

            if (agentSpaceOpen) {
                const spaceCmd = parseAgentSpaceCommand(text);
                if (spaceCmd?.action === "send") {
                    handleSendAgentPrompt();
                    return;
                }
                if (spaceCmd?.action === "confirm") {
                    if (agentPhase === "confirming") {
                        handleConfirmAgentChanges();
                    } else {
                        handleSendAgentPrompt();
                    }
                    return;
                }
                if (spaceCmd?.action === "reject") {
                    handleRejectAgentChanges();
                    return;
                }
                if (spaceCmd?.action === "clear") {
                    setAgentPrompt("");
                    setStatus("Поле запиту до AI-агента очищено");
                    return;
                }
                if (spaceCmd?.action === "next_dance") {
                    setAgentDanceIndex((prev) => (prev + 1) % 4);
                    setStatus("Агент переключив стиль танцю");
                    return;
                }

                // Allow closing or navigating back explicitly if requested
                if (/^(?:вийти|закрити|закрий|назад|повернутись|вернись)$/i.test(text.trim())) {
                    closeAgentSpace();
                    setSection(null);
                    setStatus("Повернулись у головне меню");
                    return;
                }

                // Otherwise dictate directly into the floating L.U.N.O.S. SPACE agent chat window
                if (agentPhase !== "thinking") {
                    setAgentPrompt((prev) => formatSmartPunctuation(prev, text));
                    setStatus("Диктую в AI Agent — скажіть «відіслати повідомлення» для запуску");
                    return;
                }
            }

            if (section === "media") {
                const mediaCmd = parseMediaIndexCommand(text);
                if (mediaCmd?.action === "select_index" && mediaItems.length) {
                    const clamped = Math.min(Math.max(0, mediaCmd.index - 1), mediaItems.length - 1);
                    const picked = mediaItems[clamped];
                    const pid = picked._id || picked.id || resolveMediaUrl(picked) || String(clamped);
                    setSelectedMediaId(pid);
                    setStatus(`Обрано файл #${clamped + 1}: ${resolveMediaName(picked, clamped)}`);
                    return;
                }
                if ((mediaCmd?.action === "next" || mediaCmd?.action === "prev") && mediaItems.length) {
                    const curIndex = Math.max(
                        0,
                        mediaItems.findIndex(
                            (m, i) => (m._id || m.id || resolveMediaUrl(m) || String(i)) === selectedMediaId
                        )
                    );
                    const delta = mediaCmd.action === "next" ? 1 : -1;
                    const nextIdx = (curIndex + delta + mediaItems.length) % mediaItems.length;
                    const picked = mediaItems[nextIdx];
                    const pid = picked._id || picked.id || resolveMediaUrl(picked) || String(nextIdx);
                    setSelectedMediaId(pid);
                    setStatus(`Обрано файл #${nextIdx + 1}: ${resolveMediaName(picked, nextIdx)}`);
                    return;
                }
            }

            if (section === "settings") {
                const patchCmd = parseSettingsVoicePatch(text);
                if (patchCmd?.patch) {
                    saveSettingsData(patchCmd.patch);
                    return;
                }
            }

            if (section === "devtools") {
                const dtExpandCmd = parseDevToolsExpandCommand(text);
                if (dtExpandCmd?.action === "expand") {
                    setDtExpanded(true);
                    setStatus("DevTools: розгорнуто повну версію");
                    return;
                }
                if (dtExpandCmd?.action === "collapse") {
                    setDtExpanded(false);
                    setStatus("DevTools: згорнуто панель");
                    return;
                }
                const dtLogCmd = parseDevToolsLogSourceCommand(text);
                if (dtLogCmd?.source) {
                    fetchDevToolsLogs(dtLogCmd.source);
                    setStatus(`DevTools: переключено джерело логів (${dtLogCmd.source})`);
                    return;
                }
            }

            const pool = !section ? ROOT_HINTS : SECTIONS[section]?.hints || ROOT_HINTS;
            const cmd = matchCommand(text, pool);
            if (cmd) {
                applyNavigate(cmd);
            } else {
                const customHit = matchCustomCommand(text, customCommands);
                if (customHit) {
                    if (customHit.targetType === "write") {
                        executeWriteActionById(customHit.targetId, text);
                    } else {
                        applyNavigate({ id: customHit.targetId, label: customHit.targetLabel || customHit.phrase });
                    }
                } else {
                    setStatus("Невідома команда: «" + text + "» — можна додати у команди");
                }
            }
        },
        [
            pageSearchOpen,
            searchOpen,
            mode,
            section,
            pages,
            blogPosts,
            mediaItems,
            selectedMediaId,
            startPageFlow,
            openPostForEditing,
            resolveMediaUrl,
            resolveMediaName,
            saveSettingsData,
            fetchDevToolsLogs,
            customCommands,
            executeWriteActionById,
            applyNavigate,
            applyWrite,
            agentSpaceOpen,
            agentPhase,
            handleSendAgentPrompt,
            handleConfirmAgentChanges,
            handleRejectAgentChanges,
            closeAgentSpace,
        ]
    );

    const { supported, listening, interim, lastHeard, error, start, stop } = useCommandSpeech({
        lang,
        enabled: entered,
        onFinal,
    });

    const toggleMic = () => {
        if (listening) stop();
        else start();
    };

    const level = useVoiceLevel(listening && entered);

    const exit = () => {
        window.location.href = "/admin";
    };

    const helperPrompt = useMemo(() => {
        if (pageSearchOpen && mode === "navigate") {
            return "Скажіть назву/номер сторінки, «дві колонки», «одна колонка» або «опублікувати».";
        }
        if (searchOpen && mode === "navigate") {
            return "Скажіть назву/номер статті, «дві колонки», «одна колонка» або «опублікувати».";
        }
        if (section === "ai_agent") {
            return "AI Agent: скажіть «написати статтю», «створити сторінку», «seo аудит» або «відкрити ai».";
        }
        if (section === "visitors") {
            return "Відвідувачі: скажіть «за сьогодні», «за тиждень», «оновити» або «відкрити аналітику».";
        }
        if (section === "media") {
            return "Медіа: завантажте файл, оберіть картку або скажіть «файл 2», «копіювати посилання», «видалити файл».";
        }
        if (section === "settings") {
            return "Налаштування: змініть сезонну чи редакторну тему, перевірте Telegram або скажіть «зберегти налаштування».";
        }
        if (section === "devtools") {
            return "DevTools: скажіть «ping api», «бекап», «логи сервера», «логи бази», «експорт логів» або «очистити кеш».";
        }
        if (section === "leads") {
            return "Заявки: оберіть картку зліва, змініть статус або скажіть «оновити», «в роботу», «виконано», «експорт».";
        }
        if (mode === "write") {
            return pageMode
                ? "L.U.N.O.S. SPACE (сторінка): надиктуйте слаг, заголовок, текст або JSON блоків і скажіть «зберегти»."
                : "L.U.N.O.S. SPACE: «виділи слово ...» → підсвітить «стерти виділене слово» та наступні збіги.";
        }
        return "Натисніть на мікрофон і скажіть: «блог», «сторінки», «медіа», «налаштування», «ai agent» або «відвідувачі»";
    }, [mode, searchOpen, pageSearchOpen, pageMode, section]);

    const anyDrawerOpen = searchOpen || pageSearchOpen;
    const orbContextKey = `${mode}:${section || "root"}:${anyDrawerOpen ? "drawer" : "main"}`;
    const activeOrbPos = orbPositions?.[orbContextKey] || null;

    const handleOrbPointerDown = useCallback(
        (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            // Allow normal clicks on buttons inside VoiceOrb without hijacking pointer events unless dragged
            const rect = e.currentTarget.getBoundingClientRect();
            const startX = activeOrbPos ? activeOrbPos.x : rect.left;
            const startY = activeOrbPos ? activeOrbPos.y : rect.top;
            orbMovedRef.current = false;
            orbDragRef.current = {
                pointerId: e.pointerId,
                contextKey: orbContextKey,
                startClientX: e.clientX,
                startClientY: e.clientY,
                offsetX: e.clientX - startX,
                offsetY: e.clientY - startY,
                width: rect.width,
                height: rect.height,
            };
            try {
                e.currentTarget.setPointerCapture(e.pointerId);
            } catch {}
        },
        [orbContextKey, activeOrbPos]
    );

    const handleOrbPointerMove = useCallback((e) => {
        const drag = orbDragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        const dx = Math.abs(e.clientX - drag.startClientX);
        const dy = Math.abs(e.clientY - drag.startClientY);
        if (!orbMovedRef.current && dx < 4 && dy < 4) return;
        orbMovedRef.current = true;
        const maxX = Math.max(8, window.innerWidth - drag.width - 8);
        const maxY = Math.max(64, window.innerHeight - drag.height - 8);
        const nextX = Math.min(Math.max(8, e.clientX - drag.offsetX), maxX);
        const nextY = Math.min(Math.max(64, e.clientY - drag.offsetY), maxY);
        const rounded = { x: Math.round(nextX), y: Math.round(nextY) };
        setOrbPositions((prev) => ({
            ...(prev || {}),
            [drag.contextKey]: rounded,
        }));
    }, []);

    const handleOrbPointerUp = useCallback((e) => {
        const drag = orbDragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        const wasMoved = orbMovedRef.current;
        orbDragRef.current = null;
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {}
        if (wasMoved) {
            setOrbPositions((cur) => {
                const next = cur || {};
                try {
                    localStorage.setItem("lunos_orb_positions_v1", JSON.stringify(next));
                    if (drag.contextKey === "navigate:devtools:main" && next[drag.contextKey]) {
                        localStorage.setItem("lunos_devtools_orb_pos", JSON.stringify(next[drag.contextKey]));
                    }
                } catch {}
                return next;
            });
        }
    }, []);

    return (
        <div className="fixed inset-0 z-[200] overflow-hidden bg-white">
            <input
                ref={mediaFileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadMediaFile(file);
                    e.target.value = "";
                }}
            />
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 bg-[#FAFBFF]"
            />

            <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                    backgroundImage:
                        "linear-gradient(#0A44CA 1px, transparent 1px), linear-gradient(90deg, #0A44CA 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                }}
            />

            <div className="absolute left-0 right-0 top-14 z-30 flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#0A44CA]/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#0A44CA]">
                        L.U.N.O.S. SPACE
                    </span>
                    {!supported ? (
                        <span className="text-[13px] text-red-500">Голос не підтримується в цьому браузері (потрібен Chrome)</span>
                    ) : null}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setLang((l) => (l === "uk-UA" ? "ru-RU" : "uk-UA"))}
                        className="inline-flex h-11 items-center rounded-full border border-[#0A44CA]/15 bg-white px-3 text-[12px] font-bold text-[#0A44CA] shadow-sm"
                        title="Мова розпізнавання"
                    >
                        {lang === "uk-UA" ? "UK" : "RU"}
                    </button>
                    <button
                        type="button"
                        onClick={toggleMic}
                        className={
                            "inline-flex h-11 w-11 items-center justify-center rounded-full border shadow-sm " +
                            (listening
                                ? "border-red-300 bg-red-50 text-red-600"
                                : "border-[#0A44CA]/15 bg-white text-[#0A44CA]")
                        }
                        aria-label={listening ? "Зупинити" : "Говорити"}
                        title="Натисніть і скажіть команду"
                    >
                        {listening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (lastHeard && !unknownCommandDraft) {
                                openCustomCommandModal(lastHeard);
                            } else {
                                setShowCustomCmdManager((v) => !v);
                            }
                        }}
                        className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#0A44CA]/20 bg-white px-3.5 text-[12px] font-semibold text-[#0A44CA] shadow-sm hover:bg-[#0A44CA]/5"
                        title="Додати або налаштувати свої голосові команди"
                    >
                        <span>+ Команда</span>
                        {customCommands.length > 0 ? (
                            <span className="rounded-full bg-[#0A44CA]/10 px-1.5 py-0.5 text-[10.5px] font-bold">
                                {customCommands.length}
                            </span>
                        ) : null}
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

            <BlogSearchDrawer
                ref={searchDrawerRef}
                open={searchOpen && mode === "navigate"}
                posts={blogPosts}
                loading={loadingPosts}
                query={searchQuery}
                onQueryChange={setSearchQuery}
                onSelectPost={(post) => openPostForEditing(post)}
                onPublishPost={(post) => publishPostFromSearch(post)}
                twoColumnsWithMaterials={twoColumnsWithMaterials}
                onSetTwoColumnsMaterials={(val) => {
                    setTwoColumnsWithMaterials(Boolean(val));
                    setStatus(
                        val
                            ? "Увімкнено дві колонки та колонку матеріалів"
                            : "Переключено пошук по блогу на 1 колонку"
                    );
                }}
                onClose={() => {
                    setSearchOpen(false);
                    setStatus("Блог — оберіть дію");
                }}
            />

            <PageSearchDrawer
                ref={pageSearchRef}
                open={pageSearchOpen && mode === "navigate"}
                pages={pages}
                loading={loadingPages}
                query={pageSearchQuery}
                onQueryChange={setPageSearchQuery}
                onSelectPage={(page) => startPageFlow(page)}
                onPublishPage={(page) => publishPageFromSearch(page)}
                twoColumnsWithMaterials={twoColumnsWithMaterials}
                onSetTwoColumnsMaterials={(val) => {
                    setTwoColumnsWithMaterials(Boolean(val));
                    setStatus(
                        val
                            ? "Увімкнено дві колонки та колонку матеріалів"
                            : "Переключено пошук сторінок на 1 колонку"
                    );
                }}
                onClose={() => {
                    setPageSearchOpen(false);
                    setStatus("Сторінки — оберіть дію");
                }}
            />

            <AnimatePresence>
                {mode === "navigate" && !anyDrawerOpen ? (
                    <HintClouds
                        key={section || "root"}
                        hints={hints}
                        title={title}
                        level={level}
                        interimText={interim}
                        lastHeard={lastHeard}
                        highlightedIds={highlightedHintIds}
                        leftOnlyLayout={section === "devtools"}
                        onSelectHint={(hint) => applyNavigate(hint)}
                    />
                ) : null}
            </AnimatePresence>

            <AnimatePresence>
                {mode === "navigate" && !anyDrawerOpen && section === "visitors" ? (
                    <VisitorsStatsPanel
                        key="visitors-stats-panel"
                        stats={visitorsSummary}
                        loading={loadingVisitors}
                        period={visitorsSummary?.period || "all"}
                        onChangePeriod={(nextPeriod) => {
                            setVisitorsSummary((prev) => ({ ...(prev || {}), period: nextPeriod }));
                            fetchVisitorsStats(nextPeriod);
                        }}
                        onRefresh={(p) => fetchVisitorsStats(p || "all")}
                        onOpenFullAnalytics={() => (window.location.href = "/admin/analytics")}
                    />
                ) : mode === "navigate" && !anyDrawerOpen && section === "leads" ? (
                    <LeadsSpacePanel
                        key="leads-space-panel"
                        leads={leads}
                        loading={loadingLeads}
                        onRefresh={fetchLeads}
                        onUpdateStatus={updateLeadStatus}
                        onDeleteLead={deleteLead}
                        onExportCsv={exportLeadsCsv}
                        onClose={() => {
                            setSection(null);
                            setStatus("Скажіть команду…");
                        }}
                    />
                ) : mode === "navigate" && !anyDrawerOpen && section === "devtools" ? (
                    <DevToolsSpacePanel
                        key="devtools-space-panel"
                        expanded={dtExpanded}
                        onToggleExpand={() => setDtExpanded((prev) => !prev)}
                        apiMs={dtApiMs}
                        pinging={dtPinging}
                        busyAction={dtBusy}
                        pagesCount={pages.length}
                        postsCount={blogPosts.length}
                        leadsCount={leads.length}
                        newLeadsCount={leads.filter((l) => l?.status === "new").length}
                        securityOpen={dtSecStatus?.open_events ?? null}
                        securityHighOpen={dtSecStatus?.high_open ?? null}
                        cssLen={(dtSettingsSnapshot?.custom_code?.css || "").length}
                        jsLen={(dtSettingsSnapshot?.custom_code?.js || "").length}
                        phones={(dtSettingsSnapshot?.phones || []).filter(Boolean)}
                        logSource={dtLogSource}
                        onChangeLogSource={(src) => {
                            fetchDevToolsLogs(src);
                            pushDtLog(`Switched logs → ${src}`, "ok", "logs");
                        }}
                        pageLogs={dtPageLogs}
                        remoteLogs={dtRemoteLogs}
                        logsLoading={dtLogsLoading}
                        onPingApi={pingDevToolsApi}
                        onDownloadBackup={downloadDevToolsBackup}
                        onExportLogs={exportDevToolsLogs}
                        onCopyCustomCode={copyDevToolsCustomCode}
                        onClearLocalCaches={clearDevToolsCaches}
                        onRefreshAll={refreshDevToolsAll}
                        onRefreshLogs={() =>
                            dtLogSource === "page"
                                ? pushDtLog("Manual page log checkpoint", "ok", "logs")
                                : fetchDevToolsLogs(dtLogSource)
                        }
                        onOpenFullDevTools={() => (window.location.href = "/admin/devtools")}
                        onClose={() => {
                            setSection(null);
                            setStatus("Скажіть команду…");
                        }}
                    />
                ) : mode === "navigate" && !anyDrawerOpen && section === "media" ? (
                    <motion.div
                        key="media-space-panel"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className="fixed bottom-20 left-1/2 z-30 w-[min(680px,calc(100vw-32px))] -translate-x-1/2 rounded-2xl border border-[#0A44CA]/15 bg-white/95 p-4 text-[#0A44CA] shadow-xl backdrop-blur-md"
                    >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <FolderOpen className="h-4 w-4 text-[#2563EB]" />
                                <span className="text-[13.5px] font-bold">Медіабібліотека ({mediaItems.length})</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => mediaFileInputRef.current?.click()}
                                    disabled={uploadingMedia}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A44CA] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#0A44CA]/90 disabled:opacity-60"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    {uploadingMedia ? "Завантаження…" : "Завантажити"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => fetchMediaItems()}
                                    disabled={loadingMedia}
                                    className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                >
                                    <RefreshCw className={`h-3.5 w-3.5 ${loadingMedia ? "animate-spin" : ""}`} />
                                    Оновити
                                </button>
                                <button
                                    type="button"
                                    onClick={() => copyMediaUrl()}
                                    className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                >
                                    <Copy className="h-3.5 w-3.5" />
                                    Копіювати URL
                                </button>
                                <button
                                    type="button"
                                    onClick={() => deleteMediaItem()}
                                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11.5px] font-medium text-red-600 hover:bg-red-100"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Видалити
                                </button>
                            </div>
                        </div>

                        {loadingMedia ? (
                            <p className="py-6 text-center text-[12px] text-[#0A44CA]/60">Завантаження файлів…</p>
                        ) : mediaItems.length === 0 ? (
                            <p className="py-6 text-center text-[12px] text-[#0A44CA]/60">
                                Файлів ще немає — натисніть «Завантажити» або скажіть «завантажити файл».
                            </p>
                        ) : (
                            <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
                                {mediaItems.map((item, idx) => {
                                    const itemKey = item._id || item.id || resolveMediaUrl(item) || String(idx);
                                    const selectedKey =
                                        selectedMediaItem?._id ||
                                        selectedMediaItem?.id ||
                                        resolveMediaUrl(selectedMediaItem) ||
                                        "0";
                                    const isSelected = itemKey === selectedKey;
                                    const url = resolveMediaUrl(item);
                                    const name = resolveMediaName(item, idx);
                                    const isImg =
                                        /\.(jpg|jpeg|png|webp|gif|avif|svg)(\?|$)/i.test(url || name) ||
                                        String(item.mimeType || item.type || "").startsWith("image/");

                                    return (
                                        <button
                                            key={itemKey}
                                            type="button"
                                            onClick={() => setSelectedMediaId(itemKey)}
                                            className={
                                                "group flex flex-col overflow-hidden rounded-xl border text-left transition " +
                                                (isSelected
                                                    ? "border-[#0A44CA] bg-[#0A44CA]/5 ring-2 ring-[#0A44CA]/25"
                                                    : "border-[#0A44CA]/10 bg-white hover:border-[#0A44CA]/30")
                                            }
                                        >
                                            <div className="flex h-20 w-full items-center justify-center bg-[#F4F7FF]">
                                                {isImg && url ? (
                                                    <img
                                                        src={url}
                                                        alt={name}
                                                        className="h-full w-full object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <ImageIcon className="h-6 w-6 text-[#0A44CA]/45" />
                                                )}
                                            </div>
                                            <div className="p-2">
                                                <p className="truncate text-[11px] font-semibold text-[#0A44CA]">
                                                    #{idx + 1} {name}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {copiedMediaUrl ? (
                            <p className="mt-2 truncate text-[11px] text-emerald-700">
                                Останнє посилання: {copiedMediaUrl}
                            </p>
                        ) : null}
                    </motion.div>
                ) : mode === "navigate" && !anyDrawerOpen && section === "settings" ? (
                    <motion.div
                        key="settings-space-panel"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className="fixed bottom-20 left-1/2 z-30 w-[min(640px,calc(100vw-32px))] -translate-x-1/2 rounded-2xl border border-[#0A44CA]/15 bg-white/95 p-4 text-[#0A44CA] shadow-xl backdrop-blur-md"
                    >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Sliders className="h-4 w-4 text-[#2563EB]" />
                                <span className="text-[13.5px] font-bold">Налаштування системи</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => testTelegramNotification()}
                                    disabled={testingTelegram}
                                    className="inline-flex items-center gap-1 rounded-xl border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    {testingTelegram ? "Надсилання…" : "Тест Telegram"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => saveSettingsData()}
                                    disabled={savingSettings}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A44CA] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#0A44CA]/90 disabled:opacity-60"
                                >
                                    <Check className="h-3.5 w-3.5" />
                                    {savingSettings ? "Збереження…" : "Зберегти"}
                                </button>
                            </div>
                        </div>

                        {loadingSettings ? (
                            <p className="py-5 text-center text-[12px] text-[#0A44CA]/60">Завантаження налаштувань…</p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <label className="flex flex-col gap-1 text-[11.5px] font-medium">
                                    <span>Сезонна тема</span>
                                    <select
                                        value={settingsData.themeSeason || "default"}
                                        onChange={(e) =>
                                            setSettingsData((prev) => ({ ...prev, themeSeason: e.target.value }))
                                        }
                                        className="rounded-xl border border-[#0A44CA]/15 bg-white px-3 py-2 text-[12px] text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    >
                                        <option value="default">Базова (стандарт)</option>
                                        <option value="winter">Зима</option>
                                        <option value="spring">Весна</option>
                                        <option value="summer">Літо</option>
                                        <option value="autumn">Осінь</option>
                                    </select>
                                </label>

                                <label className="flex flex-col gap-1 text-[11.5px] font-medium">
                                    <span>Тема редактора / адмінки</span>
                                    <select
                                        value={settingsData.editorTheme || "light"}
                                        onChange={(e) =>
                                            setSettingsData((prev) => ({ ...prev, editorTheme: e.target.value }))
                                        }
                                        className="rounded-xl border border-[#0A44CA]/15 bg-white px-3 py-2 text-[12px] text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    >
                                        <option value="light">Світла (Light)</option>
                                        <option value="dark">Темна (Dark)</option>
                                    </select>
                                </label>

                                <label className="flex flex-col gap-1 text-[11.5px] font-medium">
                                    <span>Контактний телефон</span>
                                    <input
                                        type="text"
                                        value={settingsData.phone || ""}
                                        onChange={(e) =>
                                            setSettingsData((prev) => ({ ...prev, phone: e.target.value }))
                                        }
                                        placeholder="+380..."
                                        className="rounded-xl border border-[#0A44CA]/15 bg-white px-3 py-2 text-[12px] text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    />
                                </label>

                                <label className="flex flex-col gap-1 text-[11.5px] font-medium">
                                    <span>Стиль фону</span>
                                    <select
                                        value={settingsData.adminBg || "default"}
                                        onChange={(e) =>
                                            setSettingsData((prev) => ({ ...prev, adminBg: e.target.value }))
                                        }
                                        className="rounded-xl border border-[#0A44CA]/15 bg-white px-3 py-2 text-[12px] text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    >
                                        <option value="default">Класична сітка</option>
                                        <option value="glass">Glassmorphism</option>
                                        <option value="nordic">Scandinavian</option>
                                    </select>
                                </label>
                            </div>
                        )}
                    </motion.div>
                ) : mode === "navigate" && !anyDrawerOpen && section === "ai_agent" ? (
                    <motion.div
                        key="card-ai_agent"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        className="fixed bottom-20 left-1/2 z-30 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 rounded-2xl border border-[#0A44CA]/15 bg-white/95 p-4 text-[#0A44CA] shadow-lg backdrop-blur-md"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <Bot className="h-5 w-5 text-[#2563EB]" />
                                <div>
                                    <p className="text-[13px] font-bold">AI Agent</p>
                                    <p className="text-[11.5px] text-[#0A44CA]/65">
                                        Створення контенту, SEO-перевірка або відкриття панелі агента
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => (window.location.href = "/admin/agent")}
                                className="rounded-xl bg-[#0A44CA] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                            >
                                Відкрити
                            </button>
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>

            <AnimatePresence>
                {mode === "write" && hintsVisible ? (
                    <EditorFloatingHints
                        key="editor-floating-hints"
                        hints={EDITOR_FLOATING_HINTS}
                        highlightedIds={highlightedHintIds}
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
                    (mode === "write"
                        ? "flex-col gap-5 md:flex-row md:items-center md:justify-start md:gap-8 md:pl-8 md:pr-[24%]"
                        : anyDrawerOpen
                          ? twoColumnsWithMaterials
                              ? "md:pl-[640px]"
                              : "md:pl-[340px]"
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
                        metaDescription={metaDescription}
                        text={draft}
                        busy={level > 0.08 || Boolean(interim)}
                        wordSearchQuery={wordSearchQuery}
                        onWordSearchQueryChange={setWordSearchQuery}
                        onWordSearchMatch={(term, found, lineNum, curIdx, total) => {
                            if (found) {
                                setStatus(`Збіг ${curIdx}/${total} для «${term}» на рядку #${lineNum}`);
                            } else {
                                setStatus(`Слово/фразу «${term}» не знайдено в тексті`);
                            }
                        }}
                        onStepChange={(nextStep) => {
                            setWriteStep(nextStep);
                            setStatus(
                                nextStep === "slug"
                                    ? "Крок 1: надиктуйте слаг"
                                    : nextStep === "title"
                                      ? "Крок 2: скажіть назву"
                                      : "Крок 3: диктуйте текст"
                            );
                        }}
                        onClose={closeEditorToContext}
                    />
                ) : null}

                <div
                    onPointerDown={handleOrbPointerDown}
                    onPointerMove={handleOrbPointerMove}
                    onPointerUp={handleOrbPointerUp}
                    onPointerCancel={handleOrbPointerUp}
                    style={
                        activeOrbPos
                            ? { left: `${activeOrbPos.x}px`, top: `${activeOrbPos.y}px`, bottom: "auto", transform: "none" }
                            : undefined
                    }
                    className={
                        "flex shrink-0 flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none " +
                        (activeOrbPos
                            ? "fixed z-40 " + (section === "devtools" && !anyDrawerOpen ? "scale-90" : "")
                            : section === "devtools" && !anyDrawerOpen
                              ? dtExpanded
                                  ? "fixed bottom-20 left-4 z-40 scale-90 transition-all duration-300 md:left-8"
                                  : "fixed bottom-20 left-[38%] z-40 -translate-x-1/2 scale-90 transition-all duration-300"
                              : "transition-all duration-300")
                    }
                    title="Перетягніть орб мишкою"
                >
                    <AiAgentSpaceOverlay
                open={agentSpaceOpen}
                phase={agentPhase}
                promptText={agentPrompt}
                onPromptChange={setAgentPrompt}
                onSendPrompt={() => handleSendAgentPrompt()}
                onConfirmChanges={handleConfirmAgentChanges}
                onRejectChanges={handleRejectAgentChanges}
                onClose={closeAgentSpace}
                thoughtClouds={agentThoughtClouds}
                agentResponseText={agentResponseText}
                proposedChanges={agentProposedChanges}
                applyingChanges={agentApplying}
                danceStyleIndex={agentDanceIndex}
                onCycleDanceStyle={() => setAgentDanceIndex((prev) => (prev + 1) % 4)}
                voiceLevel={level}
                listening={listening}
            />

            <VoiceOrb
                        level={level}
                        listening={listening}
                        label={listening ? (interim || "Слухаю…") : status}
                    />
                    {error ? <p className="mt-3 text-[13px] text-red-500">{error}</p> : null}
                    {section !== "devtools" || !dtExpanded ? (
                        <p className="mt-3 max-w-[260px] px-2 text-center text-[12px] leading-relaxed text-[#0A44CA]/55">
                            {helperPrompt}
                        </p>
                    ) : null}
                    {lastHeard ? (
                        <div className="mt-1 flex flex-col items-center gap-1">
                            <p className="text-[11px] text-[#0A44CA]/45">Останнє: {lastHeard}</p>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openCustomCommandModal(lastHeard);
                                }}
                                className="rounded-full border border-[#0A44CA]/20 bg-white/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0A44CA] shadow-xs hover:bg-[#0A44CA]/10"
                            >
                                + Додати «{lastHeard.slice(0, 22)}{lastHeard.length > 22 ? "…" : ""}» як команду
                            </button>
                        </div>
                    ) : null}
                </div>
            </div>

            {mode === "write" && (editingPostId || pageMode) ? (
                <div className="fixed bottom-5 right-6 z-30 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => (pageMode ? savePage(false) : savePost(false))}
                        className="inline-flex items-center gap-2 rounded-full bg-[#0A44CA] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-lg shadow-[#0A44CA]/25 hover:bg-[#0A44CA]/90"
                    >
                        <Save className="h-4 w-4" />
                        {pageMode ? "Зберегти сторінку" : "Зберегти правки"}
                    </button>
                </div>
            ) : null}

            {mode === "navigate" ? (
                <div className="absolute bottom-5 left-0 right-0 z-30 flex flex-wrap justify-center gap-2 px-4">
                    {hints.map((h) => (
                        <button
                            key={h.id}
                            type="button"
                            onClick={() => applyNavigate(h)}
                            className="rounded-full border border-[#0A44CA]/15 bg-white/90 px-3 py-1.5 text-[12px] font-medium text-[#0A44CA] shadow-sm backdrop-blur hover:bg-[#0A44CA]/5"
                        >
                            {h.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={exit}
                        className="rounded-full border border-red-200 bg-white/90 px-3 py-1.5 text-[12px] font-medium text-red-500 shadow-sm"
                    >
                        Вийти
                    </button>
                </div>
            ) : null}

            {showCustomCmdManager && !unknownCommandDraft ? (
                <div className="fixed inset-0 z-[240] flex items-center justify-center bg-[#0A44CA]/20 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-[#0A44CA]/15 bg-white p-5 text-[#0A44CA] shadow-2xl">
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <h3 className="text-[15px] font-bold">Власні голосові команди ({customCommands.length})</h3>
                                <p className="text-[11.5px] text-[#0A44CA]/60">
                                    Додавайте фрази та прив’язуйте їх до існуючих функцій навігації чи редактора
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCustomCmdManager(false)}
                                className="rounded-full p-1.5 text-[#0A44CA]/70 hover:bg-[#0A44CA]/10"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mb-3 flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCustomCmdManager(false);
                                    openCustomCommandModal(lastHeard || "");
                                }}
                                className="rounded-xl bg-[#0A44CA] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#0A44CA]/90"
                            >
                                + Нова команда
                            </button>
                        </div>

                        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                            {customCommands.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-[#0A44CA]/15 py-6 text-center text-[12px] text-[#0A44CA]/55">
                                    Ще немає власних команд. Натисніть «+ Нова команда» або скажіть будь-яку фразу та натисніть «+ Додати як команду».
                                </p>
                            ) : (
                                customCommands.map((cmdItem) => (
                                    <div
                                        key={cmdItem.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-[#0A44CA]/10 bg-[#FAFBFF] px-3.5 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-[12.5px] font-bold text-[#0A44CA]">
                                                «{cmdItem.phrase}»
                                            </p>
                                            <p className="truncate text-[11px] text-[#0A44CA]/65">
                                                {cmdItem.targetType === "write" ? "Редактор" : "Навігація"} →{" "}
                                                <span className="font-semibold">{cmdItem.targetLabel}</span>
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => deleteCustomCommand(cmdItem.id)}
                                            className="shrink-0 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-100"
                                        >
                                            Видалити
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            ) : null}

            {unknownCommandDraft ? (
                <div className="fixed inset-0 z-[250] flex items-center justify-center bg-[#0A44CA]/25 p-4 backdrop-blur-xs">
                    <form
                        onSubmit={saveCustomCommand}
                        className="w-full max-w-md rounded-2xl border border-[#0A44CA]/15 bg-white p-5 text-[#0A44CA] shadow-2xl"
                    >
                        <div className="mb-3 flex items-start justify-between gap-2">
                            <div>
                                <span className="inline-block rounded-full bg-[#0A44CA]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#0A44CA]">
                                    Нова голосова команда
                                </span>
                                <h3 className="mt-1 text-[15px] font-bold">
                                    Прив’язати фразу до існуючої функції
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setUnknownCommandDraft(null)}
                                className="rounded-full p-1 text-[#0A44CA]/60 hover:bg-[#0A44CA]/10"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <label className="block text-[12px] font-semibold">
                                <span>Голосова фраза (можна відредагувати)</span>
                                <input
                                    type="text"
                                    value={customPhraseInput}
                                    onChange={(e) => setCustomPhraseInput(e.target.value)}
                                    placeholder="Наприклад: відкрий заявки або постав крапку"
                                    className="mt-1 w-full rounded-xl border border-[#0A44CA]/20 bg-[#FAFBFF] px-3 py-2 text-[12.5px] font-medium text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    autoFocus
                                />
                            </label>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setCustomTargetType("navigate")}
                                    className={
                                        "rounded-xl border px-3 py-2 text-[12px] font-semibold transition " +
                                        (customTargetType === "navigate"
                                            ? "border-[#0A44CA] bg-[#0A44CA] text-white"
                                            : "border-[#0A44CA]/15 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5")
                                    }
                                >
                                    Розділи / Дії
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCustomTargetType("write")}
                                    className={
                                        "rounded-xl border px-3 py-2 text-[12px] font-semibold transition " +
                                        (customTargetType === "write"
                                            ? "border-[#0A44CA] bg-[#0A44CA] text-white"
                                            : "border-[#0A44CA]/15 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5")
                                    }
                                >
                                    Функції редактора
                                </button>
                            </div>

                            {customTargetType === "navigate" ? (
                                <label className="block text-[12px] font-semibold">
                                    <span>Оберіть існуючу функцію / розділ</span>
                                    <select
                                        value={customTargetId}
                                        onChange={(e) => setCustomTargetId(e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-[#0A44CA]/20 bg-white px-3 py-2 text-[12.5px] font-medium text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    >
                                        {availableNavigateTargets.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            ) : (
                                <label className="block text-[12px] font-semibold">
                                    <span>Оберіть функцію редактора</span>
                                    <select
                                        value={customWriteAction}
                                        onChange={(e) => setCustomWriteAction(e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-[#0A44CA]/20 bg-white px-3 py-2 text-[12.5px] font-medium text-[#0A44CA] outline-none focus:border-[#0A44CA]"
                                    >
                                        {availableWriteActions.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setUnknownCommandDraft(null)}
                                className="rounded-xl border border-[#0A44CA]/15 px-3.5 py-2 text-[12px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                            >
                                Скасувати
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#0A44CA] px-4 py-2 text-[12px] font-semibold text-white shadow-md shadow-[#0A44CA]/20 hover:bg-[#0A44CA]/90"
                            >
                                Зберегти команду
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}
        </div>
    );
}