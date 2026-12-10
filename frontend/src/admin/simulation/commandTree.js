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
            { id: "write_body", label: "Диктувати текст", phrases: ["диктувати", "писати", "текст", "диктовка", "пиши", "диктуй"] },
            { id: "set_category", label: "В категорію", phrases: ["в категорію", "категорія", "в категорию"] },
            { id: "set_section", label: "В розділ", phrases: ["в розділ", "розділ", "в раздел"] },
            { id: "save_post", label: "Зберегти", phrases: ["зберегти", "сохранить", "зберегти статтю"] },
            { id: "publish_post", label: "Опублікувати", phrases: ["опублікувати", "опубликовать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export const WRITE_COMMANDS = [
    { id: "delete_word", phrases: ["стерти останнє слово", "удали последнее слово", "стерти слово", "удали слово"] },
    { id: "delete_sentence", phrases: ["стерти речення", "удали предложение", "стерти предложение"] },
    { id: "clear_all", phrases: ["очистити все", "очистить всё", "очистити", "заново"] },
    { id: "period", phrases: ["крапка", "точка", "точка"] },
    { id: "comma", phrases: ["кома", "запятая"] },
    { id: "exclamation", phrases: ["знак оклику", "восклицательный"] },
    { id: "question", phrases: ["знак питання", "вопросительный"] },
    { id: "new_paragraph", phrases: ["новий абзац", "новый абзац", "абзац"] },
    { id: "done", phrases: ["готово", "зберегти", "сохранить", "закінчити", "закончить"] },
    { id: "back", phrases: ["назад", "вийти з писання", "стоп диктовка"] },
];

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
