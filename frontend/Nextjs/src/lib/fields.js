export const REPAIR_CATEGORIES = [
    { id: "fridge", ua: "Холодильники", ru: "Холодильники" },
    { id: "washer", ua: "Пральні машини", ru: "Стиральные машины" },
    { id: "dishwasher", ua: "Посудомийні", ru: "Посудомоечные" },
    { id: "ac", ua: "Кондиціонери", ru: "Кондиционеры" },
    { id: "diagnostic", ua: "Діагностика", ru: "Диагностика" },
];

export function imgSrc(url) {
    if (!url) return "";
    const base = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "";
    if (url.startsWith("/api/")) return `${base}${url}`;
    return url;
}
