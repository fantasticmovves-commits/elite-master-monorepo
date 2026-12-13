import Link from "next/link";
import { pickLang } from "@/lib/site-api";

export default function SiteHeader({ settings = {}, navPages = [], lang = "ua" }) {
  const brand = pickLang(settings?.brand, lang) || "Elite Master";
  const tagline = pickLang(settings?.tagline, lang) || "Сервіс побутової техніки у Києві";
  const phones = Array.isArray(settings?.phones) ? settings.phones : [];
  const primaryPhone = phones[0] || "";
  const telHref = primaryPhone ? `tel:${primaryPhone.replace(/[^+\d]/g, "")}` : "";

  const visibleNav = (Array.isArray(navPages) ? navPages : [])
    .filter((p) => p && p.inNav && p.slug !== "home")
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const otherLang = lang === "ru" ? "ua" : "ru";

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F9F8F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
        <Link href={lang === "ru" ? "/?lang=ru" : "/"} className="min-w-0">
          <div className="text-lg font-bold tracking-tight text-[#1C1D20] truncate">{brand}</div>
          <div className="hidden sm:block text-xs text-[#5C5D60] truncate">{tagline}</div>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#1C1D20]/85">
          {visibleNav.slice(0, 6).map((item) => {
            const href = item.slug === "home" ? "/" : `/${item.slug}`;
            const label = pickLang(item.navLabel || item.title, lang) || item.slug;
            return (
              <Link
                key={item.slug}
                href={lang === "ru" ? `${href}?lang=ru` : href}
                className="hover:text-[#1C1D20] transition whitespace-nowrap"
              >
                {label}
              </Link>
            );
          })}
          <Link
            href={lang === "ru" ? "/blog?lang=ru" : "/blog"}
            className="hover:text-[#1C1D20] transition whitespace-nowrap"
          >
            {lang === "ru" ? "Блог" : "Блог"}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href={`?lang=${otherLang}`}
            className="rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-semibold uppercase text-[#1C1D20] hover:bg-black/5 transition"
          >
            {otherLang.toUpperCase()}
          </Link>
          {telHref ? (
            <a
              href={telHref}
              className="rounded-full bg-[#1C1D20] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:opacity-90 transition whitespace-nowrap"
            >
              {primaryPhone}
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
