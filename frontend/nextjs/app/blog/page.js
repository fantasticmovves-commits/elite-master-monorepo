import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  SITE_ORIGIN,
  getBlogPosts,
  getNavPages,
  getSiteSettings,
  pickLang,
  resolveMediaUrl,
  withLangHref,
} from "@/lib/site-api";

export const revalidate = 3600;

export async function generateMetadata({ searchParams }) {
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  return {
    title: lang === "ru" ? "Полезные советы — Elite Master" : "Корисні поради — Elite Master",
    description:
      lang === "ru"
        ? "Советы по уходу за стиральными машинами, холодильниками, кондиционерами и посудомойками от мастеров Elite Master."
        : "Поради з догляду за пральними машинами, холодильниками, кондиціонерами та посудомийками від майстрів Elite Master.",
    alternates: { canonical: `${SITE_ORIGIN}/blog` },
  };
}

export default async function BlogPage({ searchParams }) {
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const [posts, settings, navPages] = await Promise.all([
    getBlogPosts(),
    getSiteSettings(),
    getNavPages(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#191B20]">
      <SiteHeader settings={settings} navPages={navPages} lang={lang} />
      <main className="flex-1 pt-[120px] md:pt-[150px] pb-16 md:pb-24">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
            Elite Master
          </p>
          <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl">
            {lang === "ru" ? "Полезные советы" : "Корисні поради"}
          </h1>

          {posts.length === 0 ? (
            <p className="mt-12 text-[15px] text-[#5C5D60]">
              {lang === "ru" ? "Статей пока нет." : "Статей поки немає."}
            </p>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id || post.slug}
                  href={withLangHref(`/blog/${post.slug}`, lang)}
                  className="group block overflow-hidden rounded-2xl border border-black/10 bg-white transition-all hover:shadow-[0_16px_48px_rgba(0,0,0,0.08)]"
                >
                  {post.image ? (
                    <div className="overflow-hidden">
                      <img
                        src={resolveMediaUrl(post.image)}
                        alt={pickLang(post.title, lang)}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  ) : null}
                  <div className="p-7">
                    {post.created_at ? (
                      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#0A44CA]">
                        {new Date(post.created_at).toLocaleDateString(
                          lang === "ua" ? "uk-UA" : "ru-RU"
                        )}
                      </p>
                    ) : null}
                    <h2 className="mt-3 font-serif text-[22px] font-medium leading-snug tracking-tight">
                      {pickLang(post.title, lang)}
                    </h2>
                    {post.excerpt ? (
                      <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-[#5C5D60]">
                        {pickLang(post.excerpt, lang)}
                      </p>
                    ) : null}
                    <span className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#0A44CA]">
                      {lang === "ru" ? "Читать статью" : "Читати статтю"}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <SiteFooter settings={settings} lang={lang} />
    </div>
  );
}
