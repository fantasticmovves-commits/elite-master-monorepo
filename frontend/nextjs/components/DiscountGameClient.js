"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, Gift, Sparkles, Timer, Zap } from "lucide-react";

const COPY = {
  ua: {
    eyebrow: "ІНТЕРАКТИВНИЙ БОНУС",
    title: "Твоя знижка на ремонт",
    subtitle:
      "Обери свій сценарій або злови бонус за 5 секунд — отримай персональну знижку на роботу майстра в Києві та застосуй її в заявці.",
    roundsLabel: "Спроб у раунді",
    timerLabel: "Таймер раунду",
    bestBonus: "Твій бонус",
    startBtn: "Запустити гру",
    restartBtn: "Зіграти ще раз",
    applyBtn: "Застосувати знижку до заявки",
    copyCode: "Скопіювати код",
    copied: "Скопійовано",
    promoPrefix: "ELITE",
    roundOver: "Раунд завершено! Твій гарантований бонус зафіксовано.",
    hint: "Тисни на картки з вищою знижкою або лови турбо-імпульс, поки активний таймер.",
    perks: [
      "Діє на ремонт пральних машин, холодильників, кондиціонерів та посудомийок",
      "Сумується з безкоштовним виїздом майстра у разі ремонту",
      "Промокод автоматично підставиться у форму замовлення",
    ],
    cards: [
      { id: "c1", label: "Швидкий старт", discount: 5, tag: "+5%" },
      { id: "c2", label: "Точна діагностика", discount: 10, tag: "+10%" },
      { id: "c3", label: "Майстер вдома", discount: 15, tag: "+15%" },
      { id: "c4", label: "Турбо-бонус", discount: 20, tag: "+20%" },
    ],
  },
  ru: {
    eyebrow: "ИНТЕРАКТИВНЫЙ БОНУС",
    title: "Твоя скидка на ремонт",
    subtitle:
      "Выбери свой бонус или поймай импульс за 5 секунд — получи персональную скидку на работу мастера в Киеве и примени её в заявке.",
    roundsLabel: "Попыток в раунде",
    timerLabel: "Таймер раунда",
    bestBonus: "Твой бонус",
    startBtn: "Запустить игру",
    restartBtn: "Сыграть ещё раз",
    applyBtn: "Применить скидку к заявке",
    copyCode: "Скопировать код",
    copied: "Скопировано",
    promoPrefix: "ELITE",
    roundOver: "Раунд завершён! Твой бонус зафиксирован.",
    hint: "Нажимай на карточки со скидкой, пока идёт таймер, чтобы собрать максимум.",
    perks: [
      "Действует на ремонт стиральных машин, холодильников, кондиционеров и посудомоек",
      "Сочетается с бесплатным выездом мастера при выполнении ремонта",
      "Промокод автоматически подставится в форму заявки",
    ],
    cards: [
      { id: "c1", label: "Быстрый старт", discount: 5, tag: "+5%" },
      { id: "c2", label: "Точная диагностика", discount: 10, tag: "+10%" },
      { id: "c3", label: "Мастер на дому", discount: 15, tag: "+15%" },
      { id: "c4", label: "Турбо-бонус", discount: 20, tag: "+20%" },
    ],
  },
};

