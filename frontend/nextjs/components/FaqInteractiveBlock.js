"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Search,
  Sparkles,
  Snowflake,
  Waves,
  Utensils,
  Wind,
  ShieldCheck,
  Phone,
  ArrowUpRight,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { pickLang, withLangHref } from "@/lib/site-api";

const CATEGORIES = [
  { id: "all", label: { ua: "Усі питання", ru: "Все вопросы" }, icon: Layers },
  { id: "fridge", label: { ua: "Холодильники", ru: "Холодильники" }, icon: Snowflake },
  { id: "washer", label: { ua: "Пральні машини", ru: "Стиральные машины" }, icon: Waves },
  { id: "dishwasher", label: { ua: "Посудомийні машини", ru: "Посудомоечные машины" }, icon: Utensils },
  { id: "ac", label: { ua: "Кондиціонери", ru: "Кондиционеры" }, icon: Wind },
  { id: "warranty", label: { ua: "Гарантія та оплата", ru: "Гарантия и оплата" }, icon: ShieldCheck },
];

const CATEGORY_REPAIR_LINKS = {
  fridge: {
    href: "/remont/refrigerator-kiev",
    label: { ua: "Ремонт холодильників у Києві", ru: "Ремонт холодильников в Киеве" },
  },
  washer: {
    href: "/remont-washing-mashin",
    label: { ua: "Ремонт пральних машин у Києві", ru: "Ремонт стиральных машин в Киеве" },
  },
  dishwasher: {
    href: "/remont/dishwashing-machine-kiev",
    label: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомоечных машин" },
  },
  ac: {
    href: "/remont/remont-condicioners-kiev",
    label: { ua: "Ремонт кондиціонерів у Києві", ru: "Ремонт кондиционеров в Киеве" },
  },
  warranty: {
    href: "/garantiya",
    label: { ua: "Умови гарантії", ru: "Условия гарантии" },
  },
};

const BLOG_CARE_KEYWORDS = [
  "запах",
  "плісняв",
  "плесен",
  "наліт",
  "налет",
  "сіль",
  "соль",
  "догляд",
  "уход",
  "профілактик",
  "профилактик",
  "пульт",
  "дренаж",
  "розблокув",
  "разблокир",
];

function resolveSmartCta(item, lang) {
  const manualHref = typeof item?.ctaHref === "string" ? item.ctaHref.trim() : "";
  const manualLabel = pickLang(item?.ctaLabel, lang).trim();

  const isStaleFridgeHref = manualHref === "/remont/refrigerator-kiev" && item?.category !== "fridge";
  const effectiveHref = isStaleFridgeHref ? "" : manualHref;

  const combinedText = `${pickLang(item?.q, "ua")} ${pickLang(item?.q, "ru")} ${pickLang(item?.a, "ua")} ${pickLang(item?.a, "ru")}`.toLowerCase();
  const isCareOrBlogTopic = BLOG_CARE_KEYWORDS.some((kw) => combinedText.includes(kw));

  if (effectiveHref && manualLabel) {
    return { href: effectiveHref, label: manualLabel };
  }

  if (isCareOrBlogTopic && item?.category !== "warranty") {
    return {
      href: "/blog",
      label:
        manualLabel ||
        (lang === "ru" ? "Полезные статьи в блоге" : "Корисні статті в блозі"),
    };
  }

  const fallback = CATEGORY_REPAIR_LINKS[item?.category];
  if (fallback) {
    return {
      href: effectiveHref || fallback.href,
      label: manualLabel || pickLang(fallback.label, lang),
    };
  }

  return {
    href: effectiveHref || "#zayavka",
    label: manualLabel || (lang === "ru" ? "Вызвать мастера" : "Викликати майстра"),
  };
}

