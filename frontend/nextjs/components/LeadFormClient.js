"use client";

import { useState } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { API_BASE, SITE_STRINGS, phoneToTel, pickLang } from "@/lib/site-api";

const inputCls =
  "w-full rounded-xl border border-black/15 bg-white px-4 py-3.5 text-[15px] placeholder:text-[#5C5D60]/70 transition-colors focus:border-[#0A44CA] outline-none";

export function LeadForm({ lang = "ua", primaryPhone = "" }) {
  const [form, setForm] = useState({ name: "", phone: "", appliance: "", message: "" });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 7) {
      setFeedback({ type: "error", text: SITE_STRINGS.formRequired[lang] });
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed");
      setFeedback({ type: "success", text: SITE_STRINGS.formSuccess[lang] });
      setForm({ name: "", phone: "", appliance: "", message: "" });
    } catch {
      setFeedback({ type: "error", text: SITE_STRINGS.formError[lang] });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} id="zayavka" className="scroll-mt-28">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          className={inputCls}
          placeholder={SITE_STRINGS.formName[lang]}
          value={form.name}
          onChange={set("name")}
        />
        <input
          className={inputCls}
          placeholder={SITE_STRINGS.formPhone[lang]}
          type="tel"
          value={form.phone}
          onChange={set("phone")}
        />
        <select
          className={`${inputCls} sm:col-span-2 ${form.appliance ? "" : "text-[#5C5D60]/70"}`}
          value={form.appliance}
          onChange={set("appliance")}
        >
          <option value="">{SITE_STRINGS.formChoose[lang]}</option>
          {SITE_STRINGS.appliances.map((a) => (
            <option key={a.value} value={pickLang(a.label, lang)}>
              {pickLang(a.label, lang)}
            </option>
          ))}
        </select>
        <textarea
          className={`${inputCls} sm:col-span-2 min-h-[110px] resize-y`}
          placeholder={SITE_STRINGS.formMessage[lang]}
          value={form.message}
          onChange={set("message")}
        />
      </div>

      {feedback ? (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-[14px] font-medium ${
            feedback.type === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={sending}
          className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0A44CA] px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#0836A3] disabled:opacity-60"
        >
          {sending ? SITE_STRINGS.formSending[lang] : SITE_STRINGS.formSubmit[lang]}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>

        {primaryPhone ? (
          <a
            href={phoneToTel(primaryPhone)}
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#0A44CA] underline-offset-4 hover:underline"
          >
            <Phone className="h-4 w-4" />
            {primaryPhone}
          </a>
        ) : null}
      </div>
    </form>
  );
}

export function FormContainer({ title, text, lang = "ua", primaryPhone = "" }) {
  const perks = [SITE_STRINGS.freeVisit, SITE_STRINGS.noWeekends, SITE_STRINGS.warranty];
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10">
        <div className="overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.08)]">
          <div className="grid md:grid-cols-[1fr_1.2fr]">
            <div className="bg-[#0A44CA] p-8 md:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">
                Elite Master
              </p>
              <h2 className="mt-4 font-serif text-3xl font-medium leading-tight text-white md:text-4xl text-balance">
                {title}
              </h2>
              {text ? (
                <p className="mt-4 text-[15px] leading-relaxed text-white/75">{text}</p>
              ) : null}
              <ul className="mt-8 space-y-3 text-[14px] text-white/85">
                {perks.map((s, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="h-4 w-4 shrink-0" />
                    {s[lang]}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-8 md:p-12">
              <LeadForm lang={lang} primaryPhone={primaryPhone} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LeadForm;
