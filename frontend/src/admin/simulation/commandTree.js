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
            { id: "create_post", label: "Створити статтю", phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья", "статтю", "статью", "напиши статтю", "напиши статью", "нова", "новая"] },
            { id: "open_post", label: "Відкрити статтю", phrases: ["відкрити статтю", "открыть статью", "відкрий статтю", "открой статью", "покажи статтю", "покажи статью"] },
            { id: "search_blog", label: "Пошук по блогу", phrases: ["пошук по блогу", "поиск по блогу", "знайти статтю", "найти статью", "пошук статті", "поиск статьи", "шукай статтю", "ищи статью"] },
            { id: "create_category", label: "Створити категорію", phrases: ["створити категорію", "создать категорию", "категорія", "категория", "нова категорія", "новая категория"] },
            { id: "list_posts", label: "Список статей", phrases: ["список статей", "усі статті", "все статьи", "покажи статті", "покажи статьи", "статті", "статьи"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись", "назад в меню", "повернутися", "вернуться"] },
        ],
    },
    pages: {
        title: "Сторінки",
        hints: [
            { id: "search_pages", label: "Пошук сторінок", phrases: ["пошук сторінок", "знайти сторінку", "поиск страниц", "найти страницу"] },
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
            { id: "write_body", label: "Диктувати текст", phrases: ["диктувати", "писати", "текст", "диктовка", "пиши", "диктуй"] },
            { id: "set_category", label: "В категорію", phrases: ["в категорію", "категорія", "в категорию"] },
            { id: "set_section", label: "В розділ", phrases: ["в розділ", "розділ", "в раздел"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export const WRITE_COMMANDS = [
    { id: "delete_word", phrases: ["стерти останнє слово", "удали последнее слово", "стерти слово", "удали слово", "видали слово", "удали слово"] },
    { id: "delete_sentence", phrases: ["стерти речення", "удали предложение", "стерти предложение", "видали речення"] },
    { id: "clear_all", phrases: ["очистити все", "очистить всё", "очистити", "заново", "очисти текст", "очистити текст"] },
    { id: "period", phrases: ["крапка", "точка", "постав крапку", "поставь точку"] },
    { id: "comma", phrases: ["кома", "запятая", "постав кому", "поставь запятую"] },
    { id: "done", phrases: ["готово", "зберегти", "сохранить", "закінчити", "закончить", "збережи", "сохрани", "закінчи"] },
    { id: "back", phrases: ["назад", "вийти з писання", "стоп диктовка", "вийти", "выйти", "закрити", "закрыть"] },
];

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»""'.,!?;:()]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/** Flexible match: phrase contained in transcript or transcript contained in phrase. */
export function matchCommand(transcript, hints) {
    const t = norm(transcript);
    if (!t || t.length < 2) return null;

    let best = null;
    let bestLen = 0;

    for (const h of hints) {
        for (const p of h.phrases) {
            const np = norm(p);
            if (!np) continue;
            // full equality, ends with, includes, or transcript is the short keyword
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

export function buildSeoSlug(text) {
    if (!text) return "";
    return String(text)
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-z0-9а-яіїєґ\s-]/gi, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80);
}

export const HINT_FOLLOWUPS = {
    blog: ["створити статтю", "список статей", "назад"],
    pages: ["пошук сторінок", "створити сторінку", "назад"],
    create_post: ["диктувати", "зберегти", "назад"],
    write: ["крапка", "кома", "готово"],
};

export const EDITOR_FLOATING_HINTS = [
    { id: "period", label: "Крапка", phrases: ["крапка", "точка"] },
    { id: "comma", label: "Кома", phrases: ["кома", "запятая"] },
    { id: "done", label: "Готово", phrases: ["готово", "зберегти"] },
    { id: "back", label: "Назад", phrases: ["назад", "вийти"] },
];


export function parseSelectWordCommand(transcript) {
    const t = (transcript || "").toLowerCase().trim();
    const m = t.match(/(?:виділи|выдели|select)\s+(?:слово\s+)?(.+)/);
    return m ? m[1].trim() : null;
}