const DEFAULT_FAQ_ITEMS = [
  {
    id: "fridge-1",
    category: "fridge",
    featured: true,
    q: {
      ua: "Холодильник морозить, але в камері тепло — що це і скільки коштує ремонт?",
      ru: "Холодильник морозит, но в камере тепло — что это и сколько стоит ремонт?",
    },
    a: {
      ua: "Найчастіше проблема у системі No Frost: виходить з ладу ТЕН відтайки, датчик температури, запобіжник або заклинює вентилятор. Майстер на місці перевіряє опір датчиків і відновлює циркуляцію повітря. Базова діагностика та орієнтовна вартість узгоджуються до початку робіт.",
      ru: "Чаще всего проблема в системе No Frost: выходит из строя ТЭН оттайки, датчик температуры, предохранитель или клинит вентилятор. Мастер на месте проверяет сопротивление датчиков и восстанавливает циркуляцию воздуха.",
    },
    priceHint: { ua: "від 650 грн", ru: "от 650 грн" },
    ctaLabel: { ua: "Ремонт холодильників у Києві", ru: "Ремонт холодильников в Киеве" },
    ctaHref: "/remont/refrigerator-kiev",
  },
  {
    id: "fridge-2",
    category: "fridge",
    q: {
      ua: "Чому холодильник працює без зупинки або клацає кожні кілька хвилин?",
      ru: "Почему холодильник работает без остановки или щелкает каждые несколько минут?",
    },
    a: {
      ua: "Клацання реле та спроби запуску компресора вказують на знос пускового реле, перегрів обмотки або витік фреону. Важливо не перезапускати його постійно, щоб не спалити компресор остаточно.",
      ru: "Щелчки реле и попытки запуска компрессора указывают на износ пускового реле, перегрев обмотки или утечку фреона.",
    },
    priceHint: { ua: "діагностика на дому", ru: "диагностика на дому" },
    ctaLabel: { ua: "Викликати майстра", ru: "Вызвать мастера" },
    ctaHref: "#zayavka",
  },
  {
    id: "washer-1",
    category: "washer",
    featured: true,
    q: {
      ua: "Пральна машина не зливає воду та видає помилку — чи можна полагодити вдома?",
      ru: "Стиральная машина не сливает воду и выдает ошибку — можно ли починить дома?",
    },
    a: {
      ua: "У 90% випадків ремонт виконується вдома за один візит: чиститься патрубок або міняється зливний насос (помпа), рідше — пресостат чи модуль керування. Майстер бере запчастини під популярні бренди (Bosch, Samsung, LG, Siemens, Miele).",
      ru: "В 90% случаев ремонт выполняется дома за один визит: чистится патрубок или меняется сливной насос (помпа), реже — прессостат или модуль управления.",
    },
    priceHint: { ua: "від 600 грн", ru: "от 600 грн" },
    ctaLabel: { ua: "Ремонт пральних машин у Києві", ru: "Ремонт стиральных машин в Киеве" },
    ctaHref: "/remont-washing-mashin",
  },
  {
    id: "washer-2",
    category: "washer",
    q: {
      ua: "Машина сильно стрибає та гуде на віджимі — це підшипники чи амортизатори?",
      ru: "Машина сильно прыгает и гудит на отжиме — это подшипники или амортизаторы?",
    },
    a: {
      ua: "Глухий гуркіт, що наростає з обертами, зазвичай сигналізує про знос підшипникового вузла або сальника. Якщо ж бак просто розгойдується після зупинки — часто достатньо заміни амортизаторів.",
      ru: "Глухой гул, нарастающий с оборотами, обычно сигнализирует об износе подшипникового узла или сальника.",
    },
    priceHint: { ua: "гарантія до 12 міс.", ru: "гарантия до 12 мес." },
    ctaLabel: { ua: "Ціни на ремонт", ru: "Цены на ремонт" },
    ctaHref: "/cena-na-remont-washing-machine-kiev",
  },
  {
    id: "dish-1",
    category: "dishwasher",
    featured: true,
    q: {
      ua: "Посудомийна машина погано відмиває посуд або залишає розводи — у чому причина?",
      ru: "Посудомоечная машина плохо отмывает посуду или оставляет разводы — в чем причина?",
    },
    a: {
      ua: "Причини бувають різні: забиті форсунки розбризкувачів, несправний циркуляційний насос, збій нагріву води або некоректна робота іонообмінника. Після чистки та заміни вузла проводиться тестовий цикл.",
      ru: "Причины бывают разными: забитые форсунки разбрызгивателей, неисправный циркуляционный насос, сбой нагрева воды.",
    },
    priceHint: { ua: "виїзд по Києву", ru: "выезд по Киеву" },
    ctaLabel: { ua: "Ремонт посудомийних машин", ru: "Ремонт посудомоечных машин" },
    ctaHref: "/remont/dishwashing-machine-kiev",
  },
  {
    id: "ac-1",
    category: "ac",
    featured: true,
    q: {
      ua: "Кондиціонер погано охолоджує або капає вода з внутрішнього блока — що робити?",
      ru: "Кондиционер плохо охлаждает или капает вода из внутреннего блока — что делать?",
    },
    a: {
      ua: "Найчастіше забитий дренажний канал або теплообмінник, рідше — падіння тиску фреону через мікровитік. Робимо глибоку чистку, перевірку тиску та дозаправку з дотриманням регламенту.",
      ru: "Чаще всего забит дренажный канал или теплообмінник, реже — падение давления фреона из-за микроутечки.",
    },
    priceHint: { ua: "чистка + діагностика", ru: "чистка + диагностика" },
    ctaLabel: { ua: "Ремонт кондиціонерів у Києві", ru: "Ремонт кондиционеров в Киеве" },
    ctaHref: "/remont/remont-condicioners-kiev",
  },
  {
    id: "warranty-1",
    category: "warranty",
    q: {
      ua: "Яка гарантія діє на ремонт і запчастини в Elite Master?",
      ru: "Какая гарантия действует на ремонт и запчасти в Elite Master?",
    },
    a: {
      ua: "На виконані роботи та встановлені комплектуючі надається офіційна гарантія до 12 місяців (залежно від вузла та типу ремонту). Усі умови зафіксовані на сторінці гарантії.",
      ru: "На выполненные работы и установленные комплектующие предоставляется официальная гарантия до 12 месяцев.",
    },
    priceHint: { ua: "до 12 місяців", ru: "до 12 месяцев" },
    ctaLabel: { ua: "Умови гарантії", ru: "Условия гарантии" },
    ctaHref: "/garantiya",
  },
  {
    id: "warranty-2",
    category: "warranty",
    q: {
      ua: "Як відбувається оплата та чи можна викликати майстра у вихідні?",
      ru: "Как происходит оплата и можно ли вызвать мастера в выходные?",
    },
    a: {
      ua: "Працюємо без вихідних з 9:00 до 20:00 у всіх районах Києва та найближчих передмістях. Оплата можлива готівкою або безготівково після перевірки працездатності техніки.",
      ru: "Работаем без выходных с 9:00 до 20:00 во всех районах Киева и ближайших пригородах.",
    },
    priceHint: { ua: "готівка / безготівка", ru: "наличные / безнал" },
    ctaLabel: { ua: "Оплата та доставка", ru: "Оплата и доставка" },
    ctaHref: "/oplata-i-dostavka",
  },
];

