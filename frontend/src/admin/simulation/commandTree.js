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

/**
 * Generates clean SEO-friendly English/transliterated slug from dictated words.
 * Example: "Чому пральна машина не зливає воду" -> "chomu-pralna-mashyna-ne-zlyvaye-vodu"
 */
export function buildSeoSlug(input) {
    const raw = (input || "").toLowerCase().trim();
    if (!raw) return "";

    const words = raw
        .replace(/[«»""'.,!?;:()—–-]+/g, " ")
        .split(/\s+/)
        .filter(Boolean);

    // Keep meaningful search words (drop single-letter filler particles if there are enough words)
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

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»""'.,!?;:()]/g, " ")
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
