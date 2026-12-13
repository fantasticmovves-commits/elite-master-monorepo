import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getNavPages, getSiteSettings } from "@/lib/site-api";

export default async function NotFound() {
  const [settings, navPages] = await Promise.all([getSiteSettings(), getNavPages()]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1C1D20]">
      <SiteHeader settings={settings} navPages={navPages} lang="ua" />
      <main className="flex-1 mx-auto max-w-3xl px-6 py-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5C5D60]">404</p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
          Сторінку не знайдено
        </h1>
        <p className="mt-3 text-base text-[#5C5D60]">
          Можливо, сторінку перенесено або вона ще не опублікована. Поверніться на головну або оберіть послугу в меню.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#1C1D20] px-6 py-3 text-sm font-medium text-white hover:opacity-90 transition"
          >
            На головну
          </Link>
          <Link
            href="/blog"
            className="rounded-full border border-[#1C1D20]/20 bg-white px-6 py-3 text-sm font-medium text-[#1C1D20] hover:bg-black/5 transition"
          >
            Читати блог
          </Link>
        </div>
      </main>
      <SiteFooter settings={settings} navPages={navPages} lang="ua" />
    </div>
  );
}
