"use client";

import { useEffect, useState } from "react";
import { Snowflake, Sparkles, X } from "lucide-react";
import { pickLang } from "@/lib/site-api";

const POOL = [4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 10];
const STORAGE_KEY = "em_discount";

export default function DiscountGameClient({ lang = "ua" }) {
  const [discount, setDiscount] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY));
      if (saved >= 4 && saved <= 10) setDiscount(saved);
    } catch {}
  }, []);

  const roll = () => {
    const val = discount ?? POOL[Math.floor(Math.random() * POOL.length)];
    setDiscount(val);
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch {}
    setOpen(true);
  };

  const claim = () => {
    setOpen(false);
    const el = document.querySelector("#zayavka");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const tierLabel =
    (discount ?? 4) >= 9
      ? { ua: "Золота записка", ru: "Золотая записка" }
      : (discount ?? 4) >= 7
      ? { ua: "Срібна записка", ru: "Серебряная записка" }
      : { ua: "Бронзова записка", ru: "Бронзовая записка" };

  return (
    <section className="py-14 md:py-20">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-6 md:px-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
          <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
          {pickLang({ ua: "Гра для клієнтів", ru: "Игра для клиентов" }, lang)}
        </p>

        <button
          type="button"
          onClick={roll}
          className="relative mt-5 inline-flex items-center gap-3 rounded-full border border-white/70 px-10 py-5 text-lg font-bold text-white shadow-[0_16px_44px_rgba(10,68,202,0.38)] transition-transform hover:scale-105"
          style={{
            background: "linear-gradient(135deg,#38BDF8 0%,#0A44CA 70%,#0836A3 100%)",
          }}
        >
          <Snowflake className="h-6 w-6" />
          {discount
            ? `${pickLang({ ua: "Твоя знижка", ru: "Твоя скидка" }, lang)} −${discount}%`
            : pickLang({ ua: "Твоя знижка", ru: "Твоя скидка" }, lang)}
        </button>

        <p className="mt-4 text-[13px] text-[#5C5D60]">
          {pickLang(
            {
              ua: "Натисніть — дізнайтесь свою персональну знижку від 4% до 10%",
              ru: "Нажмите — узнайте свою персональную скидку от 4% до 10%",
            },
            lang
          )}
        </p>
      </div>

      {open && discount ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#14161A]/70 p-6 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-amber-100 to-amber-200 p-8 text-center text-[#3B1D08] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.25em]">
              {pickLang(tierLabel, lang)}
            </p>
            <p className="mt-3 font-serif text-6xl font-semibold leading-none">−{discount}%</p>
            <p className="mt-3 text-[15px] font-semibold">
              {pickLang({ ua: "на ремонт техніки", ru: "на ремонт техники" }, lang)}
            </p>
            <p className="mx-auto mt-3 inline-block rounded-lg border border-current/30 bg-white/40 px-3 py-1 font-mono text-[13px] font-bold tracking-widest">
              ELITE-{discount}
            </p>
            <p className="mt-3 text-[12px] opacity-80">
              {pickLang(
                {
                  ua: "Назвіть промокод майстру або вкажіть його в заявці",
                  ru: "Назовите промокод мастеру или укажите его в заявке",
                },
                lang
              )}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={claim}
                className="w-full rounded-full bg-[#0A44CA] px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-[#0836A3]"
              >
                {pickLang({ ua: "Отримати знижку", ru: "Получить скидку" }, lang)}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[13px] font-semibold opacity-75 hover:opacity-100"
              >
                <X className="h-4 w-4" />
                {pickLang({ ua: "Закрити", ru: "Закрыть" }, lang)}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
