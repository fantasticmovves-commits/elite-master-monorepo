"use client";

import { useState } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { STR } from "@/i18n/index";
import { useLang } from "@/context/LangContext";
import { phoneToTel, useSettings } from "@/hooks/useSiteData";

const inputCls =
    "w-full rounded-xl border border-input bg-white px-4 py-3.5 text-[15px] placeholder:text-muted-foreground/70 transition-colors focus:border-accent";

export function LeadForm() {
    const { lang, pick } = useLang();
    const settings = useSettings();
    const [form, setForm] = useState({ name: "", phone: "", appliance: "", message: "" });
    const [sending, setSending] = useState(false);

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 7) {
            toast.error(STR.formRequired[lang]);
            return;
        }
        setSending(true);
        try {
            await api.post("/leads", form);
            toast.success(STR.formSuccess[lang]);
            setForm({ name: "", phone: "", appliance: "", message: "" });
        } catch {
            toast.error(STR.formError[lang]);
        } finally {
            setSending(false);
        }
    };

    return (
        <form onSubmit={submit} id="zayavka" className="scroll-mt-28" data-testid="lead-form">
            <div className="grid gap-4 sm:grid-cols-2">
                <input
                    className={inputCls}
                    placeholder={STR.formName[lang]}
                    value={form.name}
                    onChange={set("name")}
                    data-testid="lead-name-input"
                />
                <input
                    className={inputCls}
                    placeholder={STR.formPhone[lang]}
                    type="tel"
                    value={form.phone}
                    onChange={set("phone")}
                    data-testid="lead-phone-input"
                />
                <select
                    className={`${inputCls} sm:col-span-2 ${form.appliance ? "" : "text-muted-foreground/70"}`}
                    value={form.appliance}
                    onChange={set("appliance")}
                    data-testid="lead-appliance-select"
                >
                    <option value="">{STR.formChoose[lang]}</option>
                    {STR.appliances.map((a) => (
                        <option key={a.value} value={pick(a.label)}>
                            {pick(a.label)}
                        </option>
                    ))}
                </select>
                <textarea
                    className={`${inputCls} sm:col-span-2 min-h-[110px] resize-y`}
                    placeholder={STR.formMessage[lang]}
                    value={form.message}
                    onChange={set("message")}
                    data-testid="lead-message-textarea"
                />
            </div>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <button
                    type="submit"
                    disabled={sending}
                    className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-accent px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                    data-testid="lead-submit-button"
                >
                    {sending ? STR.formSending[lang] : STR.formSubmit[lang]}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </button>
                {settings?.phones?.[0] ? (
                    <a
                        href={phoneToTel(settings.phones[0])}
                        className="inline-flex items-center gap-2 text-[15px] font-semibold text-accent underline-offset-4 hover:underline"
                        data-testid="lead-call-link"
                    >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {settings.phones[0]}
                    </a>
                ) : null}
            </div>
        </form>
    );
}

export function FormContainer({ title, text }) {
    const { lang } = useLang();
    return (
        <section className="py-16 md:py-24">
            <div className="mx-auto max-w-[1200px] px-6 md:px-10">
                <div className="overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgba(0,0,0,0.08)]">
                    <div className="grid md:grid-cols-[1fr_1.2fr]">
                        <div className="bg-accent p-8 md:p-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">Elite Master</p>
                            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight text-white md:text-4xl text-balance" data-testid="form-block-title">
                                {title}
                            </h2>
                            <p className="mt-4 text-[15px] leading-relaxed text-white/75">{text}</p>
                            <ul className="mt-8 space-y-3 text-[14px] text-white/85">
                                {[STR.freeVisit, STR.noWeekends, STR.warranty].map((s, i) => (
                                    <li key={i} className="flex items-center gap-3">
                                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        {s[lang]}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="p-8 md:p-12">
                            <LeadForm />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
