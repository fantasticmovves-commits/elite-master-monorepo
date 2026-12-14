"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { API_BASE, SITE_STRINGS, pickLang } from "@/lib/site-api";

export default function ReviewFormClient({ block = {}, lang = "ua" }) {
  const [form, setForm] = useState({ name: "", rating: "", text: "" });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (form.name.trim().length < 2 || form.text.trim().length < 10) {
      setFeedback({ type: "error", text: SITE_STRINGS.reviewRequired[lang] });
      return;
    }
    setSending(true);
    try {
      const payload = {
        name: form.name.trim(),
        text: form.text.trim(),
        ...(form.rating ? { rating: Number(form.rating) } : {}),
      };
      const res = await fetch(`${API_BASE}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      setFeedback({ type: "success", text: SITE_STRINGS.reviewSuccess[lang] });
      setForm({ name: "", rating: "", text: "" });
    } catch {
      setFeedback({ type: "error", text: SITE_STRINGS.reviewError[lang] });
    } finally {
      setSending(false);
    }
  };

  const title = pickLang(block.title, lang);
  const text = pickLang(block.text, lang);

  return (
    <section className="pt-[118px] pb-12 md:pt-[142px] md:pb-16">
      <div className="mx-auto max-w-[680px] px-6 md:px-10">
        {title ? (
          <h1 className="font-serif text-[38px] font-medium leading-[1.08] tracking-tight text-[#191B20] sm:text-[46px] text-balance">
            {title}
          </h1>
        ) : null}

        <div className="mt-8 rounded-[26px] border border-black/8 bg-white p-7 shadow-[0_24px_64px_rgba(15,23,42,0.07)] sm:p-9">
          {text ? (
            <p className="text-[14.5px] leading-relaxed text-[#5C5D60]">{text}</p>
          ) : null}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder={SITE_STRINGS.reviewName[lang]}
                value={form.name}
                onChange={set("name")}
                className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] placeholder:text-[#5C5D60]/70 transition-colors focus:border-[#0A44CA] outline-none"
              />

              <select
                aria-label={SITE_STRINGS.reviewRating[lang]}
                value={form.rating}
                onChange={set("rating")}
                className="w-full rounded-xl border border-2 border-[#0A44CA] bg-white px-4 py-3 text-[14.5px] text-[#191B20] transition-colors focus:border-[#0836A3] outline-none"
              >
                <option value="">{SITE_STRINGS.reviewNoRating[lang]}</option>
                <option value="5">★★★★★ (5)</option>
                <option value="4">★★★★☆ (4)</option>
                <option value="3">★★★☆☆ (3)</option>
                <option value="2">★★☆☆☆ (2)</option>
                <option value="1">★☆☆☆☆ (1)</option>
              </select>
            </div>

            <textarea
              placeholder={SITE_STRINGS.reviewText[lang]}
              value={form.text}
              onChange={set("text")}
              className="min-h-[128px] w-full resize-y rounded-xl border border-black/15 bg-white px-4 py-3 text-[14.5px] text-[#191B20] placeholder:text-[#5C5D60]/70 transition-colors focus:border-[#0A44CA] outline-none"
            />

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

            <div className="pt-2">
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#0A44CA] px-7 py-3.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(10,68,202,0.28)] transition-all hover:bg-[#0836A3] disabled:opacity-60"
              >
                {sending ? SITE_STRINGS.reviewSending[lang] : SITE_STRINGS.reviewSubmit[lang]}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
