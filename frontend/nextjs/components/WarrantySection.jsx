"use client";

import { useState } from "react";
import WarrantyCard from "./WarrantyCard";

const DEFAULT_CATEGORIES = [
  {
    id: "fridge",
    label: { ua: "Холодильники", ru: "Холодильники" },
    term: { ua: "до 12 міс.", ru: "до 12 мес." },
    parts: { ua: "Компресор, плата, термостат, фреон", ru: "Компрессор, плата, термостат, фреон" },
    code: "EM-FR-2026",
  },
  {
    id: "washing",
    label: { ua: "Пральні машини", ru: "Стиральные машины" },
    term: { ua: "до 12 міс.", ru: "до 12 мес." },
    parts: { ua: "ТЕН, насос, підшипники, модуль керування", ru: "ТЭН, насос, подшипники, модуль управления" },
    code: "EM-WM-2026",
  },
  {
    id: "ac",
    label: { ua: "Кондиціонери", ru: "Кондиционеры" },
    term: { ua: "до 12 міс.", ru: "до 12 мес." },
    parts: { ua: "Плата, дренаж, вальцювання, дозаправка", ru: "Плата, дренаж, вальцовка, дозаправка" },
    code: "EM-AC-2026",
  },
  {
    id: "dish",
    label: { ua: "Посудомийні машини", ru: "Посудомоечные машины" },
    term: { ua: "до 12 міс.", ru: "до 12 мес." },
    parts: { ua: "Циркуляційний насос, ТЕН, датчики води", ru: "Циркуляционный насос, ТЭН, датчики воды" },
    code: "EM-DW-2026",
  },
];

export default function WarrantySection({ block = {}, lang = "ua" }) {
  const [activeId, setActiveId] = useState("fridge");
  const activeCat =
    DEFAULT_CATEGORIES.find((c) => c.id === activeId) || DEFAULT_CATEGORIES[0];

  const title =
    (block.title && (block.title[lang] || block.title.ua)) ||
    (lang === "ru"
      ? "Официальная гарантия на каждый ремонт"
      : "Офіційна гарантія на кожен ремонт");

  const subtitle =
    (block.subtitle && (block.subtitle[lang] || block.subtitle.ua)) ||
    (lang === "ru"
      ? "Вы получаете гарантийный талон с печатью мастера, перечнем работ и установленных запчастей."
      : "Ви отримуєте гарантійний талон із печаткою майстра, переліком робіт і встановлених запчастин.");

  const benefits =
    lang === "ru"
      ? [
          { t: "Оригинальные запчасти", d: "Ставим только проверенные комплектующие с гарантией производителя." },
          { t: "Официальный документ", d: "В талоне фиксируются модель, дата, список работ и срок гарантии." },
          { t: "Приоритетный выезд", d: "При повторном обращении мастер приезжает бесплатно в первую очередь." },
          { t: "Прозрачные цены", d: "Финальная стоимость согласовывается до начала ремонта и не растёт." },
        ]
      : [
          { t: "Оригінальні запчастини", d: "Ставимо лише перевірені комплектуючі з гарантією виробника." },
          { t: "Офіційний документ", d: "У талоні фіксуються модель, дата, список робіт і строк гарантії." },
          { t: "Пріоритетний виїзд", d: "При повторному зверненні майстер приїжджає безкоштовно в першу чергу." },
          { t: "Прозорі ціни", d: "Фінальна вартість узгоджується до початку ремонту і не зростає." },
        ];

  return (
    <section className="relative overflow-hidden bg-[#F9F8F6] py-20 px-6 md:px-10">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-[#0A44CA]">
              {lang === "ru" ? "Гарантия качества Elite Master" : "Гарантія якості Elite Master"}
            </p>
            <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-[#191B20] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[#4A4D52]">{subtitle}</p>

            <div className="mt-8 flex flex-wrap gap-2">
              {DEFAULT_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveId(cat.id)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                      isActive
                        ? "bg-[#0A44CA] text-white shadow-[0_8px_20px_rgba(10,68,202,0.28)]"
                        : "bg-white text-[#191B20] ring-1 ring-[#191B20]/10 hover:ring-[#0A44CA]/40"
                    }`}
                  >
                    {cat.label[lang]}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {benefits.map((b, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white p-5 ring-1 ring-[#191B20]/8 shadow-[0_8px_28px_rgba(0,0,0,0.04)]"
                >
                  <h3 className="text-[15px] font-bold text-[#191B20]">{b.t}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C5D60]">{b.d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <WarrantyCard
              block={{
                badge: { ua: "Офіційний сертифікат", ru: "Официальный сертификат" },
                title: activeCat.label,
                term: activeCat.term,
                parts: activeCat.parts,
                code: activeCat.code,
                note: {
                  ua: "Гарантійний талон видається одразу після перевірки техніки",
                  ru: "Гарантийный талон выдаётся сразу после проверки техники",
                },
              }}
              lang={lang}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
