import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BlocksRenderer from "@/components/BlocksRenderer";
import {
  getPageBySlug,
  getSiteSettings,
  pickLang,
  resolvePublicMediaUrl,
  SITE_ORIGIN,
} from "@/lib/site-api";

export const revalidate = 3600;

function extractSeo(page, settings, lang = "ua") {
  const seo = page?.seo || {};
  const langSeo = seo[lang] || seo.ua || seo.ru || {};
  const legacyTitle = typeof seo.title === "object" ? pickLang(seo.title, lang) : seo.title;
  const legacyDesc =
    typeof seo.description === "object" ? pickLang(seo.description, lang) : seo.description;

  const brand = pickLang(settings?.brand, lang) || "Elite Master";
  const rawTitle =
    langSeo.title ||
    legacyTitle ||
    pickLang(page?.title, lang) ||
    brand;

  const escapedBrand = brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const brandToken = `(?:${escapedBrand}|Elite[\s-]+Master)`;
  let cleaned = String(rawTitle).trim();
  cleaned = cleaned.replace(new RegExp(`(?:\s*[|—–-]\s*${brandToken})+$`, "gi"), "").trim();
  const title = cleaned || brand;
  const description =
    langSeo.description || legacyDesc || pickLang(settings?.tagline, lang) || "";

  const heroBlock = Array.isArray(page?.blocks)
    ? page.blocks.find((b) => b?.type === "hero" && (b?.image || b?.video)) ||
      page.blocks.find((b) => b?.image)
    : null;
  const ogImage = resolvePublicMediaUrl(heroBlock?.image || "");
  const ogImageAlt =
    pickLang(heroBlock?.imageAlt, lang) ||
    pickLang(heroBlock?.videoAlt, lang) ||
    title;

  return { title, description, ogImage, ogImageAlt };
}

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const slugParts = resolvedParams?.slug || [];

  const [page, settings] = await Promise.all([getPageBySlug(slugParts), getSiteSettings()]);

  if (!page) {
    return { title: "Сторінку не знайдено — Elite Master" };
  }

  const brand = pickLang(settings?.brand, lang) || "Elite Master";
  const { title, description, ogImage, ogImageAlt } = extractSeo(page, settings, lang);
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
      siteName: brand,
      locale: lang === "ru" ? "ru_UA" : "uk_UA",
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage, alt: ogImageAlt }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage, alt: ogImageAlt }] } : {}),
    },
  };
}

export default async function DynamicSitePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const slugParts = resolvedParams?.slug || [];

  const [page, settings] = await Promise.all([getPageBySlug(slugParts), getSiteSettings()]);

  if (!page) {
    notFound();
  }

  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#191B20]">
      <SiteHeader settings={settings} lang={lang} />
      <main className="flex-1" data-slug={page.slug} data-lang={lang}>
        <BlocksRenderer blocks={blocks} settings={settings} lang={lang} />
      </main>
      <SiteFooter settings={settings} lang={lang} />
    </div>
  );
}
