"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  FolderOpen,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  API_BASE,
  extractPageSummary,
  pickLang,
  withLangHref,
} from "@/lib/site-api";

const CLUSTER_RULES = [
  {
    key: "refrigerator",
    labelUa: "Холодильники",
    labelRu: "Холодильники",
    re: /refrigerator|holodilnik|холодильник|морозил|freezer/i,
  },
  {
    key: "washing",
    labelUa: "Пральні машини",
    labelRu: "Стиральные машины",
    re: /washing|praln|пральн|стирал/i,
  },
  {
    key: "dishwasher",
    labelUa: "Посудомийки",
    labelRu: "Посудомойки",
    re: /dishwash|posudom|посудомийн|посудомоеч/i,
  },
  {
    key: "conditioner",
    labelUa: "Кондиціонери",
    labelRu: "Кондиционеры",
    re: /condit|kondits|кондиціон|кондицион|klimat|клімат/i,
  },
];

function detectClusterFromText(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  for (const rule of CLUSTER_RULES) {
    if (rule.re.test(s)) return rule.key;
  }
  return "";
}

function detectCategoryCluster(cat, items = []) {
  const explicit = String(cat?.cluster || "").trim().toLowerCase();
  if (["all", "refrigerator", "washing", "dishwasher", "conditioner"].includes(explicit)) {
    return explicit;
  }
  const fromMeta = detectClusterFromText(`${cat?.id || ""} ${cat?.name || ""} ${cat?.description || ""}`);
  if (fromMeta) return fromMeta;

  if (Array.isArray(items) && items.length > 0) {
    const counts = {};
    for (const it of items) {
      const c = detectClusterFromText(`${it?.slug || ""} ${it?.href || ""} ${it?.title || ""}`);
      if (c) counts[c] = (counts[c] || 0) + 1;
    }
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (entries.length && entries[0][1] >= Math.ceil(items.length / 2)) {
      return entries[0][0];
    }
  }
  return "general";
}

function slugifyCat(str) {
  return (
    String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9а-яіїєґ]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "cat"
  );
}

function normalizeCategories(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c) => {
      if (!c) return null;
      if (typeof c === "string") {
        const name = c.trim();
        return name ? { id: slugifyCat(name), name, description: "", cluster: "auto" } : null;
      }
      const name = String(c.name || c.label || c.title || "").trim();
      if (!name) return null;
      return {
        id: String(c.id || c.slug || slugifyCat(name)),
        name,
        description: String(c.description || "").trim(),
        cluster: String(c.cluster || "auto").trim() || "auto",
      };
    })
    .filter(Boolean);
}

