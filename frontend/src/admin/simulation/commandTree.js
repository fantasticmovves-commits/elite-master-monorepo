export const ROOT_HINTS = [
    { id: "blog", label: "Відкрити блог", phrases: ["відкрий блог", "открой блог", "блог", "blog", "відкрити блог", "открыть блог"] },
    { id: "exit", label: "Вийти", phrases: ["вийти", "выход", "закрити", "закрыть", "exit", "стоп", "закрий"] },
];

export const SECTIONS = {
    blog: {
        title: "Блог",
        hints: [
            { id: "create_post", label: "Створити статтю", phrases: ["створити статтю", "создать статью", "нова стаття", "новая статья"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
    create_post: {
        title: "Нова стаття",
        hints: [
            { id: "write_body", label: "Диктувати статтю", phrases: ["диктувати", "писати", "текст", "диктовка"] },
            { id: "back", label: "Назад", phrases: ["назад", "повернутись", "вернись"] },
        ],
    },
};

export const HINT_FOLLOWUPS = {
    find_word: ["next_match", "prev_match"],
    select_word: ["next_match", "prev_match"],
    next_match: ["next_match", "prev_match"],
    prev_match: ["next_match", "prev_match"],
};

export const EDITOR_FLOATING_HINTS = [
    {
        id: "find_word",
        label: "Пошук слова",
        phrases: ["пошук слова", "пошук слів", "знайти слово", "поиск слова", "найти слово"],
    },
    {
        id: "select_word",
        label: "Виділити слово",
        phrases: ["виділити слово", "выделить слово", "виділи слово", "выдели слово"],
    },
    {
        id: "next_match",
        label: "Наступний збіг",
        phrases: ["наступний збіг", "наступне слово", "наступний", "следующий", "следующее"],
    },
    {
        id: "prev_match",
        label: "Попередній збіг",
        phrases: ["попередній збіг", "попереднє слово", "попередній", "предыдущий", "предыдущее"],
    },
];

export const WRITE_COMMANDS = [
    {
        id: "select_word",
        phrases: ["виділити слово", "выделить слово", "виділи слово", "выдели слово"],
    },
    {
        id: "start_word_search",
        phrases: ["пошук слова", "пошук слів", "знайти слово", "пошук фрази", "поиск слова", "найти слово"],
    },
    {
        id: "next_match",
        phrases: ["наступний збіг", "наступне слово", "наступний", "следующий", "следующее"],
    },
    {
        id: "prev_match",
        phrases: ["попередній збіг", "попереднє слово", "попередній", "предыдущий", "предыдущее"],
    },
];

function norm(s) {
    return (s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/['’ʼ`"]/g, "")
        .replace(/[^a-zа-яіїєґ0-9\s-]/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function buildSeoSlug(input) {
    return String(input || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70);
}

export function parseSelectWordCommand(transcript) {
    const raw = (transcript || "").trim();
    if (!raw) return null;
    const m = raw.match(/^(?:виділи|виділити|выдели|выделить|підсвіти|підсвітити)\s+слово\s+(.+)$/i);
    if (!m?.[1]) return null;
    const word = m[1].replace(/[.!?]+$/g, "").trim();
    if (!word) return null;
    return { word };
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
