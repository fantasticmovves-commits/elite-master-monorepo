"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import Logo from "./Logo";
import { MENU, SITE_STRINGS, phoneToTel, pickLang, withLangHref } from "@/lib/site-api";

function SubMenuSvgIcon({ link = "" }) {
  const lower = link.toLowerCase();
  let svg = null;
  if (lower.includes("condicioner")) {
    svg = (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="#0A44CA" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="6" width="26" height="9" rx="2.5" fill="#0A44CA" fillOpacity="0.1" />
        <path d="M7 11h18" />
        <g className="em-anim-wave">
          <path d="M9 19c1.5 1.5 1.5 3.5 0 5" />
          <path d="M16 19c1.5 1.5 1.5 3.5 0 5" />
          <path d="M23 19c1.5 1.5 1.5 3.5 0 5" />
        </g>
      </svg>
    );
  } else if (lower.includes("refrigerator")) {
    svg = (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="#0A44CA" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="8" y="3" width="16" height="26" rx="2.5" fill="#0A44CA" fillOpacity="0.1" />
        <path d="M8 13h16M20 7v3M20 16v4" />
        <g className="em-anim-cold">
          <path d="M13 8h2M14 7v2" />
        </g>
      </svg>
    );
  } else if (lower.includes("dishwashing")) {
    svg = (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="#0A44CA" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="3" width="24" height="26" rx="3" fill="#0A44CA" fillOpacity="0.1" />
        <path d="M4 9h24" />
        <circle cx="9" cy="6" r="1" fill="#0A44CA" />
        <circle cx="13" cy="6" r="1" fill="#0A44CA" />
        <circle cx="16" cy="19" r="6" />
        <g className="em-anim-spin">
          <path d="M13.5 19h5M16 16.5v5" />
        </g>
      </svg>
    );
  } else if (lower.includes("levij") || lower.includes("pravij")) {
    svg = (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="#0A44CA" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <g className="em-anim-pin">
          <path d="M16 26C16 26 8 18.5 8 12.5a8 8 0 0 1 16 0C24 18.5 16 26 16 26z" fill="#0A44CA" fillOpacity="0.12" />
          <circle cx="16" cy="12.5" r="2.8" fill="#0A44CA" />
        </g>
      </svg>
    );
  } else {
    svg = (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="#0A44CA" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="3" width="22" height="26" rx="3" fill="#0A44CA" fillOpacity="0.1" />
        <path d="M5 9h22" />
        <circle cx="9" cy="6" r="1" fill="#0A44CA" />
        <circle cx="13" cy="6" r="1" fill="#0A44CA" />
        <circle cx="16" cy="19" r="6.5" />
        <g className="em-anim-swirl">
          <path d="M12.2 19c1.6-2 6-2 7.6 0" />
          <path d="M13 21.2c1.4 1.4 4.6 1.4 6 0" />
        </g>
      </svg>
    );
  }

  return (
    <span className="em-mi flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0A44CA]/10 transition-transform duration-300 group-hover:scale-110">
      {svg}
    </span>
  );
}

