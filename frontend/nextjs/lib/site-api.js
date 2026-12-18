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

export function resolvePublicMediaUrl(url) {
  if (!url) return "";
  const str = String(url).trim();
  const railwayMediaMatch = str.match(/^https?:\/\/[^/]+\/api\/(media\/.+)$/i);
  if (railwayMediaMatch) {
    return `${SITE_ORIGIN}/api/${railwayMediaMatch[1]}`;
  }
  if (str.startsWith("/api/")) {
    return `${SITE_ORIGIN}${str}`;
  }
  if (str.startsWith("/")) {
    return `${SITE_ORIGIN}${str}`;
  }
  return str;
}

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
  if (
    href.startsWith("#") ||
    /^https?:\/\//i.test(href) ||
    href.startsWith("tel:") ||
    href.startsWith("mailto:")
  ) {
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
  noWeekends: { ua: "Без вихідних, 9:00–20:00", ru: "Без выходных, 9:00–20:00" },
  freeVisit: { ua: "Виїзд по Києву за 2 години", ru: "Выезд по Киеву за 2 часа" },
  more: { ua: "Детальніше", ru: "Подробнее" },
  ourServices: { ua: "Наші послуги", ru: "Наши услуги" },
  contacts: { ua: "Контакти", ru: "Контакты" },
  blog: { ua: "Поради", ru: "Советы" },
  address: { ua: "Адреса", ru: "Адрес" },
  workingHours: { ua: "Графік роботи", ru: "График работы" },
  email: { ua: "Email", ru: "Email" },
  messengers: { ua: "Viber / Telegram", ru: "Viber / Telegram" },
  formName: { ua: "Ваше ім'я", ru: "Ваше имя" },
  formPhone: { ua: "Телефон", ru: "Телефон" },
  formChoose: { ua: "Оберіть техніку", ru: "Выберите технику" },
  formMessage: { ua: "Коротко про проблему", ru: "Коротко о проблеме" },
  formSubmit: { ua: "Надіслати заявку", ru: "Отправить заявку" },
  formSending: { ua: "Надсилаємо…", ru: "Отправляем…" },
  formSuccess: {
    ua: "Дякуємо! Заявку прийнято — зателефонуємо найближчим часом.",
    ru: "Спасибо! Заявка принята — позвоним в ближайшее время.",
  },
  formError: {
    ua: "Не вдалося надіслати. Зателефонуйте нам, будь ласка.",
    ru: "Не удалось отправить. Позвоните нам, пожалуйста.",
  },
  formRequired: { ua: "Заповніть ім'я та телефон", ru: "Заполните имя и телефон" },
  langLabel: { ua: "Укр", ru: "Рус" },
  reviewName: { ua: "Ваше ім'я", ru: "Ваше имя" },
  reviewText: { ua: "Ваш відгук", ru: "Ваш отзыв" },
  reviewRating: { ua: "Оцінка (необов'язково)", ru: "Оценка (необязательно)" },
  reviewNoRating: { ua: "Без оцінки", ru: "Без оценки" },
  reviewSubmit: { ua: "Надіслати відгук", ru: "Отправить отзыв" },
  reviewSending: { ua: "Надсилаємо…", ru: "Отправляем…" },
  reviewSuccess: {
    ua: "Дякуємо за відгук! Він з'явиться на сайті після перевірки.",
    ru: "Спасибо за отзыв! Он появится на сайте после проверки.",
  },
  reviewError: {
    ua: "Не вдалося надіслати відгук. Спробуйте пізніше.",
    ru: "Не удалось отправить отзыв. Попробуйте позже.",
  },
  reviewRequired: {
    ua: "Заповніть ім'я та відгук (від 10 символів)",
    ru: "Заполните имя и отзыв (от 10 символов)",
  },
  appliances: [
    { value: "washing", label: { ua: "Пральна машина", ru: "Стиральная машина" } },
    { value: "fridge", label: { ua: "Холодильник", ru: "Холодильник" } },
    { value: "ac", label: { ua: "Кондиціонер", ru: "Кондиционер" } },
    { value: "dishwasher", label: { ua: "Посудомийна машина", ru: "Посудомоечная машина" } },
    { value: "other", label: { ua: "Інше", ru: "Другое" } },
  ],
};

