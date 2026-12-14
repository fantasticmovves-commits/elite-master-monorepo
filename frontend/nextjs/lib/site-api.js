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
};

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

export async function getSiteSettings() {
  return (await fetchJson("/site/settings", {}, ["site-data", "settings"])) || {};
}

export async function getPageBySlug(slug = "home") {
  const clean = String(slug || "home").replace(/^\/+|\/+$/g, "") || "home";
  const encoded = encodeURIComponent(clean);
  return await fetchJson(`/site/pages/${encoded}`, null, ["site-data", "pages", `page:${clean}`]);
}

export async function getAllPages() {
  const data = await fetchJson("/site/pages", [], ["site-data", "pages"]);
  return Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
}

export async function getReviews() {
  const data = await fetchJson("/reviews", [], ["site-data", "reviews"]);
  return Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
}
