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
  if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;
  const clean = href.startsWith("/") ? href : `/${href}`;
  if (lang === "ru") {
    if (clean === "/ru" || clean.startsWith("/ru/")) return clean;
    return clean === "/" ? "/ru" : `/ru${clean}`;
  }
  if (clean === "/ru") return "/";
  if (clean.startsWith("/ru/")) return clean.slice(3) || "/";
  return clean;
}

export const SITE_STRINGS = {
  freeVisit: { ua: "Виїзд по Києву за 2 години", ru: "Выезд по Киеву за 2 часа" },
  noWeekends: { ua: "Без вихідних, 9:00–20:00", ru: "Без выходных, 9:00–20:00" },
  warranty: { ua: "Гарантія до 12 місяців", ru: "Гарантия до 12 месяцев" },
  callMaster: { ua: "Викликати майстра", ru: "Вызвать мастера" },
  leaveRequest: { ua: "Залишити заявку", ru: "Оставить заявку" },
  sendRequest: { ua: "Надіслати заявку", ru: "Отправить заявку" },
  readMore: { ua: "Детальніше", ru: "Подробнее" },
  allArticles: { ua: "Усі статті", ru: "Все статьи" },
  blogTitle: { ua: "Поради майстрів", ru: "Советы мастеров" },
  reviewsTitle: { ua: "Відгуки клієнтів", ru: "Отзывы клиентов" },
};

export const MENU = [
  {
    label: { ua: "Про нас", ru: "О нас" },
    link: "/about",
  },
  {
    label: { ua: "Ремонт у районах", ru: "Ремонт в районах" },
    link: "/remont-washing-mashin",
    children: [
      {
        label: { ua: "Ремонт кондиціонерів", ru: "Ремонт кондиционеров" },
        link: "/remont/condicioner-kiev",
      },
      {
        label: { ua: "Ремонт холодильників", ru: "Ремонт холодильников" },
        link: "/remont/refrigerator-kiev",
      },
      {
        label: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомоечных машин" },
        link: "/remont/dishwashing-kiev",
      },
      {
        label: { ua: "Лівий берег", ru: "Левый берег" },
        link: "/remont/levij",
      },
      {
        label: { ua: "Правий берег", ru: "Правый берег" },
        link: "/remont/pravij",
      },
    ],
  },
  {
    label: { ua: "Ціни", ru: "Цены" },
    link: "/prices",
  },
  {
    label: { ua: "Контакти", ru: "Контакты" },
    link: "/contacts",
  },
  {
    label: { ua: "Відгуки", ru: "Отзывы" },
    link: "/reviews",
  },
  {
    label: { ua: "Марка", ru: "Марка" },
    link: "/remont-washing-mashin",
    children: [
      {
        label: { ua: "Ремонт пральних машин Bosch", ru: "Ремонт стиральных машин Bosch" },
        link: "/remont-washing-mashin-bosch",
      },
      {
        label: { ua: "Ремонт пральних машин Samsung", ru: "Ремонт стиральных машин Samsung" },
        link: "/remont-washing-mashin-samsung",
      },
      {
        label: { ua: "Ремонт пральних машин LG", ru: "Ремонт стиральных машин LG" },
        link: "/remont-washing-mashin-lg",
      },
      {
        label: { ua: "Ремонт пральних машин Siemens", ru: "Ремонт стиральных машин Siemens" },
        link: "/remont-washing-mashin-siemens",
      },
      {
        label: { ua: "Ремонт пральних машин Miele", ru: "Ремонт стиральных машин Miele" },
        link: "/remont-washing-mashin-miele",
      },
    ],
  },
];

export const REPAIR_CATEGORIES = [
  {
    id: "washing",
    key: "washing",
    slug: "remont-washing-mashin",
    href: "/remont-washing-mashin",
    label: { ua: "Пральні машини", ru: "Стиральные машины" },
    title: { ua: "Ремонт пральних машин", ru: "Ремонт стиральных машин" },
  },
  {
    id: "refrigerator",
    key: "refrigerator",
    slug: "remont/refrigerator-kiev",
    href: "/remont/refrigerator-kiev",
    label: { ua: "Холодильники", ru: "Холодильники" },
    title: { ua: "Ремонт холодильників", ru: "Ремонт холодильников" },
  },
  {
    id: "conditioner",
    key: "conditioner",
    slug: "remont/condicioner-kiev",
    href: "/remont/condicioner-kiev",
    label: { ua: "Кондиціонери", ru: "Кондиционеры" },
    title: { ua: "Ремонт кондиціонерів", ru: "Ремонт кондиционеров" },
  },
  {
    id: "dishwasher",
    key: "dishwasher",
    slug: "remont/dishwashing-kiev",
    href: "/remont/dishwashing-kiev",
    label: { ua: "Посудомийні машини", ru: "Посудомоечные машины" },
    title: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомийних машин" },
  },
];

