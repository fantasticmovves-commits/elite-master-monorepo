import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { FormContainer } from "@/components/LeadFormClient";
import {
  SITE_ORIGIN,
  getBlogPostBySlug,
  getNavPages,
  getSiteSettings,
  pickLang,
  resolveMediaUrl,
  withLangHref,
} from "@/lib/site-api";

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const post = await getBlogPostBySlug(resolvedParams?.slug);

  if (!post) {
    return { title: "Статтю не знайдено — Elite Master" };
  }

  const title = post.seo?.[lang]?.title || `${pickLang(post.title, lang)} — Elite Master`;
  const description = post.seo?.[lang]?.description || pickLang(post.excerpt, lang) || "";
  const ogImage = resolveMediaUrl(post.image || "");

  return {
    title,
    description,
    alternates: { canonical: `${SITE_ORIGIN}/blog/${post.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_ORIGIN}/blog/${post.slug}`,
      type: "article",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function BlogPostPage({ params, searchParams }) {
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

  const body = pickLang(post.body, lang);
  const isHtml = /<[a-z][\s\S]*>/i.test(body);
  const primaryPhone = Array.isArray(settings?.phones) ? settings.phones[0] || "" : "";

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#191B20]">
      <SiteHeader settings={settings} navPages={navPages} lang={lang} />
      <main className="flex-1 pt-[120px] md:pt-[150px]">
        <article className="mx-auto max-w-[880px] px-6 md:px-10">
          <Link
            href={withLangHref("/blog", lang)}
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#5C5D60] transition-colors hover:text-[#0A44CA]"
          >
            <ArrowLeft className="h-4 w-4" />
            {lang === "ru" ? "Назад к статьям" : "Назад до статей"}
          </Link>

          <h1 className="mt-6 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl text-balance">
            {pickLang(post.title, lang)}
          </h1>

          {post.created_at ? (
            <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#0A44CA]">
              {new Date(post.created_at).toLocaleDateString(lang === "ua" ? "uk-UA" : "ru-RU", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          ) : null}

          {post.image ? (
            <div className="mt-8">
              <img
                src={resolveMediaUrl(post.image)}
                alt={pickLang(post.title, lang)}
                className="aspect-[21/9] w-full rounded-2xl object-cover shadow-[0_24px_64px_rgba(0,0,0,0.10)]"
              />
            </div>
          ) : null}

          <div className="mt-10">
            {isHtml ? (
              <div
                className="rich-text text-[16px] text-[#191B20]/85"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            ) : (
              <div className="space-y-5">
                {body
                  .split("\n")
                  .filter(Boolean)
                  .map((line, i) =>
                    line.startsWith("## ") ? (
                      <h2 key={i} className="pt-4 font-serif text-2xl font-medium tracking-tight">
                        {line.slice(3)}
                      </h2>
                    ) : (
                      <p key={i} className="text-[16px] leading-relaxed text-[#191B20]/85">
                        {line}
                      </p>
                    )
                  )}
              </div>
            )}
          </div>
        </article>

        <FormContainer
          title={
            lang === "ru" ? "Нужен ремонт техники в Киеве?" : "Потрібен ремонт техніки у Києві?"
          }
          text={
            lang === "ru"
              ? "Оставьте заявку — мастер приедет сегодня и проведёт диагностику на дому."
              : "Залиште заявку — майстер приїде сьогодні та проведе діагностику вдома."
          }
          lang={lang}
          primaryPhone={primaryPhone}
        />
      </main>
      <SiteFooter settings={settings} lang={lang} />
    </div>
  );
}
