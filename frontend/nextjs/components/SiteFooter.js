import Link from "next/link";
import { pickLang } from "@/lib/site-api";

export default function SiteFooter({ settings = {}, navPages = [], lang = "ua" }) {
  const brand = pickLang(settings?.brand, lang) || "Elite Master";
  const address = pickLang(settings?.address, lang);
  const hours = pickLang(settings?.hours, lang);
  const phones = Array.isArray(settings?.phones) ? settings.phones : [];
  const email = settings?.email || "";

  const visibleNav = (Array.isArray(navPages) ? navPages : [])
    .filter((p) => p && p.inNav)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <footer className="border-t border-black/10 bg-white text-[#1C1D20] mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="text-lg font-bold">{brand}</div>
          {address ? <p className="mt-2 text-sm text-[#5C5D60]">{address}</p> : null}
          {hours ? <p className="mt-1 text-sm text-[#5C5D60]">{hours}</p> : null}
          {email ? (
            <p className="mt-2 text-sm">
              <a href={`mailto:${email}`} className="underline hover:opacity-80">
                {email}
              </a>
            </p>
          ) : null}
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#5C5D60]">
            {lang === "ru" ? "Навигация" : "Навігація"}
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {visibleNav.map((item) => {
              const href = item.slug === "home" ? "/" : `/${item.slug}`;
              return (
                <li key={item.slug}>
                  <Link
                    href={lang === "ru" ? `${href}?lang=ru` : href}
                    className="hover:underline"
                  >
                    {pickLang(item.navLabel || item.title, lang) || item.slug}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={lang === "ru" ? "/blog?lang=ru" : "/blog"} className="hover:underline">
                {lang === "ru" ? "Блог" : "Блог"}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#5C5D60]">
            {lang === "ru" ? "Телефоны" : "Телефони"}
          </div>
          <div className="mt-3 flex flex-col gap-2 text-sm font-medium">
            {phones.map((ph) => (
              <a
                key={ph}
                href={`tel:${ph.replace(/[^+\d]/g, "")}`}
                className="hover:underline"
              >
                {ph}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-black/5 py-4 text-center text-xs text-[#5C5D60]">
        © {new Date().getFullYear()} {brand}
      </div>
    </footer>
  );
}
