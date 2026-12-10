/** Voice command tree — Ukrainian + Russian, flexible matching. */

export const ROOT_HINTS = [
    { id: "blog", label: "Відкрити блог", phrases: ["відкрий блог", "открой блог", "блог", "blog", "відкрити блог", "открыть блог"] },
    { id: "pages", label: "Сторінки", phrases: ["відкрий сторінки", "открой страницы", "сторінки", "страницы", "pages", "сторінка"] },
    { id: "media", label: "Медіа", phrases: ["відкрий медіа", "открой медиа", "медіа", "медиа", "media"] },
    { id: "leads", label: "Заявки", phrases: ["відкрий заявки", "открой заявки", "заявки", "лиды", "leads"] },
    { id: "settings", label: "Налаштування", phrases: ["налаштування", "настройки", "settings", "відкрий налаштування", "открой настройки"] },
    { id: "exit", label: "Вийти", phrases: ["вийти", "выход", "закрити", "закрыть", "exit", "стоп", "закрий"] },
];

export const SECTIONS = {
    blog: {
        title: "Блог",
        hints: [
            { id: "create_post", label: "Створити статтю", phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья", "статтю", "статью"] },
            {
                id: "search_blog",
                label: "Пошук по блогу",
                phrases: [
                    "шукати",
                    "пошук",
                    "пошук по блогу",
                    "шукати по блогу",
                    "знайти статтю",
                    "искать",
                    "поиск",
                    "поиск по блогу",
                    "найти статью",
                    "search",
                ],
            },
            { id: "open_post", label: "Відкрити статтю", phrases: ["відкрити статтю", "открыть статью"] },
            { id: "list_posts", label: "Список статей", phrases: ["список статей", "усі статті", "все статьи", "статті"] },
            { id: "create_category", label: "Створити категорію", phrases: ["створити категорію", "создать категорию", "категорія", "категория"] },
            { id: "save_post", label: "Зберегти статтю", phrases: ["зберегти статтю", "сохранить статью", "зберегти", "сохранить"] },
            { id: "publish_post", label: "Опублікувати", phrases: ["опублікувати", "опубликовать", "публікувати", "опубликуй"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись", "назад в меню"] },
        ],
    },
    pages: {
        title: "Сторінки",
        hints: [
            { id: "create_page", label: "Створити сторінку", phrases: ["створити сторінку", "создать страницу"] },
            { id: "edit_page", label: "Редагувати сторінку", phrases: ["редагувати", "редактировать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    media: {
        title: "Медіа",
        hints: [
            { id: "upload", label: "Завантажити файл", phrases: ["завантажити", "загрузить", "upload"] },
            { id: "gallery", label: "Галерея", phrases: ["галерея", "gallery"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    leads: {
        title: "Заявки",
        hints: [
            { id: "new_leads", label: "Нові заявки", phrases: ["нові заявки", "новые", "новые заявки"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    settings: {
        title: "Налаштування",
        hints: [
            { id: "contacts", label: "Контакти", phrases: ["контакти", "контакты"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    create_post: {
        title: "Нова стаття",
        hints: [
            { id: "write_body", label: "Диктувати статтю", phrases: ["диктувати", "писати", "текст", "диктовка", "пиши", "диктуй"] },
            { id: "search_blog", label: "Пошук по блогу", phrases: ["шукати", "пошук", "пошук по блогу", "шукати по блогу", "искать", "поиск"] },
            { id: "set_category", label: "В категорію", phrases: ["в категорію", "категорія", "в категорию"] },
            { id: "set_section", label: "В розділ", phrases: ["в розділ", "розділ", "в раздел"] },
            { id: "save_post", label: "Зберегти", phrases: ["зберегти", "сохранить", "зберегти статтю"] },
            { id: "publish_post", label: "Опублікувати", phrases: ["опублікувати", "опубликовать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export const WRITE_COMMANDS = [
    { id: "close_slug", phrases: ["закрити слаг", "закрыть слаг", "готовий слаг", "готово слаг", "далі"] },
    { id: "finish_title", phrases: ["закінчити заголовок", "закончить заголовок", "закрити заголовок", "закрыть заголовок", "готовий заголовок"] },
    { id: "delete_word", phrases: ["стерти останнє слово", "удали последнее слово", "стерти слово", "удали слово"] },
    { id: "delete_sentence", phrases: ["стерти речення", "удали предложение", "стерти предложение"] },
    { id: "clear_all", phrases: ["очистити все", "очистить всё", "очистити", "заново"] },
    { id: "period", phrases: ["крапка", "точка"] },
    { id: "comma", phrases: ["кома", "запятая"] },
    { id: "exclamation", phrases: ["знак оклику", "восклицательный"] },
    { id: "question", phrases: ["знак питання", "вопросительный"] },
    { id: "new_paragraph", phrases: ["новий абзац", "новый абзац", "абзац"] },
    { id: "done", phrases: ["готово", "зберегти", "сохранить", "закінчити", "закончить"] },
    { id: "back", phrases: ["назад", "вийти з писання", "стоп диктовка"] },
];

const TRANSLIT_MAP = {
    а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye", ж: "zh",
    з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l", м: "m", н: "n",
    о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "yu", я: "ya",
    ы: "y", э: "e", ё: "yo", ъ: "",
};

const STOP_WORDS = new Set([
    "і", "й", "та", "в", "у", "на", "з", "із", "зі", "до", "від", "по", "за", "для", "про", "при", "як", "що", "це", "той", "та", "те", "ті",
    "и", "в", "во", "на", "с", "со", "к", "ко", "от", "по", "за", "для", "о", "об", "при", "как", "что", "это", "тот", "та", "то", "те",
]);

export function buildSeoSlug(input) {
    const raw = (input || "").toLowerCase().trim();
    if (!raw) return "";

    const words = raw
        .replace(/[«»""'.,!?;:()—–-]+/g, " ")
        .split(/\s+/)
        .filter(Boolean);

    const filtered = words.length > 3 ? words.filter((w) => !STOP_WORDS.has(w)) : words;
    const sourceWords = filtered.length ? filtered : words;

    const transliterated = sourceWords
        .join(" ")
        .split("")
        .map((ch) => (Object.prototype.hasOwnProperty.call(TRANSLIT_MAP, ch) ? TRANSLIT_MAP[ch] : ch))
        .join("");

    return transliterated
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70);
}

const WORD_NUMBERS = {
    один: 1, одна: 1, перший: 1, першу: 1, первый: 1, первую: 1,
    два: 2, дві: 2, другий: 2, другу: 2, второй: 2, вторую: 2,
    три: 3, третій: 3, третю: 3, третий: 3, третью: 3,
    чотири: 4, четвертий: 4, четверту: 4, четвертый: 4,
    пять: 5, "п'ять": 5, пʼять: 5, пятий: 5, п'яту: 5, пятый: 5,
    шість: 6, шостий: 6, шосту: 6, шестой: 6,
    сім: 7, сьомий: 7, сьому: 7, седьмой: 7,
    вісім: 8, восьмий: 8, восьму: 8, восьмой: 8,
    дев'ять: 9, девʼять: 9, девять: 9, дев'ятий: 9, девятый: 9,
    десять: 10, десятий: 10, десяту: 10, десятый: 10,
};

export function parseVoiceNumber(text) {
    const clean = norm(text);
    if (!clean) return null;
    const digitMatch = clean.match(/(\d{1,3})/);
    if (digitMatch) return Number(digitMatch[1]);
    for (const token of clean.split(/\s+/)) {
        if (WORD_NUMBERS[token]) return WORD_NUMBERS[token];
    }
    return null;
}

/**
 * Parses voice scroll commands for the accordion search drawer:
 * - "скроль вниз", "гортай вниз", "вниз", "на 2 вниз", "два вниз", "вниз на три"
 * - "скроль вверх", "гортай вгору", "вгору", "на 1 вверх", "один вгору"
 */
export function parseSearchScrollCommand(transcript) {
    const t = norm(transcript);
    if (!t) return null;

    const isClose =
        t.includes("закрий пошук") ||
        t.includes("закрій пошук") ||
        t.includes("сховай пошук") ||
        t.includes("закрити пошук") ||
        t === "закрий список" ||
        t === "закрій список";
    if (isClose) return { type: "close" };

    const downRegex = /(вниз|вниз\s+список|гортай\s+вниз|скроль\s+вниз|прокрути\s+вниз|листай\s+вниз|перегорни\s+вниз|вниз\s+на|на\s+\d+\s+вниз)/i;
    const upRegex = /(вверх|вгору|вгору\s+список|гортай\s+вверх|гортай\s+вгору|скроль\s+вверх|скроль\s+вгору|прокрути\s+вверх|прокрути\s+вгору|листай\s+вгору|перегорни\s+вгору|вверх\s+на|вгору\s+на|на\s+\d+\s+вверх|на\s+\d+\s+вгору)/i;

    const hasDown = downRegex.test(t) || /вниз/.test(t);
    const hasUp = upRegex.test(t) || /(вверх|вгору)/.test(t);

    if (!hasDown && !hasUp) return null;

    const count = parseVoiceNumber(t);
    const direction = hasDown && !hasUp ? "down" : hasUp && !hasDown ? "up" : hasDown ? "down" : "up";

    return {
        type: "scroll",
        direction,
        steps: count ? Math.min(Math.max(count, 1), 15) : null,
    };
}

/**
 * Matches an article by spoken article number ("стаття 2", "номер 3", "відкрий 1", "друга")
 * or by spoken words from its title / preview.
 */
export function matchArticleFromVoice(transcript, posts = []) {
    const t = norm(transcript);
    if (!t || !posts.length) return null;

    // 1. Explicit number / ordinal match ("стаття 2", "номер 3", "відкрий 1", or standalone number)
    const hasArticleWord = /(статт[яію]|номер|пункт|позиц[іяію]|відкрий|открой|обери|выбери|прав[аи]|редагуй)/.test(t);
    const num = parseVoiceNumber(t);
    if (num && num >= 1 && num <= posts.length && (hasArticleWord || t.split(/\s+/).length <= 3)) {
        return { post: posts[num - 1], index: num - 1, reason: "number" };
    }

    // 2. Title & snippet similarity match
    const queryTokens = t.split(/\s+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
    if (!queryTokens.length) return null;

    let bestScore = 0;
    let bestMatch = null;

    posts.forEach((post, idx) => {
        const titleStr = norm(typeof post.title === "string" ? post.title : post.title?.ua || post.title?.ru || "");
        const bodyStr = norm(typeof post.body === "string" ? post.body : post.body?.ua || post.body?.ru || "");
        const combined = `${titleStr} ${bodyStr}`.trim();
        if (!combined) return;

        let score = 0;
        if (titleStr && (titleStr.includes(t) || t.includes(titleStr))) {
            score += 12;
        }

        for (const tok of queryTokens) {
            if (titleStr.includes(tok)) score += 4;
            else if (bodyStr.includes(tok)) score += 1.5;
        }

        // Normalize slightly against query length so short exact title words still win cleanly
        const normalizedScore = score / Math.max(1, queryTokens.length * 0.75);
        if (normalizedScore > bestScore && score >= 4) {
            bestScore = normalizedScore;
            bestMatch = { post, index: idx, reason: "title" };
        }
    });

    return bestMatch;
}

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»""'.,!?;:()—–-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function matchCommand(transcript, hints) {
    const t = norm(transcript);
    if (!t || t.length < 2) return null;

    let best = null;
    let bestLen = 0;

    for (const h of hints) {
        for (const p of h.phrases) {
            const np = norm(p);
            if (!np) continue;
            const hit =
                t === np ||
                t.endsWith(np) ||
                t.includes(np) ||
                (np.length >= 4 && np.includes(t) && t.length >= 4);
            if (hit && np.length >= bestLen) {
                best = h;
                bestLen = np.length;
            }
        }
    }
    return best;
}

export function matchWriteCommand(transcript) {
    return matchCommand(transcript, WRITE_COMMANDS);
}
