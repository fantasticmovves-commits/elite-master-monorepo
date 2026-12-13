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
  return url;
}

export function pickLang(val, lang = "ua") {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val[lang] || val.ua || val.ru || Object.values(val)[0] || "";
}

async function fetchJson(path, { revalidate = 3600, tags = [] } = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      next: { revalidate, tags },
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      return null;
    }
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
