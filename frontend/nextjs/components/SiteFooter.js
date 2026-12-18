import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Logo from "./Logo";
import FooterCategoriesInteractive from "./FooterCategoriesInteractive";
import {
  MENU,
  SITE_STRINGS,
  phoneToTel,
  pickLang,
  withLangHref,
} from "@/lib/site-api";

const FOOTER_EXTRA_LINKS = [
  {
    href: "/privacy-policy",
    label: { ua: "Політика конфіденційності", ru: "Политика конфиденциальности" },
  },
  {
    href: "/oplata-i-dostavka",
    label: { ua: "Умови оплати та доставки", ru: "Условия оплаты и доставки" },
  },
  {
    href: "/portfolio",
    label: { ua: "Бування в дії (портфоліо)", ru: "Работы в действии (портфолио)" },
  },
  {
    href: "/about",
    label: { ua: "Про нас", ru: "О нас" },
  },
  {
    href: "/faq",
    label: { ua: "FAQ", ru: "FAQ" },
  },
];

export default function SiteFooter({ settings = {}, pages = [], pageSlug = "", lang = "ua" }) {
  const districtItem = MENU.find((m) => m.link === "/garantiya" || m.link === "/remont");
  const serviceLinks = districtItem?.children || [];
  const phones = Array.isArray(settings?.phones) ? settings.phones : [];

  const allNavItems = [
    ...serviceLinks.map((l) => ({
      href: withLangHref(l.link, lang),
      label: pickLang(l.label, lang),
    })),
    {
      href: withLangHref("/blog", lang),
      label: SITE_STRINGS.blog[lang],
    },
    {
      href: withLangHref("/contacts", lang),
      label: SITE_STRINGS.contacts[lang],
    },
    ...FOOTER_EXTRA_LINKS.map((l) => ({
      href: withLangHref(l.href, lang),
      label: pickLang(l.label, lang),
    })),
  ];

  const viberHref = settings?.viber
    ? settings.viber.startsWith("http") || settings.viber.startsWith("viber:")
      ? settings.viber
      : `viber://chat?number=${encodeURIComponent(settings.viber.replace(/[^+\d]/g, ""))}`
    : "";

  const telegramHref = settings?.telegram
    ? settings.telegram.startsWith("http")
      ? settings.telegram
      : `https://t.me/${settings.telegram.replace(/^@/, "")}`
    : "";

  return (
    <footer
      className="relative overflow-hidden border-t border-black/[0.08] bg-gradient-to-b from-[#F8FAFF] via-white to-[#F4F7FC]"
      data-testid="site-footer"
    >
      <div
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#0A44CA]/[0.05] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-sky-400/[0.06] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1200px] px-6 py-14 md:px-10 md:py-16">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_1.05fr_1.15fr]">
          <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.07] bg-white/90 p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] backdrop-blur-md sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Logo />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {lang === "ru" ? "Киев · Выезд мастера" : "Київ · Виїзд майстра"}
                </span>
              </div>

              <p className="mt-5 text-[15px] leading-relaxed text-[#4B4E54]">
                {pickLang(settings?.tagline, lang) || "Сервіс побутової техніки у Києві"}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {settings?.hours ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#F8FAFC] px-3.5 py-1.5 text-[12.5px] font-medium text-[#191B20]/85">
                    <Clock className="h-3.5 w-3.5 text-[#0A44CA]" aria-hidden="true" />
                    {pickLang(settings.hours, lang)}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-[#F8FAFC] px-3.5 py-1.5 text-[12.5px] font-medium text-[#191B20]/85">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0A44CA]" aria-hidden="true" />
                  {SITE_STRINGS.warranty[lang]}
                </span>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
              <a
                href="#zayavka"
                className="group inline-flex items-center gap-2 rounded-full bg-[#0A44CA] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_10px_24px_rgba(10,68,202,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0838A8]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === "ru" ? "Вызвать мастера" : "Викликати майстра"}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <span className="text-[11.5px] font-medium text-[#5C5D60]">
                {SITE_STRINGS.freeVisit[lang]}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] border border-black/[0.07] bg-white/90 p-6 shadow-[0_14px_40px_rgba(15,23,42,0.04)] backdrop-blur-md sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0A44CA]">
                  {SITE_STRINGS.ourServices[lang]}
                </p>
                <span className="rounded-full bg-[#0A44CA]/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A44CA]">
                  {allNavItems.length}
                </span>
              </div>

              <ul className="mt-5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                {allNavItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group flex items-center justify-between rounded-xl px-3 py-2 text-[14px] font-medium text-[#191B20]/85 transition-all duration-200 hover:bg-[#0A44CA]/[0.06] hover:text-[#0A44CA]"
                    >
                      <span className="truncate">{item.label}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#0A44CA]/0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0A44CA]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] border border-[#0A44CA]/15 bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF] p-6 shadow-[0_14px_40px_rgba(10,68,202,0.06)] sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0A44CA]">
                  {SITE_STRINGS.contacts[lang]}
                </p>
                <span className="text-[11px] font-semibold text-[#5C5D60]">
                  {lang === "ru" ? "На связи" : "На зв’язку"}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5">
                {phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={phoneToTel(phone)}
                      className="group flex items-center justify-between rounded-2xl border border-black/[0.06] bg-white px-4 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0A44CA]/40 hover:shadow-[0_8px_20px_rgba(10,68,202,0.1)]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A44CA]/10 text-[#0A44CA] transition-colors group-hover:bg-[#0A44CA] group-hover:text-white">
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="text-[15px] font-bold tracking-tight text-[#191B20] group-hover:text-[#0A44CA]">
                          {phone}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#5C5D60]/50 transition-all group-hover:text-[#0A44CA]"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2.5 pt-2 text-[13.5px]">
                {settings?.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-[#191B20]/85 transition-colors hover:bg-white/80 hover:text-[#0A44CA]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A44CA]/[0.08] text-[#0A44CA]">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="truncate font-medium">{settings.email}</span>
                  </a>
                ) : null}

                {settings?.address ? (
                  <div className="flex items-start gap-3 rounded-xl px-2 py-1.5 text-[#191B20]/85">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0A44CA]/[0.08] text-[#0A44CA]">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-snug">{pickLang(settings.address, lang)}</span>
                  </div>
                ) : null}
              </div>
            </div>

            {viberHref || telegramHref ? (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-black/[0.06] pt-4">
                {telegramHref ? (
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/[0.08] px-3.5 py-2 text-[12.5px] font-semibold text-sky-700 transition-all hover:-translate-y-0.5 hover:bg-sky-600 hover:text-white"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Telegram
                  </a>
                ) : null}
                {viberHref ? (
                  <a
                    href={viberHref}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/[0.08] px-3.5 py-2 text-[12.5px] font-semibold text-violet-700 transition-all hover:-translate-y-0.5 hover:bg-violet-600 hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Viber
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <FooterCategoriesInteractive
          settings={settings}
          initialPages={pages}
          pageSlug={pageSlug}
          lang={lang}
        />

        <div className="mt-10 flex flex-col gap-3 border-t border-black/[0.08] pt-6 text-[13px] text-[#5C5D60] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-[#191B20]/75">
            © {new Date().getFullYear()} Elite Master — сервіс побутової техніки, Київ
          </p>
          <p className="text-[12.5px]">
            Ремонт пральних машин, холодильників, кондиціонерів, посудомийок
          </p>
        </div>
      </div>
    </footer>
  );
}