export default function DiscountGameClient({ lang = "ua" }) {
  const t = COPY[lang] || COPY.ua;
  const [active, setActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5.0);
  const [attemptsLeft, setAttemptsLeft] = useState(3);
  const [bonus, setBonus] = useState(10);
  const [activeSlot, setActiveSlot] = useState(3);
  const [copied, setCopied] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const stepMs = 100;
    intervalRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, Number((prev - 0.1).toFixed(1)));
        if (next <= 0) {
          window.clearInterval(intervalRef.current);
          setActive(false);
          setFinished(true);
          return 0;
        }
        return next;
      });
      setActiveSlot((s) => (s + 1) % t.cards.length);
    }, stepMs);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [active, t.cards.length]);

  const startGame = () => {
    setCopied(false);
    setFinished(false);
    setTimeLeft(5.0);
    setAttemptsLeft(3);
    setBonus(5);
    setActive(true);
  };

  const pickCard = (card, idx) => {
    if (!active || attemptsLeft <= 0) return;
    setActiveSlot(idx);
    setBonus((prev) => Math.min(20, Math.max(prev, card.discount)));
    const nextAttempts = attemptsLeft - 1;
    setAttemptsLeft(nextAttempts);
    if (nextAttempts <= 0) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      setActive(false);
      setFinished(true);
    }
  };

  const promoCode = `${t.promoPrefix}${bonus}`;

  const copyPromo = async () => {
    try {
      await navigator.clipboard.writeText(promoCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const applyToForm = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("em:discount-selected", {
          detail: { discount: bonus, promoCode },
        })
      );
      try {
        window.sessionStorage.setItem("em_promo_code", promoCode);
        window.sessionStorage.setItem("em_discount_pct", String(bonus));
      } catch {
        // ignore storage errors
      }
    }
    const target =
      document.querySelector("#zayavka") ||
      document.querySelector('[data-testid="lead-form"]') ||
      document.querySelector("form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const progressPct = Math.min(100, Math.max(0, (timeLeft / 5) * 100));

  return (
    <section
      id="discount-game"
      data-testid="discount-game-section"
      className="em-discount-section relative py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-6 md:px-10">
        <div className="em-discount-card relative overflow-hidden rounded-[28px] border border-[#0A44CA]/15 bg-white p-7 shadow-[0_24px_70px_rgba(15,23,42,0.08)] sm:p-10 lg:p-12">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
            style={{ background: "radial-gradient(circle, #06b6d4, #2563eb)" }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full opacity-15 blur-3xl"
            style={{ background: "radial-gradient(circle, #0A44CA, #06b6d4)" }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0A44CA]">
                {t.eyebrow}
              </p>

              <h2 className="mt-3 font-serif text-[34px] font-medium leading-[1.08] tracking-tight text-[#191B20] sm:text-[44px]">
                {t.title}
              </h2>

              <p className="mt-4 max-w-[520px] text-[15px] leading-[1.65] text-[#5C5D60]">
                {t.subtitle}
              </p>

              <ul className="mt-6 space-y-2.5">
                {t.perks.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[13.5px] font-medium text-[#191B20]/85"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0A44CA]/10 text-[#0A44CA]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                {!active ? (
                  <button
                    type="button"
                    onClick={startGame}
                    data-testid="discount-start-btn"
                    className="em-call inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-[14.5px] font-semibold text-white"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{finished ? t.restartBtn : t.startBtn}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={applyToForm}
                  data-testid="discount-apply-btn"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#0A44CA]/25 bg-[#EEF3FF]/70 px-6 py-3.5 text-[14px] font-semibold text-[#0A44CA] transition-all hover:border-[#0A44CA] hover:bg-[#0A44CA] hover:text-white"
                >
                  <span>
                    {t.applyBtn} (-{bonus}%)
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            <div className="em-discount-board rounded-[22px] border border-black/8 bg-[#F9F8F6] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#191B20] shadow-xs">
                  <Timer className="h-4 w-4 text-[#0A44CA]" />
                  <span>{t.timerLabel}:</span>
                  <span className="font-mono text-[#0A44CA]">{timeLeft.toFixed(1)}s</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#191B20] shadow-xs">
                  <Zap className="h-4 w-4 text-[#06b6d4]" />
                  <span>{t.roundsLabel}:</span>
                  <span className="font-mono text-[#0A44CA]">{attemptsLeft}</span>
                </div>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/8">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${progressPct}%`,
                    background: "linear-gradient(90deg, #2563eb 0%, #06b6d4 100%)",
                  }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {t.cards.map((card, idx) => {
                  const isHighlighted = active && activeSlot === idx;
                  const isSelected = bonus >= card.discount;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={!active}
                      onClick={() => pickCard(card, idx)}
                      data-testid={`discount-card-${card.discount}`}
                      className={`group relative flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                        isHighlighted
                          ? "scale-[1.02] border-[#06b6d4] bg-white shadow-[0_12px_28px_rgba(6,182,212,0.22)]"
                          : isSelected
                          ? "border-[#0A44CA]/35 bg-white shadow-xs"
                          : "border-black/8 bg-white/80 hover:border-[#0A44CA]/40"
                      } ${!active ? "cursor-default" : "cursor-pointer active:scale-95"}`}
                    >
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                        style={{
                          background: "linear-gradient(110deg, #2563eb 0%, #06b6d4 100%)",
                        }}
                      >
                        {card.tag}
                      </span>
                      <span className="mt-3 text-[13.5px] font-semibold text-[#191B20]">
                        {card.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0A44CA]/15 bg-white px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A44CA] text-white shadow-[0_8px_20px_rgba(10,68,202,0.28)]">
                    <Gift className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-[11.5px] font-medium text-[#5C5D60]">{t.bestBonus}</div>
                    <div className="text-[18px] font-bold text-[#191B20]">
                      -{bonus}%{" "}
                      <span className="ml-1.5 rounded-md bg-[#EEF3FF] px-2 py-0.5 font-mono text-[12px] font-semibold text-[#0A44CA]">
                        {promoCode}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={copyPromo}
                  data-testid="discount-copy-btn"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-black/10 bg-[#F9F8F6] px-3.5 py-2 text-[12.5px] font-semibold text-[#191B20] transition-colors hover:border-[#0A44CA] hover:text-[#0A44CA]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.copyCode}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-[12px] leading-relaxed text-[#5C5D60]">
                {finished ? t.roundOver : t.hint}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
