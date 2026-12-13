import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  getBlogPostBySlug,
  getNavPages,
  getSiteSettings,
  pickLang,
  resolveMediaUrl,
  SITE_ORIGIN,
} from "@/lib/site-api";

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const post = await getBlogPostBySlug(resolvedParams?.slug);

  if (!post) {
    return { title: "Статтю не знайдено" };
  }

  const seo = post.seo?.[lang] || post.seo?.ua || post.seo?.ru || {};
  const title = seo.title || pickLang(post.title, lang);
  const description = seo.description || pickLang(post.excerpt, lang);
  const canonicalUrl = `${SITE_ORIGIN}/blog/${post.slug}`;
  const ogImage = resolveMediaUrl(post.image);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function BlogArticlePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";

  const [post, settings, navPages] = await Promise.all([
    getBlogPostBySlug(resolvedParams?.slug),
    getSiteSettings(),
    getNavPages(),
  ]);

  if (!post) {
    notFound();
  }

  const rawBody = pickLang(post.body, lang);
  const isHtml = /<[a-z][\s\S]*>/i.test(rawBody);
  const imgUrl = resolveMediaUrl(post.image);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1C1D20]">
      <SiteHeader settings={settings} navPages={navPages} lang={lang} />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 py-12 space-y-6">
        <Link
          href={lang === "ru" ? "/blog?lang=ru" : "/blog"}
          className="inline-block text-xs font-semibold uppercase tracking-wider text-[#5C5D60] hover:text-[#1C1D20]"
        >
          ← {lang === "ru" ? "Все статьи" : "Усі статті"}
        </Link>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
          {pickLang(post.title, lang)}
        </h1>

        {imgUrl ? (
          <img
            src={imgUrl}
            alt={pickLang(post.title, lang)}
            className="w-full h-64 sm:h-80 object-cover rounded-3xl border border-black/10"
          />
        ) : null}

        {isHtml ? (
          <div
            className="space-y-4 text-base leading-relaxed text-[#1C1D20]/90 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:pt-4 [&_p]:whitespace-pre-line"
            dangerouslySetInnerHTML={{ __html: rawBody }}
          />
        ) : (
          <div className="space-y-4 text-base leading-relaxed text-[#1C1D20]/90 whitespace-pre-line">
            {rawBody}
          </div>
        )}
      </main>
      <SiteFooter settings={settings} navPages={navPages} lang={lang} />
    </div>
  );
}
