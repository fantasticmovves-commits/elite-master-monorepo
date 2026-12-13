"use client";

import { useState } from "react";
import { API_BASE } from "@/lib/site-api";

export default function LeadFormClient({ lang = "ua" }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [appliance, setAppliance] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const isRu = lang === "ru";

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch(`${API_BASE}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, appliance, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || (isRu ? "Ошибка отправки" : "Помилка надсилання"));
      }
      setStatus("success");
      setName("");
      setPhone("");
      setAppliance("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || (isRu ? "Попробуйте ещё раз" : "Спробуйте ще раз"));
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-emerald-700/20 bg-emerald-50 p-6 text-emerald-950">
        <div className="text-base font-semibold">
          {isRu ? "Заявка принята!" : "Заявку прийнято!"}
        </div>
        <p className="mt-1 text-sm opacity-85">
          {isRu
            ? "Менеджер свяжется с вами в ближайшее время и уточнит детали."
            : "Менеджер зв’яжеться з вами найближчим часом та уточнить деталі."}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 rounded-full bg-[#1C1D20] px-4 py-2 text-xs font-medium text-white"
        >
          {isRu ? "Отправить ещё одну" : "Надіслати ще одну"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="block text-xs font-medium text-[#5C5D60] mb-1">
          {isRu ? "Ваше имя *" : "Ваше ім’я *"}
        </label>
        <input
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={isRu ? "Например, Александр" : "Наприклад, Олександр"}
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1C1D20]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C5D60] mb-1">
          {isRu ? "Телефон *" : "Телефон *"}
        </label>
        <input
          type="tel"
          required
          minLength={7}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+380 (__) ___ __ __"
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1C1D20]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C5D60] mb-1">
          {isRu ? "Техника" : "Техніка"}
        </label>
        <input
          type="text"
          value={appliance}
          onChange={(e) => setAppliance(e.target.value)}
          placeholder={isRu ? "Стиральная машина, холодильник..." : "Пральна машина, холодильник..."}
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1C1D20]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#5C5D60] mb-1">
          {isRu ? "Описание поломки" : "Опис поломки"}
        </label>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={isRu ? "Не греет воду, шумит..." : "Не гріє воду, шумить..."}
          className="w-full rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#1C1D20]"
        />
      </div>

      {status === "error" ? (
        <div className="sm:col-span-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      ) : null}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-full bg-[#1C1D20] px-6 py-3 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 transition"
        >
          {status === "submitting"
            ? isRu
              ? "Отправляем..."
              : "Надсилаємо..."
            : isRu
            ? "Вызвать мастера"
            : "Викликати майстра"}
        </button>
      </div>
    </form>
  );
}
