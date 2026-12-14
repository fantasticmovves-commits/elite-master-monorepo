"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pickLang, resolveMediaUrl, withLangHref } from "@/lib/site-api";

const CATEGORIES = [
  { key: "all", label: { ua: "Усі поради", ru: "Все советы" } },
  { key: "washing", label: { ua: "Пральні машини", ru: "Стиральные машины" } },
  { key: "refrigerator", label: { ua: "Холодильники", ru: "Холодильники" } },
  { key: "conditioner", label: { ua: "Кондиціонери", ru: "Кондиционеры" } },
  { key: "dishwasher", label: { ua: "Посудомийні машини", ru: "Посудомоечные машины" } },
];

function detectCategory(post, lang) {
  const rawCat = String(
    pickLang(post?.category, lang) || post?.categoryKey || post?.tag || ""
  ).toLowerCase();
  const title = String(pickLang(post?.title, lang) || "").toLowerCase();
  const slug = String(post?.slug || "").toLowerCase();
  const hay = `${rawCat} ${title} ${slug}`;

  if (hay.includes("холодиль") || hay.includes("refrigerator") || hay.includes("fridge")) {
    return "refrigerator";
  }
  if (hay.includes("кондиціон") || hay.includes("кондицион") || hay.includes("conditioner") || hay.includes("ac")) {
    return "conditioner";
  }
  if (hay.includes("посудомий") || hay.includes("посудомо") || hay.includes("dishwash")) {
    return "dishwasher";
  }
  if (hay.includes("пральн") || hay.includes("стираль") || hay.includes("washing")) {
    return "washing";
  }
  return "other";
}

function formatDate(rawDate) {
  if (!rawDate) return "";
  const s = String(rawDate).trim();
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(s)) return s;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function BlogCardImage({ src, alt }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return null;
  return (
    <div className="mb-5 overflow-hidden rounded-xl bg-[#F4F6FA]">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setBroken(true)}
        className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

export default function BlogListClient({ posts = [], lang = "ua" }) {
  const [activeCat, setActiveCat] = useState("all");

  const enriched = useMemo(() => {
    return (Array.isArray(posts) ? posts : []).map((post) => ({
      post,
      cat: detectCategory(post, lang),
    }));
  }, [posts, lang]);

  const counts = useMemo(() => {
    const map = { all: enriched.length };
    for (const item of enriched) {
      map[item.cat] = (map[item.cat] || 0) + 1;
    }
    return map;
  }, [enriched]);

  const filtered = useMemo(() => {
    if (activeCat === "all") return enriched;
    return enriched.filter((item) => item.cat === activeCat);
  }, [enriched, activeCat]);

  const readLabel = lang === "ru" ? "Читать статью" : "Читати статтю";
  const emptyLabel =
    lang === "ru" ? "В этой категории статей пока нет." : "У цій категорії статей поки немає.";

  return (
    <div>
      <div
        role="tablist"
        aria-label={lang === "ru" ? "Категории советов" : "Категорії порад"}
        className="mt-8 flex flex-wrap items-center gap-2.5"
      >
        {CATEGORIES.map((cat) => {
          const count = counts[cat.key] || 0;
          if (cat.key !== "all" && count === 0) return null;
          const isActive = activeCat === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCat(cat.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold transition-all ${
                isActive
                  ? "bg-[#0A44CA] text-white shadow-[0_8px_20px_rgba(10,68,202,0.25)]"
                  : "border border-black/10 bg-white text-[#191B20] hover:border-[#0A44CA]/40 hover:text-[#0A44CA]"
              }`}
            >
              <span>{cat.label[lang] || cat.label.ua}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isActive ? "bg-white/20 text-white" : "bg-[#EEF3FF] text-[#0A44CA]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-black/10 bg-white p-10 text-center text-[15px] text-[#5C5D60]">
          {emptyLabel}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ post, cat }, idx) => {
            const title = pickLang(post.title, lang);
            const excerpt = pickLang(post.excerpt || post.description || post.subtitle, lang);
            const date = formatDate(post.date || post.publishedAt || post.createdAt);
            const slug = String(post.slug || "").replace(/^\/+/, "");
            const href = withLangHref(`/blog/${slug}`, lang);
            const cover = resolveMediaUrl(post.cover || post.image || post.thumbnail);
            const catObj = CATEGORIES.find((c) => c.key === cat);

            return (
              <Link
                key={post.id || post._id || slug || idx}
                href={href}
                className="group flex h-full flex-col justify-between rounded-[22px] border border-black/10 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0A44CA]/35 hover:shadow-[0_18px_44px_rgba(10,68,202,0.10)]"
              >
                <div>
                  <BlogCardImage src={cover} alt={title} />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {date ? (
                      <span className="text-[12px] font-semibold tracking-wide text-[#0A44CA]">
                        {date}
                      </span>
                    ) : (
                      <span />
                    )}
                    {catObj && catObj.key !== "all" ? (
                      <span className="rounded-full bg-[#EEF3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A44CA]">
                        {catObj.label[lang] || catObj.label.ua}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-3 font-serif text-[23px] font-medium leading-[1.2] text-[#191B20] transition-colors group-hover:text-[#0A44CA]">
                    {title}
                  </h2>

                  {excerpt ? (
                    <p className="mt-3 line-clamp-3 text-[13.5px] leading-[1.6] text-[#5C5D60]">
                      {excerpt}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 pt-2">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0A44CA]">
                    <span>{readLabel}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
