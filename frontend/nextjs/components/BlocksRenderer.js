import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  API_BASE,
  SITE_STRINGS,
  phoneToTel,
  pickLang,
  resolveMediaUrl,
  withLangHref,
} from "@/lib/site-api";
import { FormContainer } from "./LeadFormClient";
import PriceBentoClient from "./PriceBentoClient";
import DiscountGameClient from "./DiscountGameClient";
import ReviewFormClient from "./ReviewFormClient";

const CONTAINER = "mx-auto max-w-[1200px] px-6 md:px-10";
const isHtml = (s) => typeof s === "string" && /<[a-z][\s\S]*>/i.test(s);

function SectionHead({ eyebrow, title }) {
  if (!title && !eyebrow) return null;
  return (
    <div>
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h2 className="mt-4 font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl text-balance">
          {title}
        </h2>
      ) : null}
    </div>
  );
}

function HeroBlock({ b, lang }) {
  const title = pickLang(b.title, lang);
  const lines = title.split("\n");
  const imgUrl = resolveMediaUrl(b.image);
  const ctaLink = b.ctaLink || "#zayavka";
  const ctaLabel = pickLang(b.ctaLabel, lang);
  const trustItems = [SITE_STRINGS.freeVisit, SITE_STRINGS.noWeekends, SITE_STRINGS.warranty];

  return (
    <section data-testid="hero-section" className="em-hero relative overflow-x-clip pb-16 md:pb-24">
      <div className="noise-overlay" aria-hidden="true" />
      <div
        className="em-hero-inner mx-auto grid max-w-[1160px] items-center gap-10 px-6 pt-[112px] md:px-10 md:pt-[138px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14"
      >
        <div className="em-hero-content">
          {b.eyebrow ? (
            <p className="em-hero-eyebrow text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
              {pickLang(b.eyebrow, lang)}
            </p>
          ) : null}

          <h1 className="em-hero-title mt-5 font-serif text-[44px] font-medium leading-[1.02] tracking-[-0.02em] text-[#191B20] sm:text-[58px] lg:text-[66px]">
            {lines.map((line, i) => (
              <span key={i} className="block pb-0.5">
                {line}
              </span>
            ))}
          </h1>

          {b.subtitle ? (
            <p className="em-hero-subtitle mt-5 max-w-[500px] text-[15px] leading-[1.65] text-[#5C5D60]">
              {pickLang(b.subtitle, lang)}
            </p>
          ) : null}

          <div className="em-hero-actions mt-8">
            <div className="flex flex-wrap items-center gap-3">
              {ctaLabel ? (
                ctaLink.startsWith("#") ? (
                  <a
                    href={ctaLink}
                    data-testid="hero-cta-button"
                    className="em-call group inline-flex items-center gap-2.5 rounded-full bg-[#0A44CA] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#0836A3]"
                  >
                    {ctaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                ) : (
                  <Link
                    href={withLangHref(ctaLink, lang)}
                    data-testid="hero-cta-link"
                    className="em-call group inline-flex items-center gap-2.5 rounded-full bg-[#0A44CA] px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#0836A3]"
                  >
                    {ctaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )
              ) : null}
            </div>

            <ul className="em-hero-trust mt-6 grid max-w-[520px] grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
              {trustItems.map((s, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-[13px] font-medium text-[#5C5D60]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0A44CA]" />
                  <span>{s[lang]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {imgUrl ? (
          <div className="em-hero-media relative pb-6">
            <div className="relative overflow-hidden rounded-[22px] shadow-[0_28px_70px_rgba(10,68,202,0.14)]">
              <img
                src={imgUrl}
                alt={title.replace(/\n/g, " ")}
                className="aspect-[16/11] w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0A44CA]/15 via-transparent to-transparent" />
            </div>

            <div className="em-hero-badge absolute bottom-0 left-5 flex items-center gap-3 rounded-2xl border border-black/5 bg-white/95 px-4 py-3 shadow-[0_14px_36px_rgba(15,23,42,0.12)] backdrop-blur-xl md:left-7">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0A44CA] text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-[13px] font-semibold leading-snug text-[#191B20]">
                {SITE_STRINGS.warranty[lang]}
                <span className="block text-[12px] font-normal text-[#5C5D60]">
                  {SITE_STRINGS.noWeekends[lang]}
                </span>
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function MarqueeBlock({ b, lang }) {
  const items = (b.items || []).filter(Boolean);
  if (!items.length) return null;

  const row = (hidden) => (
    <div
      className="flex shrink-0 items-center gap-16 pr-16 md:gap-24 md:pr-24"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-16 md:gap-24">
          <span className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.28em] text-[#191B20]/70">
            {typeof item === "string" ? item : pickLang(item, lang)}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#0A44CA]/60" />
        </span>
      ))}
    </div>
  );

  return (
    <section className="marquee-paused overflow-hidden border-y border-black/10 py-7">
      <div className="animate-marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}

function ServicesBlock({ b, lang }) {
  const spans = ["md:col-span-8 md:row-span-2", "md:col-span-4", "md:col-span-4", "md:col-span-12"];
  const items = b.items || [];
  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-12 grid grid-cols-1 gap-5 md:auto-rows-[280px] md:grid-cols-12">
          {items.map((item, i) => (
            <Link
              key={i}
              href={withLangHref(item.link || "/", lang)}
              className={`group relative min-h-[280px] overflow-hidden rounded-2xl ${
                spans[i] || "md:col-span-4"
              }`}
            >
              {item.image ? (
                <img
                  src={resolveMediaUrl(item.image)}
                  alt={pickLang(item.title, lang)}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-7 md:p-9">
                <h3 className="font-serif text-2xl font-medium text-white md:text-3xl">
                  {pickLang(item.title, lang)}
                </h3>
                {item.text ? (
                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/80">
                    {pickLang(item.text, lang)}
                  </p>
                ) : null}
                <span className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-white">
                  {SITE_STRINGS.more[lang]}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsBlock({ b, lang }) {
  return (
    <section className="border-y border-black/10 bg-white py-14 md:py-20">
      <div className={`${CONTAINER} grid grid-cols-2 gap-10 md:grid-cols-4`}>
        {(b.items || []).map((s, i) => (
          <div key={i}>
            <p className="font-serif text-5xl font-medium tracking-tight text-[#0A44CA] md:text-6xl">
              {s.value}
            </p>
            <p className="mt-2 max-w-[180px] text-[14px] text-[#5C5D60]">
              {pickLang(s.label, lang)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StepsBlock({ b, lang }) {
  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-12 grid gap-8 md:grid-cols-4">
          {(b.items || []).map((step, i) => (
            <div key={i} className="border-t-2 border-black/10 pt-6">
              <p className="font-serif text-4xl text-[#0A44CA]/40">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-[17px] font-semibold">{pickLang(step.title, lang)}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5C5D60]">
                {pickLang(step.text, lang)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TextBlock({ b, lang, asH1 = false }) {
  const body = pickLang(b.body || b.text, lang);
  const title = pickLang(b.title, lang);
  return (
    <section data-testid="text-block" className="py-12 md:py-16">
      <div className="em-text-block-inner mx-auto max-w-[780px] px-6 md:px-10">
        {asH1 ? (
          <h1 className="pt-[48px] font-serif text-[32px] font-medium leading-[1.18] tracking-tight text-[#191B20] sm:text-[38px]">
            {title}
          </h1>
        ) : (
          <SectionHead title={title} />
        )}
        <div className="mt-5">
          {isHtml(body) ? (
            <div
              className="rich-text text-[14.5px] leading-[1.68] text-[#191B20]/80"
              dangerouslySetInnerHTML={{ __html: body }}
            />
          ) : (
            <div className="space-y-4">
              {body
                .split("\n")
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i} className="text-[14.5px] leading-[1.68] text-[#191B20]/80">
                    {p}
                  </p>
                ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ImageTextBlock({ b, lang, asH1 = false }) {
  const imageLeft = b.imageSide === "left";
  const title = pickLang(b.title, lang);
  const text = pickLang(b.text, lang);
  return (
    <section className={`py-16 md:py-24 ${asH1 ? "pt-[120px]" : ""}`}>
      <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        {b.image ? (
          <div className={imageLeft ? "lg:order-1" : "lg:order-2"}>
            <div className="relative overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.10)]">
              <img
                src={resolveMediaUrl(b.image)}
                alt={title}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        ) : null}
        <div className={imageLeft ? "lg:order-2" : "lg:order-1"}>
          {asH1 ? (
            <h1 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">{title}</h1>
          ) : (
            <SectionHead title={title} />
          )}
          <div className="mt-6">
            {isHtml(text) ? (
              <div
                className="rich-text text-[15.5px] text-[#191B20]/80"
                dangerouslySetInnerHTML={{ __html: text }}
              />
            ) : (
              <div className="space-y-4">
                {text
                  .split("\n")
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i} className="text-[15.5px] leading-relaxed text-[#191B20]/80">
                      {p}
                    </p>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ListBlock({ b, lang }) {
  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-10 overflow-hidden rounded-2xl border border-black/10 bg-white">
          {(b.items || []).map((row, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-black/5 px-6 py-5 transition-colors last:border-0 hover:bg-[#F9F8F6] md:px-8"
            >
              <span className="text-[15px] font-medium">{pickLang(row.label, lang)}</span>
              <span className="h-px flex-1 border-b border-dashed border-black/15" />
              <span className="whitespace-nowrap text-[15px] font-semibold text-[#0A44CA]">
                {pickLang(row.value, lang)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LinksBlock({ b, lang }) {
  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(b.items || []).map((item, i) => (
            <Link
              key={i}
              href={withLangHref(item.link || "/", lang)}
              className="group flex items-center justify-between rounded-2xl border border-black/10 bg-white p-6 transition-all hover:border-[#0A44CA]/40 hover:shadow-[0_8px_24px_rgba(10,68,202,0.08)]"
            >
              <span className="text-[16px] font-semibold">{pickLang(item.label, lang)}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 transition-colors group-hover:border-[#0A44CA] group-hover:bg-[#0A44CA] group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqBlock({ b, lang }) {
  return (
    <section className="py-16 md:py-24">
      <div className={`${CONTAINER} max-w-[880px]`}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-10 divide-y divide-black/10 rounded-2xl border border-black/10 bg-white px-6">
          {(b.items || []).map((item, i) => {
            const ans = pickLang(item.a, lang);
            return (
              <details key={i} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[16px] font-semibold">
                  <span>{pickLang(item.q, lang)}</span>
                  <span className="text-xl leading-none text-[#0A44CA] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="mt-3 text-[15px] leading-relaxed text-[#5C5D60]">
                  {isHtml(ans) ? (
                    <div className="rich-text" dangerouslySetInnerHTML={{ __html: ans }} />
                  ) : (
                    ans
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ReviewsBlock({ b, lang }) {
  const items = (b.items || []).filter((r) => r.name || pickLang(r.text, lang));
  if (!items.length) return null;
  return (
    <section className="border-y border-black/10 bg-white py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((r, i) => {
            const rating = Number(r.rating) ? Math.min(Math.max(Number(r.rating), 1), 5) : 0;
            return (
              <div
                key={i}
                className="flex h-full flex-col rounded-2xl border border-black/10 bg-[#F9F8F6] p-7"
              >
                {rating ? (
                  <div className="flex gap-1 text-[#0A44CA]">
                    {Array.from({ length: rating }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                ) : null}
                <p className="mt-4 flex-1 font-serif text-[19px] leading-relaxed text-[#191B20]/85">
                  «{pickLang(r.text, lang)}»
                </p>
                <p className="mt-5 text-[14px] font-semibold">{r.name}</p>
                {r.meta ? <p className="text-[12.5px] text-[#5C5D60]">{r.meta}</p> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ContactsBlock({ b, settings, lang }) {
  const phones = Array.isArray(settings?.phones) ? settings.phones : [];
  const rows = [
    { icon: MapPin, label: SITE_STRINGS.address[lang], value: pickLang(settings?.address, lang) },
    { icon: Clock, label: SITE_STRINGS.workingHours[lang], value: pickLang(settings?.hours, lang) },
    { icon: Mail, label: SITE_STRINGS.email[lang], value: settings?.email },
    { icon: MessageCircle, label: SITE_STRINGS.messengers[lang], value: settings?.viber },
  ].filter((r) => r.value);

  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHead title={pickLang(b.title, lang)} />
        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            {phones.map((phone) => (
              <a
                key={phone}
                href={phoneToTel(phone)}
                className="group flex items-center gap-4"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0A44CA]/10 text-[#0A44CA] transition-colors group-hover:bg-[#0A44CA] group-hover:text-white">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="font-serif text-3xl font-medium tracking-tight md:text-4xl">
                  {phone}
                </span>
              </a>
            ))}
          </div>

          <div className="space-y-6">
            {rows.map((row, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#0A44CA]/10 text-[#0A44CA]">
                  <row.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C5D60]">
                    {row.label}
                  </p>
                  <p className="mt-1 text-[16px] font-medium">{row.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const H1_BLOCKS = ["text", "imageText"];

export default function BlocksRenderer({ blocks = [], settings = {}, lang = "ua" }) {
  const list = Array.isArray(blocks) ? blocks : [];
  if (!list.length) return null;

  const hasHero = list.some((b) => b?.type === "hero");
  const firstH1Idx = hasHero ? -1 : list.findIndex((b) => H1_BLOCKS.includes(b?.type));
  const primaryPhone = Array.isArray(settings?.phones) ? settings.phones[0] || "" : "";

  return (
    <div>
      {list.map((b, i) => {
        if (!b || typeof b !== "object") return null;
        const key = b.id || `${b.type}-${i}`;
        const asH1 = i === firstH1Idx;

        switch (b.type) {
          case "hero":
            return <HeroBlock key={key} b={b} lang={lang} />;
          case "marquee":
            return <MarqueeBlock key={key} b={b} lang={lang} />;
          case "services":
            return <ServicesBlock key={key} b={b} lang={lang} />;
          case "priceBento":
            return <PriceBentoClient key={key} block={b} lang={lang} />;
          case "stats":
            return <StatsBlock key={key} b={b} lang={lang} />;
          case "steps":
            return <StepsBlock key={key} b={b} lang={lang} />;
          case "text":
            return <TextBlock key={key} b={b} lang={lang} asH1={asH1} />;
          case "imageText":
            return <ImageTextBlock key={key} b={b} lang={lang} asH1={asH1} />;
          case "list":
            return <ListBlock key={key} b={b} lang={lang} />;
          case "links":
            return <LinksBlock key={key} b={b} lang={lang} />;
          case "faq":
            return <FaqBlock key={key} b={b} lang={lang} />;
          case "reviews":
            return <ReviewsBlock key={key} b={b} lang={lang} />;
          case "contacts":
            return <ContactsBlock key={key} b={b} settings={settings} lang={lang} />;
          case "discount":
            return <DiscountGameClient key={key} lang={lang} />;
          case "reviewForm":
            return <ReviewFormClient key={key} block={b} lang={lang} />;
          case "form":
            return (
              <FormContainer
                key={key}
                title={pickLang(b.title, lang)}
                text={pickLang(b.text, lang)}
                lang={lang}
                primaryPhone={primaryPhone}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
