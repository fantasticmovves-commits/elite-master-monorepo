import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  getBlogPosts,
  getNavPages,
  getSiteSettings,
  pickLang,
  resolveMediaUrl,
  SITE_ORIGIN,
} from "@/lib/site-api";

export const revalidate = 3600;

export async function generateMetadata({ searchParams }) {
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";
  const title = lang === "ru" ? "Блог — полезные советы" : "Блог — корисні поради";
  const description =
    lang === "ru"
      ? "Советы мастеров по уходу за стиральными машинами, холодильниками, кондиционерами и посудомойками."
      : "Поради майстрів щодо догляду за пральними машинами, холодильниками, кондиціонерами та посудомийками.";

  return {
    title,
    description,
    alternates: { canonical: `${SITE_ORIGIN}/blog` },
  };
}

export default async function BlogIndexPage({ searchParams }) {
  const resolvedSearch = await searchParams;
  const lang = resolvedSearch?.lang === "ru" ? "ru" : "ua";

  const [posts, settings, navPages] = await Promise.all([
    getBlogPosts(),
    getSiteSettings(),
    getNavPages(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1C1D20]">
      <SiteHeader settings={settings} navPages={navPages} lang={lang} />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-12 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C5D60]">
            Elite Master · {lang === "ru" ? "Блог" : "Блог"}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">
            {lang === "ru" ? "Полезные статьи и советы" : "Корисні статті та поради"}
          </h1>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {posts.map((post) => {
            const img = resolveMediaUrl(post.image);
            const href = `/blog/${post.slug}${lang === "ru" ? "?lang=ru" : ""}`;
            return (
              <article
                key={post.slug}
                className="rounded-2xl border border-black/10 bg-white overflow-hidden flex flex-col"
              >
                {img ? (
                  <img
                    src={img}
                    alt={pickLang(post.title, lang)}
                    className="w-full h-48 object-cover"
                  />
                ) : null}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h2 className="text-lg font-bold leading-snug">
                      <Link href={href} className="hover:underline">
                        {pickLang(post.title, lang)}
                      </Link>
                    </h2>
                    {post.excerpt ? (
                      <p className="mt-2 text-sm text-[#5C5D60] line-clamp-3">
                        {pickLang(post.excerpt, lang)}
                      </p>
                    ) : null}
                  </div>
                  <Link
                    href={href}
                    className="text-xs font-semibold uppercase tracking-wider text-[#1C1D20] hover:underline"
                  >
                    {lang === "ru" ? "Читать статью →" : "Читати статтю →"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </main>
      <SiteFooter settings={settings} navPages={navPages} lang={lang} />
    </div>
  );
}
