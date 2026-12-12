export const SECTIONS_MEDIA_AND_SETTINGS = {
    media: {
        title: "Медіа",
        hints: [
            { id: "media_upload", label: "Завантажити файл", phrases: ["завантажити", "завантажити файл", "загрузить", "загрузить файл", "upload"] },
            { id: "media_gallery", label: "Оновити галерею", phrases: ["галерея", "оновити медіа", "список медіа", "галерея", "обновить медиа"] },
            { id: "media_copy_url", label: "Копіювати посилання", phrases: ["копіювати посилання", "скопіювати", "копировать ссылку", "копировать"] },
            { id: "media_delete", label: "Видалити файл", phrases: ["видалити файл", "видалити медіа", "удалить файл", "удалить медиа"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    settings: {
        title: "Налаштування",
        hints: [
            { id: "settings_save", label: "Зберегти налаштування", phrases: ["зберегти налаштування", "сохранить настройки", "зберегти", "сохранить"] },
            { id: "settings_theme_season", label: "Сезонна тема", phrases: ["сезонна тема", "тема сезону", "сезонная тема", "зима", "літо", "весна", "осінь", "авто тема"] },
            { id: "settings_editor_theme", label: "Тема редактора", phrases: ["тема редактора", "ghost", "notion", "tiptap", "класична тема"] },
            { id: "settings_bg", label: "Фон адмінки", phrases: ["фон адмінки", "змінити фон", "фон", "неон", "графіт", "світлий фон"] },
            { id: "settings_telegram_test", label: "Тест Telegram", phrases: ["тест телеграм", "перевірити телеграм", "тест telegram", "тестове повідомлення"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export function parseMediaIndexCommand(transcript = "") {
    const clean = String(transcript).toLowerCase().trim();
    const m = clean.match(/(?:файл|медіа|фото|картинка|элемент|номер)\s*#?\s*(\d{1,3})|^(\d{1,3})$/);
    const numStr = m?.[1] || m?.[2];
    if (!numStr) return null;
    const idx = Number(numStr) - 1;
    return idx >= 0 ? idx : null;
}

export function parseSettingsVoicePatch(transcript = "") {
    const raw = String(transcript || "").trim();
    const low = raw.toLowerCase().replace(/ё/g, "е");
    if (!low) return null;

    // 1. Сезонна тема
    if (/(?:сезон|тема)[^\n]*?(?:авто|auto)/i.test(low)) return { patch: { theme_mode: "auto" }, label: "Тема сайту: Авто" };
    if (/(?:весна|spring)/i.test(low) && !/вставит|вікно/i.test(low)) return { patch: { theme_mode: "spring" }, label: "Тема сайту: Весна" };
    if (/(?:літо|лето|summer)/i.test(low)) return { patch: { theme_mode: "summer" }, label: "Тема сайту: Літо" };
    if (/(?:осінь|осень|autumn)/i.test(low)) return { patch: { theme_mode: "autumn" }, label: "Тема сайту: Осінь" };
    if (/(?:зима|winter)/i.test(low)) return { patch: { theme_mode: "winter" }, label: "Тема сайту: Зима" };

    // 2. Тема редактора
    if (/\bghost\b/i.test(low)) return { patch: { admin_editor_theme: "ghost" }, label: "Редактор: Ghost" };
    if (/\bnotion\b/i.test(low)) return { patch: { admin_editor_theme: "notion" }, label: "Редактор: Notion" };
    if (/\btiptap\b/i.test(low)) return { patch: { admin_editor_theme: "tiptap" }, label: "Редактор: Tiptap" };
    if (/(?:класичн\w*\s+тема|классическ\w*\s+тема)/i.test(low)) return { patch: { admin_editor_theme: "default" }, label: "Редактор: Класика" };

    // 3. Фон адмінки
    const bgMap = [
        { re: /(?:неон\s*фіолет|неон\s*фиолет)/i, val: "neon-violet", name: "Неон Фіолет" },
        { re: /(?:неон\s*кібер|неон\s*кибер)/i, val: "neon-cyber", name: "Неон Кібер" },
        { re: /(?:неон\s*лайм)/i, val: "neon-lime", name: "Неон Лайм" },
        { re: /(?:графіт|графит)/i, val: "graphite", name: "Графіт" },
        { re: /(?:пісок|песок)/i, val: "sand", name: "Пісок" },
        { re: /(?:м'ята|мята)/i, val: "mint", name: "М'ята" },
        { re: /(?:небо)/i, val: "sky", name: "Небо" },
        { re: /(?:світлий\s*фон|светлый\s*фон)/i, val: "light", name: "Світлий" },
    ];
    for (const item of bgMap) {
        if (item.re.test(low)) {
            return { patch: { admin_bg: item.val }, label: `Фон адмінки: ${item.name}` };
        }
    }

    // 4. Контакти (email / viber / telegram)
    const emailMatch = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch && /(?:пошта|email|емейл|почта)/i.test(low)) {
        return { patch: { email: emailMatch[0] }, label: `Email: ${emailMatch[0]}` };
    }

    const tgMatch = raw.match(/(?:телеграм|telegram|тг)\s*[@:]?\s*([a-zA-Z0-9_.-]{3,})/i);
    if (tgMatch?.[1]) {
        const handle = tgMatch[1].startsWith("@") ? tgMatch[1] : `@${tgMatch[1]}`;
        return { patch: { telegram: handle }, label: `Telegram: ${handle}` };
    }

    const viberMatch = raw.match(/(?:вайбер|viber)\s*[:+]?\s*([+0-9()\s-]{6,})/i);
    if (viberMatch?.[1]) {
        const v = viberMatch[1].trim();
        return { patch: { viber: v }, label: `Viber: ${v}` };
    }

    return null;
}
