import { getBlogPosts, getNavPages, SITE_ORIGIN } from "@/lib/site-api";

export const revalidate = 3600;

export async function GET() {
  const [pages, posts] = await Promise.all([getNavPages(), getBlogPosts()]);
  const today = new Date().toISOString().slice(0, 10);

  const entries = [];
  for (const p of pages) {
    if (!p?.slug) continue;
    const loc = p.slug === "home" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${p.slug}`;
    entries.push(`  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`);
  }
  entries.push(`  <url><loc>${SITE_ORIGIN}/blog</loc><lastmod>${today}</lastmod></url>`);
  for (const post of posts) {
    if (!post?.slug) continue;
    entries.push(`  <url><loc>${SITE_ORIGIN}/blog/${post.slug}</loc><lastmod>${today}</lastmod></url>`);
  }

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join("\n") +
    "\n</urlset>\n";

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
