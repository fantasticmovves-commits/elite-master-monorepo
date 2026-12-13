import Link from "next/link";
import { pickLang, resolveMediaUrl } from "@/lib/site-api";
import LeadFormClient from "./LeadFormClient";

export default function BlocksRenderer({ blocks = [], settings = {}, lang = "ua" }) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;

  return (
    <div className="space-y-12 sm:space-y-16 py-8 sm:py-12">
      {blocks.map((block, index) => {
        if (!block || typeof block !== "object") return null;
        const key = block.id || `${block.type || "block"}-${index}`;
        const type = block.type;

        if (type === "hero") {
          const imgUrl = resolveMediaUrl(block.image);
          const ctaLink = block.ctaLink || "#zayavka";
          return (
            <section
              key={key}
              className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                {block.eyebrow ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C5D60]">
                    {pickLang(block.eyebrow, lang)}
                  </p>
                ) : null}
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight whitespace-pre-line leading-[1.1]">
                  {pickLang(block.title, lang)}
                </h1>
                {block.subtitle ? (
                  <p className="text-base sm:text-lg text-[#5C5D60] whitespace-pre-line max-w-2xl">
                    {pickLang(block.subtitle, lang)}
                  </p>
                ) : null}
                {block.ctaLabel ? (
                  <div className="pt-2">
                    <a
                      href={ctaLink}
                      className="inline-flex items-center rounded-full bg-[#1C1D20] px-6 py-3 text-sm font-medium text-white hover:opacity-90 transition"
                    >
                      {pickLang(block.ctaLabel, lang)}
                    </a>
                  </div>
                ) : null}
              </div>
              {imgUrl ? (
                <div className="lg:col-span-5">
                  <img
                    src={imgUrl}
                    alt={pickLang(block.title, lang) || "Elite Master"}
                    className="w-full h-64 sm:h-80 object-cover rounded-3xl border border-black/10"
                  />
                </div>
              ) : null}
            </section>
          );
        }

        if (type === "marquee") {
          const items = Array.isArray(block.items) ? block.items : [];
          if (!items.length) return null;
          const repeated = [...items, ...items];
          return (
            <section key={key} className="overflow-hidden border-y border-black/10 bg-white py-3.5">
              <div className="em-marquee-track gap-8">
                {repeated.map((item, i) => (
                  <span
                    key={`${i}-${typeof item === "string" ? item : pickLang(item, lang)}`}
                    className="text-sm font-semibold tracking-wide text-[#1C1D20]/80 px-3 whitespace-nowrap"
                  >
                    {typeof item === "string" ? item : pickLang(item, lang)}
                  </span>
                ))}
              </div>
            </section>
          );
        }

        if (type === "services") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
              {block.title ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item, idx) => {
                  const img = resolveMediaUrl(item.image);
                  const href = item.link || "/";
                  return (
                    <Link
                      key={idx}
                      href={lang === "ru" && !href.includes("?") ? `${href}?lang=ru` : href}
                      className="group rounded-2xl border border-black/10 bg-white p-5 flex flex-col justify-between hover:border-black/30 transition"
                    >
                      <div>
                        {img ? (
                          <img
                            src={img}
                            alt={pickLang(item.title, lang)}
                            className="w-full h-36 object-cover rounded-xl mb-4"
                          />
                        ) : null}
                        <h3 className="text-lg font-semibold group-hover:underline">
                          {pickLang(item.title, lang)}
                        </h3>
                        {item.text ? (
                          <p className="mt-2 text-sm text-[#5C5D60]">
                            {pickLang(item.text, lang)}
                          </p>
                        ) : null}
                      </div>
                      <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-wider text-[#1C1D20]">
                        {lang === "ru" ? "Подробнее →" : "Детальніше →"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        }

        if (type === "stats") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-black/10 bg-white p-6 text-center"
                  >
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {item.value}
                    </div>
                    <div className="mt-1 text-sm text-[#5C5D60]">
                      {pickLang(item.label, lang)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (type === "steps") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
              {block.title ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-black/10 bg-white p-6 space-y-2"
                  >
                    <div className="text-xs font-bold uppercase tracking-widest text-[#5C5D60]">
                      0{idx + 1}
                    </div>
                    <h3 className="text-base font-semibold">{pickLang(item.title, lang)}</h3>
                    {item.text ? (
                      <p className="text-sm text-[#5C5D60]">{pickLang(item.text, lang)}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (type === "imageText") {
          const imgUrl = resolveMediaUrl(block.image);
          const imageLeft = block.imageSide === "left";
          return (
            <section
              key={key}
              className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-8 lg:grid-cols-12 items-center"
            >
              <div className={`lg:col-span-7 space-y-3 ${imageLeft ? "lg:order-2" : ""}`}>
                {block.title ? (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {pickLang(block.title, lang)}
                  </h2>
                ) : null}
                {block.text ? (
                  <p className="text-sm sm:text-base leading-relaxed text-[#5C5D60] whitespace-pre-line">
                    {pickLang(block.text, lang)}
                  </p>
                ) : null}
              </div>
              {imgUrl ? (
                <div className={`lg:col-span-5 ${imageLeft ? "lg:order-1" : ""}`}>
                  <img
                    src={imgUrl}
                    alt={pickLang(block.title, lang) || ""}
                    className="w-full h-64 sm:h-72 object-cover rounded-3xl border border-black/10"
                  />
                </div>
              ) : null}
            </section>
          );
        }

        if (type === "text") {
          return (
            <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6 space-y-3">
              {block.title ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              {block.body || block.text ? (
                <p className="text-sm sm:text-base leading-relaxed text-[#5C5D60] whitespace-pre-line">
                  {pickLang(block.body || block.text, lang)}
                </p>
              ) : null}
            </section>
          );
        }

        if (type === "list") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4">
              {block.title ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              <div className="divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-5 py-3.5 text-sm"
                  >
                    <span className="font-medium text-[#1C1D20]">
                      {pickLang(item.label, lang)}
                    </span>
                    <span className="font-semibold text-[#1C1D20]">
                      {pickLang(item.value, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (type === "links") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4">
              {block.title ? (
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              <div className="flex flex-wrap gap-2.5">
                {items.map((item, idx) => {
                  const href = item.link || "/";
                  return (
                    <Link
                      key={idx}
                      href={lang === "ru" && !href.includes("?") ? `${href}?lang=ru` : href}
                      className="rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-medium hover:bg-black/5 transition"
                    >
                      {pickLang(item.label, lang)}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        }

        if (type === "faq") {
          const items = Array.isArray(block.items) ? block.items : [];
          return (
            <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4">
              {block.title ? (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {pickLang(block.title, lang)}
                </h2>
              ) : null}
              <div className="space-y-3">
                {items.map((item, idx) => (
                  <details
                    key={idx}
                    className="rounded-2xl border border-black/10 bg-white p-5 group"
                  >
                    <summary className="cursor-pointer font-semibold text-sm sm:text-base list-none flex items-center justify-between gap-4">
                      <span>{pickLang(item.q, lang)}</span>
                      <span className="text-[#5C5D60] group-open:rotate-45 transition-transform text-lg leading-none">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm text-[#5C5D60] whitespace-pre-line">
                      {pickLang(item.a, lang)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          );
        }

        if (type === "contacts") {
          const phones = Array.isArray(settings?.phones) ? settings.phones : [];
          const address = pickLang(settings?.address, lang);
          const hours = pickLang(settings?.hours, lang);
          return (
            <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4">
              {block.title ? (
                <h2 className="text-2xl font-bold tracking-tight">{pickLang(block.title, lang)}</h2>
              ) : null}
              <div className="rounded-2xl border border-black/10 bg-white p-6 grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <div className="text-xs uppercase tracking-wider text-[#5C5D60]">
                    {lang === "ru" ? "Телефоны" : "Телефони"}
                  </div>
                  <div className="mt-2 space-y-1.5 font-medium">
                    {phones.map((ph) => (
                      <div key={ph}>
                        <a href={`tel:${ph.replace(/[^+\d]/g, "")}`} className="hover:underline">
                          {ph}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  {address ? (
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#5C5D60]">
                        {lang === "ru" ? "Адрес" : "Адреса"}
                      </div>
                      <div className="mt-1 font-medium">{address}</div>
                    </div>
                  ) : null}
                  {hours ? (
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#5C5D60]">
                        {lang === "ru" ? "График работы" : "Графік роботи"}
                      </div>
                      <div className="mt-1 font-medium">{hours}</div>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>
          );
        }

        if (type === "form") {
          return (
            <section
              key={key}
              id="zayavka"
              className="mx-auto max-w-4xl px-4 sm:px-6 scroll-mt-24"
            >
              <div className="rounded-3xl border border-black/10 bg-white p-6 sm:p-8 space-y-5">
                {block.title ? (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {pickLang(block.title, lang)}
                  </h2>
                ) : null}
                {block.text ? (
                  <p className="text-sm sm:text-base text-[#5C5D60]">
                    {pickLang(block.text, lang)}
                  </p>
                ) : null}
                <LeadFormClient lang={lang} />
              </div>
            </section>
          );
        }

        return (
          <section key={key} className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 p-4 text-xs text-[#5C5D60]">
              {pickLang(block.title, lang) || `Блок: ${type || "unknown"}`}
            </div>
          </section>
        );
      })}
    </div>
  );
}
