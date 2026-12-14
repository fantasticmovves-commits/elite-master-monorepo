import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BlogListClient from "@/components/BlogListClient";
import { getBlogPosts, getNavPages, getSiteSettings } from "@/lib/site-api";

export const metadata = {
  title: "Корисні поради — Elite Master",
  description:
    "Корисні поради майстрів з експлуатації, діагностики та ремонту пральних машин, холодильників, кондиціонерів і посудомийних машин у Києві.",
};

export default async function BlogPage() {
  const [settings, navPages, posts] = await Promise.all([
    getSiteSettings(),
    getNavPages(),
    getBlogPosts(),
  ]);

  return (
    <>
      <SiteHeader settings={settings} navPages={navPages} lang="ua" />
      <main className="pt-[120px] pb-20 md:pt-[144px] md:pb-28">
        <div className="mx-auto max-w-[1160px] px-6 md:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
            ELITE MASTER
          </p>
          <h1 className="mt-3 font-serif text-[40px] font-medium leading-[1.08] tracking-tight text-[#191B20] sm:text-[50px]">
            Корисні поради
          </h1>
          <BlogListClient posts={posts} lang="ua" />
        </div>
      </main>
      <SiteFooter settings={settings} navPages={navPages} lang="ua" />
    </>
  );
}