export const MENU = [
  { label: { ua: "Про нас", ru: "О нас" }, link: "/" },
  {
    label: { ua: "Ремонт і гарантія", ru: "Ремонт и гарантия" },
    link: "/garantiya",
    children: [
      {
        label: { ua: "Ремонт кондиціонерів", ru: "Ремонт кондиционеров" },
        link: "/remont/remont-condicioners-kiev",
      },
      {
        label: { ua: "Ремонт холодильників", ru: "Ремонт холодильников" },
        link: "/remont/refrigerator-kiev",
      },
      {
        label: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомоечных машин" },
        link: "/remont/dishwashing-machine-kiev",
      },
      { label: { ua: "Лівий берег", ru: "Левый берег" }, link: "/remont/levij" },
      { label: { ua: "Правий берег", ru: "Правый берег" }, link: "/remont/pravij" },
    ],
  },
  { label: { ua: "Ціни", ru: "Цены" }, link: "/cena-na-remont-washing-machine-kiev" },
  { label: { ua: "Контакти", ru: "Контакты" }, link: "/contacts" },
  { label: { ua: "Відгуки", ru: "Отзывы" }, link: "/reviews" },
  {
    label: { ua: "Марка", ru: "Марка" },
    link: "/remont-washing-mashin",
    children: [
      { label: { ua: "Ремонт Bosch", ru: "Ремонт Bosch" }, link: "/remont-washing-mashin/bosch-kiev" },
      {
        label: { ua: "Ремонт Samsung", ru: "Ремонт Samsung" },
        link: "/remont-washing-mashin/samsung-kiev",
      },
      { label: { ua: "Ремонт LG", ru: "Ремонт LG" }, link: "/remont-washing-mashin/lg-kiev" },
      {
        label: { ua: "Ремонт Siemens", ru: "Ремонт Siemens" },
        link: "/remont-washing-mashin/siemens-kiev",
      },
      {
        label: { ua: "Ремонт Miele", ru: "Ремонт Miele" },
        link: "/remont-washing-mashin/miele-kiev",
      },
    ],
  },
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

export function stripHtml(html = "") {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function extractPageSummary(page, lang = "ua", maxLen = 135) {
  if (!page) return "";
  const seoDesc =
    page?.seo?.[lang]?.description ||
    page?.seo?.ua?.description ||
    page?.seo?.ru?.description ||
    "";
  if (seoDesc && String(seoDesc).trim()) {
    const clean = stripHtml(seoDesc);
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trim()}…` : clean;
  }

  const directDesc = pickLang(page?.description || page?.excerpt || page?.subtitle, lang);
  if (directDesc && String(directDesc).trim()) {
    const clean = stripHtml(directDesc);
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trim()}…` : clean;
  }

  const blocks = Array.isArray(page?.blocks) ? page.blocks : [];
  for (const b of blocks) {
    if (!b) continue;
    const candidate =
      pickLang(b.subtitle, lang) ||
      pickLang(b.body, lang) ||
      pickLang(b.text, lang);
    const clean = stripHtml(candidate);
    if (clean && clean.length >= 18) {
      return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trim()}…` : clean;
    }
  }
  return "";
}

export async function getAllPublishedPages() {
  const allData = await fetchJson("/pages?include_all=1", {
    revalidate: 1800,
    tags: ["pages"],
  });
  if (Array.isArray(allData) && allData.length > 0) {
    return allData.filter((p) => p && p.published !== false);
  }
  const navData = await fetchJson("/pages", {
    revalidate: 1800,
    tags: ["pages"],
  });
  return Array.isArray(navData) ? navData.filter((p) => p && p.published !== false) : [];
}