export default function SiteHeader({ settings = {}, lang = "ua" }) {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const phones = Array.isArray(settings?.phones) ? settings.phones : [];
  const primaryPhone = phones[0] || "";
  const telHref = phoneToTel(primaryPhone);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        data-testid="site-header"
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled
            ? "border-black/10 bg-[#F9F8F6]/90 backdrop-blur-xl"
            : "border-transparent bg-[#F9F8F6]/65 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-6 md:px-10">
          <Link href={withLangHref("/", lang)} aria-label="Elite Master — на головну">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-6" data-testid="header-nav">
            {MENU.map((item, idx) => {
              const children = item.children || [];
              const hasChildren = children.length > 0;
              const isActive =
                item.link === "/"
                  ? pathname === "/"
                  : pathname === item.link || pathname.startsWith(`${item.link}/`);
              const testSlug = item.link.replace(/\//g, "-").replace(/^-/, "") || "home";

              if (!hasChildren) {
                return (
                  <Link
                    key={item.link || idx}
                    href={withLangHref(item.link || "/", lang)}
                    data-testid={`nav-link-${testSlug}`}
                    className={`whitespace-nowrap text-[14px] font-medium transition-colors hover:text-[#0A44CA] ${
                      isActive ? "text-[#0A44CA] font-semibold" : "text-[#191B20]/80"
                    }`}
                  >
                    {pickLang(item.label, lang)}
                  </Link>
                );
              }

              const isOpen = openDropdown === idx;
              return (
                <div
                  key={item.link || idx}
                  className="relative"
                  data-testid={`nav-group-${testSlug}`}
                  onMouseEnter={() => setOpenDropdown(idx)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link
                    href={withLangHref(item.link || "/remont", lang)}
                    data-testid={`nav-link-${testSlug}`}
                    className={`flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium transition-colors hover:text-[#0A44CA] ${
                      isActive ? "text-[#0A44CA] font-semibold" : "text-[#191B20]/80"
                    }`}
                  >
                    {pickLang(item.label, lang)}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </Link>

                  {isOpen ? (
                    <div
                      className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3"
                      data-testid={`nav-dropdown-${testSlug}`}
                    >
                      <div className="w-[340px] overflow-hidden rounded-2xl border border-black/10 bg-white p-2 shadow-[0_24px_64px_rgba(0,0,0,0.12)]">
                        {children.map((c, ci) => {
                          const subSlug = c.link.replace(/\//g, "-").replace(/^-/, "");
                          return (
                            <Link
                              key={c.link || ci}
                              href={withLangHref(c.link || "/", lang)}
                              data-testid={`nav-sublink-${subSlug}`}
                              className="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-[#191B20]/85 transition-colors hover:bg-[#EEF3FF] hover:text-[#0A44CA]"
                            >
                              <SubMenuSvgIcon link={c.link || ""} />
                              <strong className="flex-1 font-semibold leading-snug text-[#191B20] group-hover:text-[#0A44CA]">
                                {pickLang(c.label, lang)}
                              </strong>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <div className="flex items-center rounded-full border border-black/10 bg-white p-1" data-testid="lang-switch">
              {[
                { id: "ua", label: SITE_STRINGS.langLabel.ua },
                { id: "ru", label: SITE_STRINGS.langLabel.ru },
              ].map((l) => (
                <Link
                  key={l.id}
                  href={`?lang=${l.id}`}
                  data-testid={`lang-option-${l.id}`}
                  className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                    lang === l.id
                      ? "bg-[#0A44CA] text-white"
                      : "text-[#5C5D60] hover:text-[#191B20]"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </div>

            {telHref ? (
              <a
                href={telHref}
                data-testid="header-phone-button"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0A44CA] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0836A3]"
              >
                <Phone className="h-4 w-4" />
                {primaryPhone}
              </a>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Меню"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#F9F8F6] lg:hidden">
          <div className="flex h-[76px] items-center justify-between px-6">
            <Logo />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Закрити"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-4 flex flex-col px-6 pb-44">
            {MENU.map((item, idx) => {
              const children = item.children || [];
              const hasChildren = children.length > 0;
              if (!hasChildren) {
                return (
                  <Link
                    key={item.link || idx}
                    href={withLangHref(item.link || "/", lang)}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-black/10 py-4 font-serif text-[28px] tracking-tight"
                  >
                    {pickLang(item.label, lang)}
                    <ArrowUpRight className="h-5 w-5 text-[#0A44CA]" />
                  </Link>
                );
              }

              const expanded = mobileExpanded === idx;
              return (
                <div key={item.link || idx} className="border-b border-black/10">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(expanded ? null : idx)}
                    className="flex w-full items-center justify-between py-4 font-serif text-[28px] tracking-tight"
                  >
                    {pickLang(item.label, lang)}
                    <ChevronDown
                      className={`h-5 w-5 text-[#0A44CA] transition-transform duration-300 ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {expanded ? (
                    <div className="pb-4 pl-2 space-y-2">
                      {children.map((c, ci) => {
                        const subSlug = c.link.replace(/\//g, "-").replace(/^-/, "");
                        return (
                          <Link
                            key={c.link || ci}
                            href={withLangHref(c.link || "/", lang)}
                            onClick={() => setMobileOpen(false)}
                            data-testid={`mobile-nav-sublink-${subSlug}`}
                            className="block py-1.5 text-[16px] text-[#191B20]/80 hover:text-[#0A44CA]"
                          >
                            {pickLang(c.label, lang)}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          <div className="fixed inset-x-6 bottom-6 flex flex-col gap-3">
            {telHref ? (
              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0A44CA] px-6 py-4 text-[16px] font-semibold text-white"
              >
                <Phone className="h-4 w-4" />
                {primaryPhone}
              </a>
            ) : null}
            <div className="flex justify-center">
              <div className="flex items-center rounded-full border border-black/10 bg-white p-1">
                {[
                  { id: "ua", label: SITE_STRINGS.langLabel.ua },
                  { id: "ru", label: SITE_STRINGS.langLabel.ru },
                ].map((l) => (
                  <Link
                    key={l.id}
                    href={`?lang=${l.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${
                      lang === l.id ? "bg-[#0A44CA] text-white" : "text-[#5C5D60]"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