function normalizeItem(item, idx) {
  return {
    id: item?.id || `faq-${idx}`,
    category: item?.category || "all",
    featured: Boolean(item?.featured),
    q: item?.q || item?.question || "",
    a: item?.a || item?.answer || "",
    priceHint: item?.priceHint || "",
    ctaLabel: item?.ctaLabel || "",
    ctaHref: item?.ctaHref || "",
  };
}

export default function FaqInteractiveBlock({ block = {}, lang = "ua", phones = [] }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState(() => new Set(["fridge-1", "washer-1"]));

  const rawItems =
    Array.isArray(block?.items) && block.items.length > 0
      ? block.items.map(normalizeItem)
      : DEFAULT_FAQ_ITEMS;

  const title =
    pickLang(block?.title, lang) ||
    (lang === "ru" ? "Частые вопросы о ремонте техники" : "Часті запитання про ремонт техніки");

  const subtitle =
    pickLang(block?.subtitle, lang) ||
    (lang === "ru"
      ? "Быстрый поиск и фильтрация по технике: холодильники, стиральные машины, посудомойки и кондиционеры."
      : "Швидкий пошук та фільтрація за технікою: холодильники, пральні машини, посудомийки та кондиціонери.");

  const counts = useMemo(() => {
    const map = { all: rawItems.length };
    for (const item of rawItems) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, [rawItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rawItems.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const qText = pickLang(item.q, lang).toLowerCase();
      const aText = pickLang(item.a, lang).toLowerCase();
      return qText.includes(q) || aText.includes(q);
    });
  }, [rawItems, activeCategory, query, lang]);

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setOpenIds(new Set(filteredItems.map((i) => i.id)));
  const collapseAll = () => setOpenIds(new Set());

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: rawItems.map((item) => ({
      "@type": "Question",
      name: pickLang(item.q, lang),
      acceptedAnswer: {
        "@type": "Answer",
        text: pickLang(item.a, lang),
      },
    })),
  };

  const primaryPhone = phones?.[0] || "+38 (044) 466-66-32";
  const telHref = `tel:${String(primaryPhone).replace(/[^+\d]/g, "")}`;

  return (
    <section
      className="relative overflow-hidden py-16 md:py-24"
      aria-labelledby="faq-heading"
      data-testid="faq-interactive-block"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Ambient Aura */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[680px] -translate-x-1/2 rounded-full bg-[#0A44CA]/[0.07] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1040px] px-6 md:px-10">
        {/* Header */}
        <div className="rounded-[32px] border border-black/[0.08] bg-gradient-to-br from-white via-[#F9FBFF] to-[#EEF4FF] p-7 shadow-[0_20px_60px_rgba(15,23,42,0.05)] md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0A44CA]/20 bg-[#0A44CA]/[0.08] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0A44CA]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              FAQ · SEO Knowledge Base
            </span>
            <span className="text-[12.5px] font-medium text-[#5C5D60]">
              {lang === "ru"
                ? `Найдено ответов: ${filteredItems.length}`
                : `Знайдено відповідей: ${filteredItems.length}`}
            </span>
          </div>

          <h2
            id="faq-heading"
            className="mt-5 font-serif text-[34px] leading-[1.08] tracking-tight text-[#191B20] md:text-[48px]"
          >
            {title}
          </h2>
          <p className="mt-3 max-w-[700px] text-[15.5px] leading-relaxed text-[#4B4E54]">
            {subtitle}
          </p>

          {/* Search & Controls */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5D60]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "ru"
                    ? "Поиск по поломке, бренду или цене..."
                    : "Пошук за несправністю, симптомом або ціною..."
                }
                aria-label={lang === "ru" ? "Поиск по FAQ" : "Пошук по FAQ"}
                className="w-full rounded-2xl border border-black/10 bg-white py-3 pl-11 pr-4 text-[14.5px] text-[#191B20] shadow-[0_2px_10px_rgba(15,23,42,0.02)] outline-none transition focus:border-[#0A44CA] focus:ring-4 focus:ring-[#0A44CA]/10"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[12.5px] font-semibold text-[#191B20]/80 transition hover:border-[#0A44CA]/40 hover:text-[#0A44CA]"
              >
                {lang === "ru" ? "Развернуть все" : "Розгорнути всі"}
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-[12.5px] font-semibold text-[#191B20]/80 transition hover:border-[#0A44CA]/40 hover:text-[#0A44CA]"
              >
                {lang === "ru" ? "Свернуть" : "Згорнути"}
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div
            className="mt-5 flex flex-wrap gap-2"
            role="tablist"
            aria-label={lang === "ru" ? "Категории техники" : "Категорії техніки"}
          >
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              const count = counts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? "border-[#0A44CA] bg-[#0A44CA] text-white shadow-[0_10px_24px_rgba(10,68,202,0.25)]"
                      : "border-black/[0.08] bg-white text-[#191B20]/80 hover:-translate-y-0.5 hover:border-[#0A44CA]/35 hover:text-[#0A44CA]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pickLang(cat.label, lang)}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] ${
                      isActive ? "bg-white/20 text-white" : "bg-black/[0.05] text-[#5C5D60]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion List */}
        <div className="mt-6 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/15 bg-white/80 p-10 text-center">
              <p className="text-[16px] font-semibold text-[#191B20]">
                {lang === "ru"
                  ? "По вашему запросу ничего не найдено"
                  : "За вашим запитом нічого не знайдено"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0A44CA] px-5 py-2.5 text-[13px] font-semibold text-white"
              >
                {lang === "ru" ? "Сбросить фильтры" : "Скинути фільтри"}
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isOpen = openIds.has(item.id);
              const questionText = pickLang(item.q, lang);
              const answerText = pickLang(item.a, lang);
              const priceHint = pickLang(item.priceHint, lang);
              const smartCta = resolveSmartCta(item, lang);
              const catObj = CATEGORIES.find((c) => c.id === item.category);

              return (
                <article
                  key={item.id}
                  className={`overflow-hidden rounded-[24px] border transition-all duration-300 ${
                    isOpen
                      ? "border-[#0A44CA]/30 bg-white shadow-[0_18px_44px_rgba(10,68,202,0.08)]"
                      : "border-black/[0.08] bg-white/90 hover:border-black/15"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left md:px-7"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {catObj ? (
                          <span className="rounded-full bg-[#0A44CA]/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A44CA]">
                            {pickLang(catObj.label, lang)}
                          </span>
                        ) : null}
                        {priceHint ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            {priceHint}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-[16.5px] font-semibold leading-snug text-[#191B20] md:text-[18px]">
                        {questionText}
                      </h3>
                    </div>

                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 border-[#0A44CA] bg-[#0A44CA] text-white"
                          : "border-black/10 bg-[#F8FAFC] text-[#191B20]"
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-black/[0.06] px-6 pb-6 pt-4 md:px-7">
                        <p className="text-[15px] leading-relaxed text-[#4B4E54]">{answerText}</p>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          {smartCta.href && smartCta.label ? (
                            smartCta.href.startsWith("#") ? (
                              <a
                                href={smartCta.href}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A44CA] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#0838A8]"
                              >
                                <span>{smartCta.label}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            ) : (
                              <Link
                                href={withLangHref(smartCta.href, lang)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A44CA] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#0838A8]"
                              >
                                <span>{smartCta.label}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            )
                          ) : null}

                          <a
                            href={telHref}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0A44CA] hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{primaryPhone}</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
