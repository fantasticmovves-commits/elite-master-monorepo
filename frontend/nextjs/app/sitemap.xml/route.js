import { SITE_ORIGIN, getBlogPosts, getNavPages } from "@/lib/site-api";

export const revalidate = 3600;

export async function GET() {
  const [pages, posts] = await Promise.all([getNavPages(), getBlogPosts()]);
  const urls = new Set([`${SITE_ORIGIN}/`, `${SITE_ORIGIN}/blog`]);

  for (const p of pages) {
    if (!p?.slug || p.slug === "home") continue;
    urls.add(`${SITE_ORIGIN}/${p.slug.replace(/^\/+|\/+$/g, "")}`);
  }
  for (const post of posts) {
    if (!post?.slug) continue;
    urls.add(`${SITE_ORIGIN}/blog/${post.slug.replace(/^\/+|\/+$/g, "")}`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from(urls)
  .map((u) => `  <url><loc>${u}</loc></url>`)
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
