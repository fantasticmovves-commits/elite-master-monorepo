"use client";

import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/site/Logo";
import { MENU, STR } from "@/i18n/index";
import { useLang } from "@/context/LangContext";
import { phoneToTel, useSettings } from "@/hooks/useSiteData";

export default function Footer() {
    const { lang, pick } = useLang();
    const settings = useSettings() || {};
    const districtItem = MENU.find((m) => m.link === "/remont");
    const serviceLinks = districtItem?.children || [];

    return (
        <footer className="border-t border-border bg-white" data-testid="site-footer">
            <div className="mx-auto max-w-[1200px] px-6 py-14 md:px-10 md:py-16">
                <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1.2fr]">
                    <div>
                        <Logo />
                        <p className="mt-5 max-w-xs text-[14.5px] leading-relaxed text-muted-foreground">
                            {pick(settings?.tagline) || "Сервіс побутової техніки у Києві"}
                        </p>
                        <p className="mt-6 text-[13px] text-muted-foreground">{pick(settings?.hours)}</p>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                            {STR.ourServices[lang]}
                        </p>
                        <ul className="mt-5 space-y-3">
                            {serviceLinks.map((l) => (
                                <li key={l.link}>
                                    <Link
                                        to={l.link}
                                        className="text-[14.5px] font-medium text-foreground/80 transition-colors hover:text-accent"
                                        data-testid={`footer-link-${l.link.replace(/\//g, "-").replace(/^-/, "")}`}
                                    >
                                        {pick(l.label)}
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link
                                    to="/blog"
                                    className="text-[14.5px] font-medium text-foreground/80 transition-colors hover:text-accent"
                                    data-testid="footer-link-blog"
                                >
                                    {pick(STR.blog)}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    to="/contacts"
                                    className="text-[14.5px] font-medium text-foreground/80 transition-colors hover:text-accent"
                                    data-testid="footer-link-contacts"
                                >
                                    {STR.contacts[lang]}
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                            {STR.contacts[lang]}
                        </p>
                        <ul className="mt-5 space-y-3 text-[14.5px]">
                            {(settings?.phones || []).map((phone) => (
                                <li key={phone} className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                                    <a
                                        href={phoneToTel(phone)}
                                        className="font-semibold hover:underline"
                                        data-testid={`footer-phone-${phone.replace(/\D/g, "")}`}
                                    >
                                        {phone}
                                    </a>
                                </li>
                            ))}
                            {settings?.email ? (
                                <li className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                                    <a href={`mailto:${settings.email}`} className="text-foreground/80 hover:text-accent" data-testid="footer-email">
                                        {settings.email}
                                    </a>
                                </li>
                            ) : null}
                            {settings?.address ? (
                                <li className="flex items-start gap-3 text-foreground/80">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                                    {pick(settings.address)}
                                </li>
                            ) : null}
                        </ul>
                    </div>
                </div>
                <div className="mt-14 flex flex-col gap-2 border-t border-border pt-6 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} Elite Master — сервіс побутової техніки, Київ</p>
                    <p>Ремонт пральних машин, холодильників, кондиціонерів, посудомийок</p>
                </div>
            </div>
        </footer>
    );
}
