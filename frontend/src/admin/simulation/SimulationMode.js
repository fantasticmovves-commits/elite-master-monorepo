import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hand, Mic, MicOff, Radio, Save, X } from "lucide-react";
import VoiceOrb from "./VoiceOrb";
import HintClouds from "./HintClouds";
import WritingDesk from "./WritingDesk";
import BlogSearchDrawer from "./BlogSearchDrawer";
import EditorFloatingHints from "./EditorFloatingHints";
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
    parseLanguageSwitchCommand,
    parseLineJumpCommand,
    parseParagraphCommand,
    parsePublishSelectedCommand,
    parseReplaceWordCommand,
    parseSearchColumnsCommand,
    parseSearchScrollCommand,
    parseSelectWordCommand,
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
    let before = src.slice(0, cutFrom);
    before = before.replace(/[ \t]+$/g, "");
    return before;
}

function deleteRangeClean(src, start, end) {
    const s = Math.max(0, Math.min(start, src.length));
    const e = Math.max(s, Math.min(end, src.length));
    const left = src.slice(0, s);
    const right = src.slice(e);
    return `${left}${right}`.replace(/[ \t]{2,}/g, " ");
}

function insertAroundWord(src, anchorWord, content, position = "after") {
    const text = String(src || "");
    const anchor = String(anchorWord || "").trim();
    const ins = String(content || "").trim();
    if (!text || !anchor || !ins) return { next: text, inserted: false };

    const lowerText = text.toLowerCase();
    const lowerAnchor = anchor.toLowerCase();
    const idx = lowerText.indexOf(lowerAnchor);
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

/**
 * L.U.N.O.S. SPACE — full-screen voice command and editing interface.
 */
export default function SimulationMode() {
    const [entered, setEntered] = useState(false);
    const [section, setSection] = useState(null); // null = root
    const [mode, setMode] = useState("navigate"); // navigate | write
    const [writeStep, setWriteStep] = useState("slug"); // slug | title | body
    const [editorFullscreen, setEditorFullscreen] = useState(false);
    const [editingPostId, setEditingPostId] = useState(null);
    const [slugRaw, setSlugRaw] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [metaDescription, setMetaDescription] = useState("");
    const [draft, setDraft] = useState("");
    const [undoStack, setUndoStack] = useState([]);
    const [awaitingWordSearchTerm, setAwaitingWordSearchTerm] = useState(false);
    const [wordSearchQuery, setWordSearchQuery] = useState("");
    const [highlightedHintIds, setHighlightedHintIds] = useState([]);
    const [hintsVisible, setHintsVisible] = useState(true);
    const [status, setStatus] = useState("Відкритий мікрофон активний — говоріть");
    const [lang, setLang] = useState("uk-UA");

    // Microphone mode: "open" (default hands-free) or "ptt" (push-to-talk)
    const [micMode, setMicMode] = useState("open");
    const [pttHolding, setPttHolding] = useState(false);

    // Blog search drawer state
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [blogPosts, setBlogPosts] = useState([]);
    const [loadingPosts, setLoadingPosts] = useState(false);
    const [twoColumnsWithMaterials, setTwoColumnsWithMaterials] = useState(false);

    const searchDrawerRef = useRef(null);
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

    const openBlogSearch = useCallback(async () => {
        setSection("blog");
        setSearchOpen(true);
        setStatus("Пошук по блогу — скажіть назву або номер статті");
        await fetchBlogPosts();
    }, [fetchBlogPosts]);

    const closeArticleToSearch = useCallback(async () => {
        setEditingPostId(null);
        setEditorFullscreen(false);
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
        setSection("blog");
        setSearchOpen(true);
        setStatus("Пошук по блогу — оберіть статтю для правки");
        await fetchBlogPosts();
    }, [fetchBlogPosts]);

    const openPostForEditing = useCallback((post) => {
        if (!post) return;
        const id = post.id || post._id || null;
        const titleText = normalizePostTitle(post);
        const bodyText = normalizePostBody(post);
        const slugText = post.slug || buildSeoSlug(titleText);

        setEditingPostId(id);
        setEditorFullscreen(false);
        setSlugRaw(slugText);
        setPostTitle(titleText);
        setMetaDescription("");
        setDraft(bodyText);
        setUndoStack([]);
        setHighlightedHintIds([]);
        setAwaitingWordSearchTerm(false);
        setWordSearchQuery("");
        setWriteStep("body");
        setMode("write");
        setSearchOpen(false);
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
                    title: post.title || { ua: titleText, ru: titleText },
                    body: post.body || { ua: bodyText, ru: bodyText },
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

    const hints = useMemo(() => {
        if (mode === "write") return [];
        if (!section) return ROOT_HINTS.filter((h) => h.id !== "exit");
        return SECTIONS[section]?.hints || ROOT_HINTS;
    }, [section, mode]);

    const title = section ? SECTIONS[section]?.title || "" : "L.U.N.O.S. SPACE";

    const savePost = useCallback(async (published = false) => {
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
            setEditorFullscreen(false);
            setSlugRaw("");
            setPostTitle("");
            setMetaDescription("");
            setDraft("");
            setUndoStack([]);
            setHighlightedHintIds([]);
            setWriteStep("slug");
            setMode("navigate");
            setSection("blog");
            fetchBlogPosts();
        } catch (e) {
            toast.error(apiErrorText(e));
            setStatus("Помилка збереження");
        }
    }, [postTitle, draft, generatedSlug, editingPostId, metaDescription, fetchBlogPosts]);

    const startArticleFlow = useCallback(() => {
        setSearchOpen(false);
        setEditingPostId(null);
        setEditorFullscreen(false);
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

    const applyNavigate = useCallback((cmd) => {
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
        if (cmd.id === "back") {
            if (searchOpen) {
                setSearchOpen(false);
                setStatus("Блог — оберіть дію");
                return;
            }
            if (section === "create_post") {
                setSection("blog");
                setStatus("Блог — оберіть дію");
                return;
            }
            setSection(null);
            setStatus("Скажіть команду…");
            return;
        }
        if (cmd.id === "blog" || cmd.id === "pages" || cmd.id === "media" || cmd.id === "leads" || cmd.id === "settings") {
            setSearchOpen(false);
            setSection(cmd.id);
            setStatus(`${SECTIONS[cmd.id].title} — оберіть дію`);
            return;
        }
        if (cmd.id === "create_post" || cmd.id === "write_body") {
            startArticleFlow();
            return;
        }
        if (cmd.id === "save_post") {
            savePost(false);
            return;
        }
        if (cmd.id === "publish_post") {
            if (searchOpen) {
                const publishedPost = searchDrawerRef.current?.publishActivePost();
                if (!publishedPost) setStatus("Оберіть статтю у списку для публікації");
                return;
            }
            savePost(true);
            return;
        }
        setStatus(`L.U.N.O.S. SPACE: «${cmd.label}» (демо)`);
    }, [section, searchOpen, savePost, startArticleFlow, openBlogSearch]);

    const applyWrite = useCallback((transcript) => {
        const cleanTranscript = (transcript || "").trim();
        if (!cleanTranscript) return;

        // Voice language switching
        const langCmd = parseLanguageSwitchCommand(cleanTranscript);
        if (langCmd?.lang) {
            setLang(langCmd.lang);
            setStatus(langCmd.lang === "ru-RU" ? "Мову розпізнавання змінено на RU" : "Мову розпізнавання змінено на UK");
            return;
        }

        // Direct step jump
        const stepCmd = parseStepJumpCommand(cleanTranscript);
        if (stepCmd?.step) {
            setWriteStep(stepCmd.step);
            setStatus(
                stepCmd.step === "slug"
                    ? "Перейшли до кроку 1: Слаг"
                    : stepCmd.step === "title"
                      ? "Перейшли до кроку 2: Заголовок"
                      : "Перейшли до кроку 3: Текст статті"
            );
            return;
        }

        // Select/highlight a specific word: "виділи слово автомобіль"
        const selectWordCmd = parseSelectWordCommand(cleanTranscript);
        if (selectWordCmd?.word) {
            writingDeskRef.current?.findAndJumpToPhrase(selectWordCmd.word);
            activateRelatedHints("select_word");
            setStatus(`Виділено «${selectWordCmd.word}» — можете сказати «стерти виділене слово»`);
            return;
        }

        // Awaiting spoken word/phrase after "пошук слова"
        if (awaitingWordSearchTerm) {
            setAwaitingWordSearchTerm(false);
            writingDeskRef.current?.findAndJumpToPhrase(cleanTranscript);
            activateRelatedHints("find_word");
            setStatus(`Пошук слова/фрази: «${cleanTranscript}» — підсвічено наступні дії`);
            return;
        }

        // Direct voice search phrase: "пошук слова компресор"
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

        // Insert before/after a word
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

        // Voice replacement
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

        // Paragraph jump / select / delete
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

        // Line jump 1..500
        const lineCmd = parseLineJumpCommand(cleanTranscript);
        if (lineCmd) {
            writingDeskRef.current?.jumpToLine(lineCmd.lineNumber);
            setStatus(`Перехід до рядка #${lineCmd.lineNumber}`);
            return;
        }

        // Delete 1..20 words or single word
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

            if (cmd.id === "editor_fullscreen") {
                setEditorFullscreen(true);
                setStatus("Редактор розгорнуто на весь екран");
                return;
            }
            if (cmd.id === "editor_halfscreen") {
                setEditorFullscreen(false);
                setStatus("Редактор відкрито на пів екрана");
                return;
            }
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
                    setStatus("Спочатку надиктуйте текст статті для генерації SEO");
                    return;
                }
                if (seo.title) setPostTitle(seo.title);
                if (seo.slug) setSlugRaw(seo.slug);
                if (seo.metaDescription) setMetaDescription(seo.metaDescription);
                setStatus("Згенеровано заголовок, SEO-слаг та опис");
                toast.success("SEO-дані згенеровано з тексту статті");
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
                setStatus("Скажіть слово або словосполучення для пошуку в статті");
                return;
            }
            if (cmd.id === "close_article") {
                closeArticleToSearch();
                return;
            }
            if (cmd.id === "create_new_article") {
                startArticleFlow();
                return;
            }
            if (cmd.id === "scroll_bottom") {
                writingDeskRef.current?.scrollToBottom();
                setStatus("Прокручено статтю в самий низ до курсору");
                return;
            }
            if (cmd.id === "scroll_top") {
                writingDeskRef.current?.scrollToTop();
                setStatus("Прокручено статтю вгору");
                return;
            }
            if (cmd.id === "close_slug") {
                setWriteStep("title");
                setStatus("Крок 2: скажіть назву статті, потім «закінчити заголовок»");
                return;
            }
            if (cmd.id === "finish_title") {
                setWriteStep("body");
                setStatus("Крок 3: диктуйте текст статті");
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
                savePost(false);
                return;
            }
            if (cmd.id === "publish_post") {
                savePost(true);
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
                setStatus("Нова стаття");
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
    }, [
        awaitingWordSearchTerm,
        wordSearchQuery,
        draft,
        postTitle,
        metaDescription,
        generatedSlug,
        writeStep,
        activateRelatedHints,
        pushUndoSnapshot,
        handleUndo,
        savePost,
        closeArticleToSearch,
        startArticleFlow,
    ]);

    const onFinal = useCallback(
        (text) => {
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
                applyWrite(text);
                return;
            }

            const pool = !section ? ROOT_HINTS : SECTIONS[section]?.hints || ROOT_HINTS;
            const cmd = matchCommand(text, pool);
            if (cmd) applyNavigate(cmd);
            else setStatus("Чую: «" + text + "» — скажіть точніше з підказки");
        },
        [searchOpen, mode, section, blogPosts, openPostForEditing, applyNavigate, applyWrite]
    );

    const { supported, listening, interim, lastHeard, error, start, stop } = useCommandSpeech({
        lang,
        enabled: entered,
        onFinal,
    });

    // Enforce mic mode behavior:
    // - "open": open mic runs continuously by default
    // - "ptt": push-to-talk listens only while holding the PTT button
    useEffect(() => {
        if (!entered) return;
        if (micMode === "open") {
            if (!listening) start();
        } else if (micMode === "ptt") {
            if (pttHolding && !listening) start();
            if (!pttHolding && listening) stop();
        }
    }, [entered, micMode, pttHolding, listening, start, stop]);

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
        setStatus("Відкритий мікрофон закрито — утримуйте кнопку «Тримати і говорити»");
    };

    const level = useVoiceLevel(listening && entered);

    const exit = () => {
        window.location.href = "/admin";
    };

    const helperPrompt = useMemo(() => {
        if (searchOpen && mode === "navigate") {
            return "Скажіть назву/номер статті, «дві колонки», «одна колонка» або «опублікувати».";
        }
        if (mode === "write") {
            return "Скажіть «на весь екран», «на пів екрана», «виділи слово ...» або «наступний збіг».";
        }
        return "Відкритий мікрофон активний — скажіть: «блог», «пошук» або «заявки»";
    }, [mode, searchOpen]);

    return (
        <div className="fixed inset-0 z-[200] overflow-hidden bg-white">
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

            {/* Top bar with Open Mic + Close Open Mic + Push-to-Talk controls */}
            <div className="absolute left-0 right-0 top-14 z-50 flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#0A44CA]/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#0A44CA]">
                        L.U.N.O.S. SPACE
                    </span>
                    {!supported ? (
                        <span className="text-[13px] text-red-500">Голос не підтримується в цьому браузері (потрібен Chrome)</span>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Open Mic control + Close Open Mic */}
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
                            title="Постійно відкритий мікрофон (по дефолту)"
                        >
                            <Radio className={"h-3.5 w-3.5 " + (micMode === "open" && listening ? "animate-pulse" : "")} />
                            <span>Відкритий мікрофон</span>
                        </button>
                        {micMode === "open" ? (
                            <button
                                type="button"
                                onClick={closeOpenMic}
                                className="ml-1 inline-flex h-8 items-center gap-1 rounded-full bg-red-50 px-2.5 text-[11.5px] font-semibold text-red-600 transition hover:bg-red-100"
                                title="Закрити відкритий мікрофон"
                            >
                                <MicOff className="h-3.5 w-3.5" />
                                <span>Закрити</span>
                            </button>
                        ) : null}
                    </div>

                    {/* Push-to-talk (мікрофон по нажиманню) */}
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
                                : micMode === "ptt"
                                  ? "border-[#0A44CA]/35 bg-white text-[#0A44CA] hover:bg-[#0A44CA]/5"
                                  : "border-[#0A44CA]/15 bg-white text-[#0A44CA]/75 hover:border-[#0A44CA]/35 hover:text-[#0A44CA]")
                        }
                        title="Натисніть і утримуйте, щоб говорити (мікрофон по нажиманню)"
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
                        title="Мова розпізнавання"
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

            {/* Vertical L.U.N.O.S. Blog Search Drawer */}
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

            {/* Floating navigation hints */}
            <AnimatePresence>
                {mode === "navigate" && !searchOpen ? (
                    <HintClouds key={section || "root"} hints={hints} title={title} />
                ) : null}
            </AnimatePresence>

            {/* Chaotically floating editor hints to the RIGHT — always visible and non-overlapping even in fullscreen */}
            <AnimatePresence>
                {mode === "write" && hintsVisible ? (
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

            {/* Main stage */}
            <div
                className={
                    "relative z-10 flex h-full w-full items-center justify-center px-4 pt-16 transition-all duration-300 " +
                    (mode === "write" && !editorFullscreen
                        ? "flex-col gap-5 md:flex-row md:items-center md:justify-start md:gap-8 md:pl-8 md:pr-[24%]"
                        : searchOpen
                          ? "md:pl-[340px]"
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
                        isFullscreen={editorFullscreen}
                        onToggleFullscreen={(nextFull) => {
                            setEditorFullscreen(Boolean(nextFull));
                            setStatus(nextFull ? "Редактор розгорнуто на весь екран" : "Редактор відкрито на пів екрана");
                        }}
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
                                      ? "Крок 2: скажіть назву статті"
                                      : "Крок 3: диктуйте текст статті"
                            );
                        }}
                        onClose={closeArticleToSearch}
                    />
                ) : null}

                {/* Voice Orb: centered in half-screen, docked cleanly in bottom-right corner in fullscreen */}
                <div
                    className={
                        editorFullscreen && mode === "write"
                            ? "fixed bottom-4 right-5 z-50 flex items-center gap-3 rounded-full border border-[#0A44CA]/20 bg-white/95 px-4 py-2 shadow-[0_18px_45px_rgba(10,68,202,0.2)] backdrop-blur-xl"
                            : "flex shrink-0 flex-col items-center justify-center"
                    }
                >
                    {editorFullscreen && mode === "write" ? (
                        <>
                            <div className="scale-[0.42] origin-center -my-12 -mx-10">
                                <VoiceOrb level={level} listening={listening} label="" />
                            </div>
                            <div className="max-w-[14rem] pr-1">
                                <div className="truncate text-[11.5px] font-semibold text-[#0A44CA]">
                                    {listening ? (interim || status) : status}
                                </div>
                                {lastHeard ? (
                                    <div className="truncate text-[10px] text-[#0A44CA]/50">
                                        {lastHeard}
                                    </div>
                                ) : null}
                            </div>
                        </>
                    ) : (
                        <>
                            <VoiceOrb
                                level={level}
                                listening={listening}
                                label={listening ? (interim || "Слухаю…") : status}
                            />
                            {error ? <p className="mt-3 text-[13px] text-red-500">{error}</p> : null}
                            <p className="mt-5 max-w-md px-4 text-center text-[13px] leading-relaxed text-[#0A44CA]/55">
                                {helperPrompt}
                            </p>
                            {lastHeard ? (
                                <p className="mt-1.5 text-[12px] text-[#0A44CA]/40">Останнє: {lastHeard}</p>
                            ) : null}
                        </>
                    )}
                </div>
            </div>

            {/* Quick save bar when editing an existing post in simulation */}
            {mode === "write" && editingPostId ? (
                <div
                    className={
                        "fixed z-50 flex items-center gap-2 " +
                        (editorFullscreen ? "bottom-5 left-8" : "bottom-5 right-6")
                    }
                >
                    <button
                        type="button"
                        onClick={() => savePost(false)}
                        className="inline-flex items-center gap-2 rounded-full bg-[#0A44CA] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-lg shadow-[#0A44CA]/25 hover:bg-[#0A44CA]/90"
                    >
                        <Save className="h-4 w-4" />
                        Зберегти правки
                    </button>
                </div>
            ) : null}

            {/* Clickable fallback chips (if voice fails) */}
            {mode === "navigate" ? (
                <div className="absolute bottom-5 left-0 right-0 z-30 flex flex-wrap justify-center gap-2 px-4">
                    {hints.slice(0, 6).map((h) => (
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
        </div>
    );
}
