/** Voice command tree for Simulation Mode (Ukrainian + Russian aliases). */

export const ROOT_HINTS = [
    { id: "blog", label: "Відкрити блог", phrases: ["відкрий блог", "открой блог", "блог", "blog"] },
    { id: "pages", label: "Сторінки", phrases: ["відкрий сторінки", "страницы", "сторінки", "pages"] },
    { id: "media", label: "Медіа", phrases: ["відкрий медіа", "медиа", "медіа", "media"] },
    { id: "leads", label: "Заявки", phrases: ["відкрий заявки", "заявки", "лиды", "leads"] },
    { id: "settings", label: "Налаштування", phrases: ["налаштування", "настройки", "settings"] },
    { id: "exit", label: "Вийти", phrases: ["вийти", "выход", "закрити", "закрыть", "exit", "стоп"] },
];

export const SECTIONS = {
    blog: {
        title: "Блог",
        hints: [
            { id: "create_post", label: "Створити статтю", phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья"] },
            { id: "open_post", label: "Відкрити статтю", phrases: ["відкрити статтю", "открыть статью"] },
            { id: "create_category", label: "Створити категорію", phrases: ["створити категорію", "создать категорию", "категорія"] },
            { id: "list_posts", label: "Список статей", phrases: ["список статей", "усі статті", "все статьи"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "назад в меню"] },
        ],
    },
    pages: {
        title: "Сторінки",
        hints: [
            { id: "create_page", label: "Створити сторінку", phrases: ["створити сторінку", "создать страницу"] },
            { id: "edit_page", label: "Редагувати сторінку", phrases: ["редагувати", "редактировать"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись"] },
        ],
    },
    media: {
        title: "Медіа",
        hints: [
            { id: "upload", label: "Завантажити файл", phrases: ["завантажити", "загрузить", "upload"] },
            { id: "gallery", label: "Галерея", phrases: ["галерея", "gallery"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись"] },
        ],
    },
    leads: {
        title: "Заявки",
        hints: [
            { id: "new_leads", label: "Нові заявки", phrases: ["нові заявки", "новые"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись"] },
        ],
    },
    settings: {
        title: "Налаштування",
        hints: [
            { id: "contacts", label: "Контакти", phrases: ["контакти", "контакты"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись"] },
        ],
    },
    create_post: {
        title: "Нова стаття",
        hints: [
            { id: "write_body", label: "Диктувати текст", phrases: ["диктувати", "писати", "текст", "диктовка", "пиши"] },
            { id: "set_category", label: "В категорію", phrases: ["в категорію", "категорія", "в категорию"] },
            { id: "set_section", label: "В розділ", phrases: ["в розділ", "розділ", "в раздел"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись"] },
        ],
    },
};

export const WRITE_COMMANDS = [
    { id: "delete_word", phrases: ["стерти останнє слово", "удали последнее слово", "стерти слово", "удали слово"] },
    { id: "delete_sentence", phrases: ["стерти речення", "удали предложение", "стерти предложение"] },
    { id: "clear_all", phrases: ["очистити все", "очистить всё", "очистити", "заново"] },
    { id: "done", phrases: ["готово", "зберегти", "сохранить", "закінчити", "закончить"] },
    { id: "back", phrases: ["назад", "вийти з писання", "стоп диктовка"] },
];

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/[«»""']/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/** Match latest speech against a list of hint objects with phrases. */
export function matchCommand(transcript, hints) {
    const t = norm(transcript);
    if (!t) return null;
    // Prefer longer phrase matches at the end of transcript
    let best = null;
    let bestLen = 0;
    for (const h of hints) {
        for (const p of h.phrases) {
            const np = norm(p);
            if (t.endsWith(np) || t.includes(` ${np}`) || t === np) {
                if (np.length >= bestLen) {
                    best = h;
                    bestLen = np.length;
                }
            }
        }
    }
    return best;
}

export function matchWriteCommand(transcript) {
    return matchCommand(transcript, WRITE_COMMANDS);
}