async function fetchJson(path, fallback = null, tags = ["site-data"]) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate: 30, tags },
    });
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.pages)) return data.pages;
  if (Array.isArray(data?.posts)) return data.posts;
  if (Array.isArray(data?.reviews)) return data.reviews;
  return [];
}

function normalizeSlug(s) {
  return String(s || "").trim().replace(/^\/+|\/+$/g, "");
}

export async function getSiteSettings() {
  return (await fetchJson("/site/settings", {}, ["site-data", "settings"])) || {};
}

export async function getAllPages() {
  const data = await fetchJson("/site/pages", [], ["site-data", "pages"]);
  const list = unwrapList(data);
  if (list.length > 0) return list;
  const alt = await fetchJson("/pages", [], ["site-data", "pages"]);
  return unwrapList(alt);
}

export async function getPageBySlug(slug = "home") {
  const raw = String(slug ?? "").trim();
  const clean = normalizeSlug(raw) || "home";
  const tags = ["site-data", "pages", `page:${clean}`];

  const isHome = ["", "/", "home", "index", "main"].includes(clean.toLowerCase());
  const candidates = isHome
    ? ["home", "index", "main"]
    : [clean];

  for (const cand of candidates) {
    // 1. Direct path without encoding slashes (works with FastAPI `{slug:path}`)
    const pathUnencoded = cand.split("/").map(encodeURIComponent).join("/");
    const direct = await fetchJson(`/site/pages/${pathUnencoded}`, null, tags);
    if (direct && (direct.blocks || direct.title || direct.slug !== undefined)) {
      return direct;
    }

    // 2. Query parameter variant (`/site/page?slug=...` or `/site/pages/by-slug?slug=...`)
    const byQuery = await fetchJson(`/site/page?slug=${encodeURIComponent(cand)}`, null, tags);
    if (byQuery && (byQuery.blocks || byQuery.title || byQuery.slug !== undefined)) {
      return byQuery;
    }
  }

  // 3. Fallback: find inside all pages list
  const all = await getAllPages();
  if (all.length > 0) {
    const found = all.find((p) => {
      if (!p) return false;
      const pSlug = normalizeSlug(p.slug);
      if (isHome) {
        return p.isHome === true || ["", "home", "index", "main"].includes(pSlug.toLowerCase());
      }
      return pSlug === clean;
    });
    if (found) {
      // If list item doesn't include blocks, fetch by its exact id/slug
      if (!found.blocks && found.slug) {
        const exactPath = normalizeSlug(found.slug).split("/").map(encodeURIComponent).join("/");
        const full = await fetchJson(`/site/pages/${exactPath}`, null, tags);
        if (full) return full;
      }
      return found;
    }
  }

  return null;
}

export async function getNavPages() {
  const pages = await getAllPages();
  return pages.filter((p) => p && p.published !== false && p.showInNav !== false);
}

export async function getBlogPosts() {
  const data = await fetchJson("/blog", null, ["site-data", "blog"]);
  const list = unwrapList(data);
  if (list.length > 0) return list;
  const alt = await fetchJson("/site/blog", [], ["site-data", "blog"]);
  return unwrapList(alt);
}

export async function getBlogPostBySlug(slug) {
  if (!slug) return null;
  const clean = normalizeSlug(slug);
  const pathUnencoded = clean.split("/").map(encodeURIComponent).join("/");
  const direct = await fetchJson(`/blog/${pathUnencoded}`, null, ["site-data", "blog", `blog:${clean}`]);
  if (direct && (direct.slug || direct.title)) return direct;
  const alt = await fetchJson(`/site/blog/${pathUnencoded}`, null, ["site-data", "blog", `blog:${clean}`]);
  if (alt && (alt.slug || alt.title)) return alt;
  const posts = await getBlogPosts();
  return posts.find((p) => normalizeSlug(p?.slug) === clean) || null;
}

export async function getReviews() {
  const data = await fetchJson("/reviews", [], ["site-data", "reviews"]);
  return unwrapList(data);
}