export default function FooterCategoriesInteractive({
  settings = {},
  initialPages = [],
  pageSlug = "",
  lang = "ua",
}) {
  const pathname = usePathname() || "/";
  const [pages, setPages] = useState(() =>
    Array.isArray(initialPages) ? initialPages : []
  );
  const [localCats, setLocalCats] = useState([]);
  const [localAssignments, setLocalAssignments] = useState({});
  const [activeCatId, setActiveCatId] = useState(null);
  const [showAllClusters, setShowAllClusters] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const drawerId = useId();

  useEffect(() => {
    if (Array.isArray(initialPages) && initialPages.length > 0) {
      setPages(initialPages);
    }
  }, [initialPages]);

  const [liveSettings, setLiveSettings] = useState(settings || {});

  useEffect(() => {
    setLiveSettings(settings || {});
  }, [settings]);

  const effectiveSettings = useMemo(
    () => ({ ...(settings || {}), ...(liveSettings || {}) }),
    [settings, liveSettings]
  );

  useEffect(() => {
    let cancelled = false;
    async function loadLiveData() {
      try {
        const [pagesRes, settingsRes] = await Promise.allSettled([
          fetch(`${API_BASE}/pages?include_all=1`, { cache: "no-store" }),
          fetch(`${API_BASE}/settings`, { cache: "no-store" }),
        ]);
        if (pagesRes.status === "fulfilled" && pagesRes.value.ok) {
          const data = await pagesRes.value.json();
          if (!cancelled && Array.isArray(data) && data.length > 0) {
            setPages(data.filter((p) => p && p.published !== false));
          }
        }
        if (settingsRes.status === "fulfilled" && settingsRes.value.ok) {
          const sData = await settingsRes.value.json();
          if (!cancelled && sData && typeof sData === "object") {
            setLiveSettings((prev) => ({ ...(prev || {}), ...sData }));
          }
        }
      } catch {
        // ignore network errors
      }
    }
    loadLiveData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      const rawCats = window.localStorage.getItem("em_page_categories_v1");
      if (rawCats) {
        const parsed = normalizeCategories(JSON.parse(rawCats));
        if (parsed.length) setLocalCats(parsed);
      }
      const rawAssign = window.localStorage.getItem("em_page_cat_assignments_v1");
      if (rawAssign) {
        const parsedMap = JSON.parse(rawAssign);
        if (parsedMap && typeof parsedMap === "object") {
          setLocalAssignments(parsedMap);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    setShowAllClusters(false);
    setActiveCatId(null);
  }, [pageSlug, pathname]);

  useEffect(() => {
    if (!activeCatId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveCatId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCatId]);

  const pageCluster = useMemo(() => {
    return detectClusterFromText(`${pageSlug || ""} ${pathname || ""}`);
  }, [pageSlug, pathname]);

  const { groups, hasClusterFilterApplied } = useMemo(() => {
    const settingsCats = normalizeCategories(effectiveSettings?.page_categories);
    const mergedCatsMap = new Map();
    for (const c of settingsCats) mergedCatsMap.set(c.id, c);
    for (const c of localCats) {
      if (!mergedCatsMap.has(c.id)) {
        mergedCatsMap.set(c.id, c);
      } else {
        const prev = mergedCatsMap.get(c.id);
        mergedCatsMap.set(c.id, {
          ...prev,
          description: prev.description || c.description || "",
          cluster: prev.cluster && prev.cluster !== "auto" ? prev.cluster : c.cluster || "auto",
        });
      }
    }
    const allCats = Array.from(mergedCatsMap.values());

    const allowedIds = Array.isArray(effectiveSettings?.footer_category_ids)
      ? effectiveSettings.footer_category_ids.filter(Boolean)
      : [];

    const explicit = allowedIds.length > 0;
    const visibleCats = explicit
      ? allCats.filter((c) => allowedIds.includes(c.id))
      : allCats;

    const normalizedPages = (Array.isArray(pages) ? pages : [])
      .filter((p) => p && p.published !== false && p.slug !== "home")
      .map((p) => {
        const key = p.id || p.slug;
        const catId = p.category || (key ? localAssignments[key] : "") || "";
        const href =
          p.slug === "home"
            ? "/"
            : `/${String(p.slug || "").replace(/^\/+/, "")}`;
        const summary =
          extractPageSummary(p, lang, 145) ||
          (lang === "ru"
            ? `Подробная информация и стоимость по разделу «${
                pickLang(p.title, "ru") || pickLang(p.navLabel, "ru") || p.slug
              }» в сервисе Elite Master.`
            : `Детальна інформація, умови та вартість за темою «${
                pickLang(p.title, "ua") || pickLang(p.navLabel, "ua") || p.slug
              }» у сервісі Elite Master.`);
        return {
          id: p.id || p.slug,
          slug: p.slug,
          href,
          title: pickLang(p.title, lang) || pickLang(p.navLabel, lang) || p.slug,
          description: summary,
          category: catId,
        };
      });

    if (visibleCats.length > 0) {
      const grouped = visibleCats.map((cat) => {
        const items = normalizedPages.filter((p) => p.category === cat.id);
        const cluster = detectCategoryCluster(cat, items);
        return {
          id: cat.id,
          name: cat.name,
          description: cat.description || "",
          cluster,
          items,
        };
      });

      const anyItems = grouped.some((g) => g.items.length > 0);
      if (explicit || anyItems) {
        if (pageCluster && !showAllClusters) {
          const matched = grouped.filter(
            (g) => g.cluster === pageCluster || g.cluster === "all"
          );
          if (matched.length > 0) {
            return { groups: matched, hasClusterFilterApplied: true };
          }
        }
        return { groups: grouped, hasClusterFilterApplied: false };
      }
    }

    return { groups: [], hasClusterFilterApplied: false };
  }, [effectiveSettings, pages, localCats, localAssignments, lang, pageCluster, showAllClusters]);

  const effectiveActiveId = useMemo(() => {
    if (activeCatId && groups.some((g) => g.id === activeCatId)) {
      return activeCatId;
    }
    return null;
  }, [activeCatId, groups]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === effectiveActiveId) || null,
    [groups, effectiveActiveId]
  );

  const filteredItems = useMemo(() => {
    if (!activeGroup) return [];
    const q = query.trim().toLowerCase();
    if (!q) return activeGroup.items;
    return activeGroup.items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q)
    );
  }, [activeGroup, query]);

  const jsonLd = useMemo(() => {
    const allItems = groups.flatMap((g) => g.items);
    if (!allItems.length) return null;
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name:
        pickLang(effectiveSettings?.footer_categories_title, lang) ||
        (lang === "ru"
          ? "Разделы и услуги Elite Master"
          : "Розділи та послуги Elite Master"),
      numberOfItems: allItems.length,
      itemListElement: allItems.map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: it.title,
        description: it.description || undefined,
        url: it.href,
      })),
    };
  }, [groups, effectiveSettings?.footer_categories_title, lang]);

  if (!groups.length) return null;

  const sectionTitle =
    pickLang(effectiveSettings?.footer_categories_title, lang) ||
    (lang === "ru"
      ? "Категории материалов и услуг"
      : "Категорії матеріалів та послуг");

  const activeClusterRule = CLUSTER_RULES.find((r) => r.key === pageCluster);

  const handleToggleCategory = (catId) => {
    setQuery("");
    if (effectiveActiveId === catId) {
      setActiveCatId(null);
    } else {
      setActiveCatId(catId);
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label={sectionTitle}
      className="mt-12 border-t border-black/10 pt-8"
      data-testid="footer-categories-section"
    >
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A44CA]/10 text-[#0A44CA]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0A44CA]">
              {sectionTitle}
            </p>
          </div>
          {pageCluster && activeClusterRule ? (
            <button
              type="button"
              onClick={() => setShowAllClusters((v) => !v)}
              className="rounded-full border border-[#0A44CA]/20 bg-[#0A44CA]/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A44CA] transition-colors hover:bg-[#0A44CA] hover:text-white"
              title={
                lang === "ru"
                  ? "Переключить между релевантными категориями и всеми"
                  : "Перемкнути між релевантними категоріями та всіма"
              }
            >
              {hasClusterFilterApplied
                ? lang === "ru"
                  ? `${activeClusterRule.labelRu} · показать все`
                  : `${activeClusterRule.labelUa} · показати всі`
                : lang === "ru"
                  ? "Показаны все · только для раздела"
                  : "Показано всі · лише для розділу"}
            </button>
          ) : null}
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label={sectionTitle}
        >
          {groups.map((group) => {
            const isActive = effectiveActiveId === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-expanded={isActive}
                aria-controls={drawerId}
                onClick={() => handleToggleCategory(group.id)}
                data-testid={`footer-category-btn-${group.id}`}
                className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-300 ${
                  isActive
                    ? "-translate-y-0.5 border-[#0A44CA] bg-[#0A44CA] text-white shadow-[0_10px_25px_rgba(10,68,202,0.28)]"
                    : "border-black/10 bg-[#F8FAFC] text-[#191B20] hover:-translate-y-0.5 hover:border-[#0A44CA]/45 hover:bg-white hover:text-[#0A44CA] hover:shadow-sm"
                }`}
              >
                <FolderOpen
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    isActive ? "scale-110 text-white" : "text-[#0A44CA]"
                  }`}
                  aria-hidden="true"
                />
                <span>{group.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none transition-colors ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-black/[0.06] text-[#5C5D60] group-hover:bg-[#0A44CA]/10 group-hover:text-[#0A44CA]"
                  }`}
                >
                  {group.items.length}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    isActive ? "rotate-180 text-white" : "text-[#5C5D60]"
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={drawerId}
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeGroup
            ? "mt-6 grid-rows-[1fr] opacity-100"
            : "mt-0 grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
        aria-hidden={!activeGroup}
      >
        <div className="overflow-hidden">
          {activeGroup ? (
            <div
              className="relative overflow-hidden rounded-[24px] border border-[#0A44CA]/15 bg-gradient-to-br from-[#F8FAFF] via-white to-[#F1F5FF] p-5 shadow-[0_18px_45px_rgba(15,23,42,0.07)] sm:p-6"
              data-testid="footer-category-flyout"
            >
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#0A44CA]/10 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex flex-wrap items-start justify-between gap-3 border-b border-black/[0.07] pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A44CA]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A44CA]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {activeGroup.name}
                    </span>
                  </div>
                  {activeGroup.description ? (
                    <p className="max-w-2xl text-[13px] leading-relaxed text-[#5C5D60]">
                      {activeGroup.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  {activeGroup.items.length > 4 ? (
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5D60]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={
                          lang === "ru" ? "Быстрый поиск…" : "Швидкий пошук…"
                        }
                        className="w-44 rounded-full border border-black/10 bg-white py-1.5 pl-8 pr-3 text-[12.5px] text-[#191B20] outline-none transition-all focus:w-56 focus:border-[#0A44CA]"
                        data-testid="footer-category-search"
                      />
                    </div>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveCatId(null);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-[#5C5D60] transition-colors hover:border-[#0A44CA] hover:text-[#0A44CA]"
                    aria-label={lang === "ru" ? "Закрыть список" : "Закрити список"}
                    data-testid="footer-category-close"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white/80 p-5 text-center text-[13.5px] text-[#5C5D60]">
                  <FileText className="mx-auto mb-2 h-5 w-5 text-[#0A44CA]/70" aria-hidden="true" />
                  {lang === "ru"
                    ? "В этой категории пока нет привязанных материалов — выберите категорию для страниц в разделе «Сторінки» админки."
                    : "У цій категорії ще немає прив’язаних матеріалів — оберіть цю категорію для сторінок у розділі «Сторінки» в адмінці."}
                </div>
              ) : (
                <ul className="relative mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={withLangHref(item.href, lang)}
                        onClick={() => setActiveCatId(null)}
                        className="group/card flex h-full flex-col justify-between rounded-2xl border border-black/[0.07] bg-white/95 p-4 shadow-[0_4px_18px_rgba(15,23,42,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0A44CA]/40 hover:shadow-[0_12px_28px_rgba(10,68,202,0.12)]"
                        data-testid={`footer-material-card-${item.slug}`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-[14.5px] font-semibold leading-snug text-[#191B20] transition-colors group-hover/card:text-[#0A44CA]">
                              {item.title}
                            </h3>
                            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A44CA]/[0.07] text-[#0A44CA] transition-all duration-300 group-hover/card:bg-[#0A44CA] group-hover/card:text-white">
                              <ArrowUpRight
                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                          {item.description ? (
                            <p className="mt-2 text-[12.5px] leading-relaxed text-[#5C5D60]">
                              {item.description}
                            </p>
                          ) : null}
                        </div>

                        <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0A44CA]/85 group-hover/card:text-[#0A44CA]">
                          {lang === "ru" ? "Перейти к материалу" : "Читати матеріал"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <nav
        aria-label={
          lang === "ru"
            ? "Навигация по категориям материалов"
            : "Навігація за категоріями матеріалів"
        }
        className="sr-only"
      >
        {groups.map((group) => (
          <div key={`seo-${group.id}`}>
            <p>{group.name}</p>
            <ul>
              {group.items.map((item) => (
                <li key={`seo-${group.id}-${item.id}`}>
                  <Link href={withLangHref(item.href, lang)}>
                    {item.title}
                    {item.description ? ` — ${item.description}` : ""}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </section>
  );
}
