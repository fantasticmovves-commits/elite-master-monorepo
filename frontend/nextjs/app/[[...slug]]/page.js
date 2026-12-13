import { notFound } from "next/navigation";
import {
  getNavPages,
  getPageBySlug,
  getSiteSettings,
  pickLang,
  resolveMediaUrl,
  SITE_ORIGIN,
} from "@/lib/site-api";

export const revalidate = 3600;

function extractSeo(page, settings, lang = "ua") {
  const seo = page?.seo || {};
  const langSeo = seo[lang] || seo.ua || seo.ru || {};
  const legacyTitle = typeof seo.title === "object" ? pickLang(seo.title, lang) : seo.title;
  const legacyDesc =
    typeof seo.description === "object" ? pickLang(seo.description, lang) : seo.description;

  const title =
    langSeo.title ||
    legacyTitle ||
    pickLang(page?.title, lang) ||
    pickLang(settings?.brand, lang) ||
    "Elite Master";

  const description =
    langSeo.description ||
    legacyDesc ||
    pickLang(settings?.tagline, lang) ||
    "";

  const heroBlock = Array.isArray(page?.blocks)
    ? page.blocks.find((b) => b?.image)
    : null;
  const ogImage = resolveMediaUrl(heroBlock?.image || "");

  return { title, description, ogImage };
}

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const slugParts = resolvedParams?.slug || [];

  const [page, settings] = await Promise.all([
    getPageBySlug(slugParts),
    getSiteSettings(),
  ]);

  if (!page) {
    return { title: "Сторінку не знайдено — Elite Master" };
  }

  const { title, description, ogImage } = extractSeo(page, settings, lang);
  const canonicalPath = slugParts.length ? `/${slugParts.join("/")}` : "/";
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === "/" ? "" : canonicalPath}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: pickLang(settings?.brand, lang) || "Elite Master",
      locale: lang === "ru" ? "ru_UA" : "uk_UA",
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function DynamicSitePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const slugParts = resolvedParams?.slug || [];

  const [page, settings, navPages] = await Promise.all([
    getPageBySlug(slugParts),
    getSiteSettings(),
    getNavPages(),
  ]);

  if (!page) {
    notFound();
  }

  const { title, description } = extractSeo(page, settings, lang);
  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <main data-slug={page.slug} data-lang={lang} className="min-h-screen">
      <section className="mx-auto max-w-5xl px-6 py-12">
        <p className="text-xs uppercase tracking-wider opacity-60">
          {pickLang(settings?.brand, lang) || "Elite Master"} · {page.slug}
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          {pickLang(page.title, lang) || title}
        </h1>
        {description ? <p className="mt-3 opacity-80">{description}</p> : null}
        <div className="mt-8 space-y-4">
          {blocks.map((block, idx) => (
            <div key={block.id || idx} className="rounded-xl border p-4">
              <div className="text-xs font-mono opacity-60">
                block: {block.type} #{idx + 1}
              </div>
              {block.title ? (
                <h2 className="mt-1 text-lg font-semibold">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              {block.text || block.body || block.subtitle ? (
                <p className="mt-1 whitespace-pre-line text-sm opacity-85">
                  {pickLang(block.text || block.body || block.subtitle, lang)}
                </p>
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-10 text-xs opacity-60">
          Навігаційних сторінок у базі: {navPages.length}
        </div>
      </section>
    </main>
  );
}
