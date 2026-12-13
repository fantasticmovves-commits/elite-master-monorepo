const RAW_BACKEND =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000";

export const BACKEND_ORIGIN = RAW_BACKEND.replace(/\/api\/?$/, "").replace(/\/$/, "");
export const API_BASE = `${BACKEND_ORIGIN}/api`;

export const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.elite-master.com.ua"
).replace(/\/$/, "");

export function resolveMediaUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/api/")) return `${BACKEND_ORIGIN}${url}`;
  if (url.startsWith("/")) return `${BACKEND_ORIGIN}${url}`;
  return url;
}

export function pickLang(val, lang = "ua") {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val[lang] || val.ua || val.ru || Object.values(val)[0] || "";
}

export function phoneToTel(phone) {
  if (!phone) return "";
  const cleaned = String(phone).replace(/[^+\d]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

export function withLangHref(href = "/", lang = "ua") {
  if (!href) return "/";
  if (href.startsWith("#") || /^https?:\/\//i.test(href) || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return href;
  }
  if (lang === "ru" && !href.includes("?")) {
    return `${href}?lang=ru`;
  }
  return href;
}

export const REPAIR_CATEGORIES = [
  { id: "fridge", ua: "Холодильники", ru: "Холодильники" },
  { id: "washing", ua: "Пральні машини", ru: "Стиральные машины" },
  { id: "ac", ua: "Кондиціонери", ru: "Кондиционеры" },
  { id: "dish", ua: "Посудомийні машини", ru: "Посудомоечные машины" },
  { id: "other", ua: "Інші послуги", ru: "Другие услуги" },
];

export const SITE_STRINGS = {
  warranty: { ua: "Гарантія до 12 місяців", ru: "Гарантия до 12 месяцев" },
  noWeekends: { ua: "Без вихідних · 09:00–20:00", ru: "Без выходных · 09:00–20:00" },
  freeVisit: { ua: "Виїзд майстра за 2 години", ru: "Выезд мастера за 2 часа" },
  more: { ua: "Детальніше", ru: "Подробнее" },
  ourServices: { ua: "Наші послуги", ru: "Наши услуги" },
  contacts: { ua: "Контакти", ru: "Контакты" },
  blog: { ua: "Блог", ru: "Блог" },
  address: { ua: "Адреса", ru: "Адрес" },
  workingHours: { ua: "Графік роботи", ru: "График работы" },
  email: { ua: "Email", ru: "Email" },
  messengers: { ua: "Месенджери", ru: "Мессенджеры" },
  formName: { ua: "Ваше ім’я", ru: "Ваше имя" },
  formPhone: { ua: "Ваш телефон", ru: "Ваш телефон" },
  formChoose: { ua: "Оберіть техніку", ru: "Выберите технику" },
  formMessage: { ua: "Опишіть поломку (необов’язково)", ru: "Опишите поломку (необязательно)" },
  formSubmit: { ua: "Викликати майстра", ru: "Вызвать мастера" },
  formSending: { ua: "Надсилаємо...", ru: "Отправляем..." },
  formSuccess: { ua: "Заявку прийнято! Майстер зв’яжеться з вами найближчим часом.", ru: "Заявка принята! Мастер свяжется с вами в ближайшее время." },
  formError: { ua: "Помилка надсилання. Спробуйте ще раз або зателефонуйте нам.", ru: "Ошибка отправки. Попробуйте ещё раз или позвоните нам." },
  formRequired: { ua: "Вкажіть коректне ім’я та телефон", ru: "Укажите корректное имя и телефон" },
  appliances: [
    { value: "washing", label: { ua: "Пральна машина", ru: "Стиральная машина" } },
    { value: "fridge", label: { ua: "Холодильник", ru: "Холодильник" } },
    { value: "ac", label: { ua: "Кондиціонер", ru: "Кондиционер" } },
    { value: "dish", label: { ua: "Посудомийна машина", ru: "Посудомоечная машина" } },
    { value: "other", label: { ua: "Інша техніка", ru: "Другая техника" } },
  ],
};

export const DEFAULT_MENU = [
  {
    link: "/remont",
    label: { ua: "Ремонт техніки", ru: "Ремонт техники" },
    children: [
      { link: "/remont-washing-mashin-kiev", label: { ua: "Пральні машини", ru: "Стиральные машины" } },
      { link: "/remont/refrigerator-kiev", label: { ua: "Холодильники", ru: "Холодильники" } },
      { link: "/remont/condicioner-kiev", label: { ua: "Кондиціонери", ru: "Кондиционеры" } },
      { link: "/remont/dishwashing-machine-kiev", label: { ua: "Посудомийні машини", ru: "Посудомоечные машины" } },
      { link: "/remont/pravij", label: { ua: "Правий берег Києва", ru: "Правый берег Киева" } },
      { link: "/remont/levij", label: { ua: "Лівий берег Києва", ru: "Левый берег Киева" } },
    ],
  },
  { link: "/about", label: { ua: "Про нас", ru: "О нас" } },
  { link: "/blog", label: { ua: "Блог", ru: "Блог" } },
  { link: "/contacts", label: { ua: "Контакти", ru: "Контакты" } },
];

async function fetchJson(path, { revalidate = 3600, tags = [] } = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate, tags },
    });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getSiteSettings() {
  return (await fetchJson("/settings", { revalidate: 3600, tags: ["settings"] })) || {};
}

export async function getNavPages() {
  const data = await fetchJson("/pages", { revalidate: 3600, tags: ["pages"] });
  return Array.isArray(data) ? data : [];
}

export async function getPageBySlug(slugParts = []) {
  const normalized =
    !slugParts || slugParts.length === 0
      ? "home"
      : slugParts.map((s) => decodeURIComponent(s)).join("/").replace(/^\/+|\/+$/g, "");
  return fetchJson(`/pages/by-slug/${encodeURIComponent(normalized).replace(/%2F/g, "/")}`, {
    revalidate: 3600,
    tags: ["pages", `page:${normalized}`],
  });
}

export async function getBlogPosts() {
  const data = await fetchJson("/blog", { revalidate: 3600, tags: ["blog"] });
  return Array.isArray(data) ? data : [];
}

export async function getBlogPostBySlug(slug) {
  const clean = String(slug || "").replace(/^\/+|\/+$/g, "");
  if (!clean) return null;
  return fetchJson(`/blog/${encodeURIComponent(clean)}`, {
    revalidate: 3600,
    tags: ["blog", `post:${clean}`],
  });
}
