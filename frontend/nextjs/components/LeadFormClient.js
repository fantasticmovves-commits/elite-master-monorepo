"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { phoneToTel, pickLang } from "@/lib/site-api";

const APPLIANCE_OPTIONS = [
  { ua: "Пральна машина", ru: "Стиральная машина" },
  { ua: "Холодильник", ru: "Холодильник" },
  { ua: "Кондиціонер", ru: "Кондиционер" },
  { ua: "Посудомийна машина", ru: "Посудомоечная машина" },
  { ua: "Інше", ru: "Другое" },
];

export function FormContainer({
  title = "",
  text = "",
  lang = "ua",
  primaryPhone = "(097) 463 99 00",
}) {
  const isRu = lang === "ru";
  const defaultTitle = isRu
    ? "Оставьте заявку — и мастер уже сегодня у вас"
    : "Залиште заявку — і майстер уже сьогодні у вас";
  const defaultText = isRu
    ? "Перезвоним в течение 15 минут, уточним модель техники и ориентировочную стоимость ремонта."
    : "Передзвонимо протягом 15 хвилин, уточнимо модель техніки та орієнтовну вартість ремонту.";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [appliance, setAppliance] = useState("");
  const [comment, setComment] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    try {
      const saved =
        window.sessionStorage?.getItem("em_discount_code") ||
        window.localStorage?.getItem("em_discount_code") ||
        "";
      if (saved) setPromoCode(saved);
    } catch {
      // ignore storage errors
    }

    const onDiscount = (e) => {
      const code = e?.detail?.code || "";
      if (code) setPromoCode(code);
    };
    window.addEventListener("em:discount-applied", onDiscount);
    return () => window.removeEventListener("em:discount-applied", onDiscount);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) {
      setFeedback({
        type: "error",
        text: isRu
          ? "Введите корректный номер телефона."
          : "Введіть коректний номер телефону.",
      });
      return;
    }

    setSending(true);
    try {
      const fullComment = [
        comment.trim(),
        promoCode ? `Промокод: ${promoCode}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const payload = {
        name: name.trim() || (isRu ? "Клиент с сайта" : "Клієнт із сайту"),
        phone: phone.trim(),
        appliance: appliance || (isRu ? "Не указано" : "Не вказано"),
        device: appliance || "",
        comment: fullComment,
        message: fullComment,
        source: typeof window !== "undefined" ? window.location.pathname : "/",
        lang,
      };

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setFeedback({
        type: "success",
        text: isRu
          ? "Заявка принята! Перезвоним вам в течение 15 минут."
          : "Заявку прийнято! Передзвонимо вам протягом 15 хвилин.",
      });
      setName("");
      setPhone("");
      setAppliance("");
      setComment("");
    } catch {
      setFeedback({
        type: "error",
        text: isRu
          ? "Не удалось отправить. Позвоните нам, пожалуйста."
          : "Не вдалося надіслати. Зателефонуйте нам, будь ласка.",
      });
    } finally {
      setSending(false);
    }
  };

  const resolvedTitle = pickLang(title, lang) || defaultTitle;
  const resolvedText = pickLang(text, lang) || defaultText;
  const telHref = phoneToTel(primaryPhone) || "tel:+380974639900";

  const perks = isRu
    ? [
        "Выезд по Киеву за 2 часа",
        "Без выходных, 9:00–20:00",
        "Гарантия до 12 месяцев",
      ]
    : [
        "Виїзд по Києву за 2 години",
        "Без вихідних, 9:00–20:00",
        "Гарантія до 12 місяців",
      ];

  return (
    <section id="zayavka" className="py-14 md:py-20">
      <div className="mx-auto max-w-[1160px] px-6 md:px-10">
        <div className="overflow-hidden rounded-[28px] border border-black/8 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.08)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
          <div className="flex flex-col justify-between bg-[#0A44CA] p-8 text-white sm:p-10 lg:p-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">
                ELITE MASTER
              </p>
              <h2 className="mt-4 font-serif text-[34px] font-medium leading-[1.1] tracking-tight sm:text-[40px]">
                {resolvedTitle}
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-white/85">
                {resolvedText}
              </p>
            </div>

            <ul className="mt-8 space-y-2.5 text-[13.5px] font-medium text-white/95">
              {perks.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-white" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-8 sm:p-10 lg:p-12">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isRu ? "Ваше имя" : "Ваше ім'я"}
                  className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] placeholder:text-[#5C5D60]/70 outline-none transition-colors focus:border-[#0A44CA]"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={isRu ? "Телефон *" : "Телефон *"}
                  className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] placeholder:text-[#5C5D60]/70 outline-none transition-colors focus:border-[#0A44CA]"
                />
              </div>

              <select
                value={appliance}
                onChange={(e) => setAppliance(e.target.value)}
                aria-label={isRu ? "Выберите технику" : "Оберіть техніку"}
                className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] outline-none transition-colors focus:border-[#0A44CA]"
              >
                <option value="">
                  {isRu ? "Выберите технику" : "Оберіть техніку"}
                </option>
                {APPLIANCE_OPTIONS.map((opt) => {
                  const label = opt[lang] || opt.ua;
                  return (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  isRu
                    ? "Опишите неисправность или модель (необязательно)"
                    : "Опишіть несправність або модель (необов'язково)"
                }
                className="min-h-[112px] w-full resize-y rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] placeholder:text-[#5C5D60]/70 outline-none transition-colors focus:border-[#0A44CA]"
              />

              {promoCode ? (
                <div className="inline-flex items-center gap-2 rounded-lg bg-[#EEF3FF] px-3 py-1.5 text-[12.5px] font-semibold text-[#0A44CA]">
                  <span>
                    {isRu ? "Применен промокод:" : "Застосовано промокод:"}{" "}
                    {promoCode}
                  </span>
                </div>
              ) : null}

              {feedback ? (
                <div
                  className={`rounded-xl px-4 py-3 text-[13.5px] font-medium ${
                    feedback.type === "success"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.text}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#0A44CA] px-7 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_rgba(10,68,202,0.28)] transition-all hover:bg-[#0836A3] disabled:opacity-60"
                >
                  <span>
                    {sending
                      ? isRu
                        ? "Отправка..."
                        : "Надсилання..."
                      : isRu
                        ? "Отправить заявку"
                        : "Надіслати заявку"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0A44CA] transition-colors hover:text-[#0836A3]"
                >
                  <Phone className="h-4 w-4" />
                  <span>{primaryPhone}</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FormContainer;
