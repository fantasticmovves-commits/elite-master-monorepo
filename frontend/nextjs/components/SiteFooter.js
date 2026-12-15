import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "./Logo";
import FooterCategoriesInteractive from "./FooterCategoriesInteractive";
import { MENU, SITE_STRINGS, phoneToTel, pickLang, withLangHref } from "@/lib/site-api";

export default function SiteFooter({ settings = {}, pages = [], lang = "ua" }) {
  const districtItem = MENU.find((m) => m.link === "/remont");
  const serviceLinks = districtItem?.children || [];
  const phones = Array.isArray(settings?.phones) ? settings.phones : [];

  return (
    <footer className="border-t border-black/10 bg-white" data-testid="site-footer">
      <div className="mx-auto max-w-[1200px] px-6 py-14 md:px-10 md:py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[14.5px] leading-relaxed text-[#5C5D60]">
              {pickLang(settings?.tagline, lang) || "Сервіс побутової техніки у Києві"}
            </p>
            {settings?.hours ? (
              <p className="mt-6 text-[13px] text-[#5C5D60]">{pickLang(settings.hours, lang)}</p>
            ) : null}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
              {SITE_STRINGS.ourServices[lang]}
            </p>
            <ul className="mt-5 space-y-3">
              {serviceLinks.map((l) => (
                <li key={l.link}>
                  <Link
                    href={withLangHref(l.link, lang)}
                    className="text-[14.5px] font-medium text-[#191B20]/80 transition-colors hover:text-[#0A44CA]"
                  >
                    {pickLang(l.label, lang)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={withLangHref("/blog", lang)}
                  className="text-[14.5px] font-medium text-[#191B20]/80 transition-colors hover:text-[#0A44CA]"
                >
                  {SITE_STRINGS.blog[lang]}
                </Link>
              </li>
              <li>
                <Link
                  href={withLangHref("/contacts", lang)}
                  className="text-[14.5px] font-medium text-[#191B20]/80 transition-colors hover:text-[#0A44CA]"
                >
                  {SITE_STRINGS.contacts[lang]}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
              {SITE_STRINGS.contacts[lang]}
            </p>
            <ul className="mt-5 space-y-3 text-[14.5px]">
              {phones.map((phone) => (
                <li key={phone} className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#0A44CA]" />
                  <a href={phoneToTel(phone)} className="font-semibold hover:underline">
                    {phone}
                  </a>
                </li>
              ))}
              {settings?.email ? (
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#0A44CA]" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-[#191B20]/80 hover:text-[#0A44CA]"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {settings?.address ? (
                <li className="flex items-start gap-3 text-[#191B20]/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0A44CA]" />
                  <span>{pickLang(settings.address, lang)}</span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Інтерактивний SEO-блок категорій матеріалів з вилітаючим списком */}
        <FooterCategoriesInteractive
          settings={settings}
          initialPages={pages}
          lang={lang}
        />

        <div className="mt-10 flex flex-col gap-2 border-t border-black/10 pt-6 text-[13px] text-[#5C5D60] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Elite Master — сервіс побутової техніки, Київ</p>
          <p>Ремонт пральних машин, холодильників, кондиціонерів, посудомийок</p>
        </div>
      </div>
    </footer>
  );
}
