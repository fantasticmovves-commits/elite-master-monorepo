"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import Logo from "@/components/site/Logo";
import { MENU, STR } from "@/i18n/index";
import { useLang } from "@/context/LangContext";
import { phoneToTel, useSettings } from "@/hooks/useSiteData";
import { EASE } from "@/components/site/Reveal";
import MenuIcon from "@/components/site/MenuIcons";
import CustomMenuRenderer, { useCustomMenu } from "@/components/site/CustomMenuRenderer";

function LangSwitch() {
    const { lang, setLang } = useLang();
    return (
        <div className="flex items-center rounded-full border border-border bg-white p-1" data-testid="lang-switch">
            {["ua", "ru"].map((l) => (
                <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                        lang === l ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground"
                    }`}
                    data-testid={`lang-option-${l}`}
                >
                    {STR.langLabel[l]}
                </button>
            ))}
        </div>
    );
}

function NavItem({ item, isMobile = false, closeMenu }) {
    const { pick } = useLang();
    const [open, setOpen] = useState(false);
    const hasChildren = (item.children || []).length > 0;
    const testSlug = item.link.replace(/\//g, "-").replace(/^-/, "") || "home";

    if (!hasChildren) {
        if (isMobile) {
            return (
                <Link
                    to={item.link}
                    onClick={closeMenu}
                    className="flex items-center justify-between border-b border-border py-4 font-serif text-[28px] tracking-tight"
                    data-testid={`mobile-nav-link-${testSlug}`}
                >
                    {pick(item.label)}
                    <ArrowUpRight className="h-5 w-5 text-accent" aria-hidden="true" />
                </Link>
            );
        }
        return (
            <Link
                to={item.link}
                className="whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent"
                data-testid={`nav-link-${testSlug}`}
            >
                {pick(item.label)}
            </Link>
        );
    }

    if (isMobile) {
        return (
            <div className="border-b border-border">
                <button
                    onClick={() => setOpen(!open)}
                    className="flex w-full items-center justify-between py-4 font-serif text-[28px] tracking-tight"
                    data-testid={`mobile-nav-toggle-${testSlug}`}
                    aria-expanded={open}
                >
                    {pick(item.label)}
                    <ChevronDown className={`h-5 w-5 text-accent transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <AnimatePresence initial={false}>
                    {open ? (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: EASE }}
                            className="overflow-hidden"
                        >
                            <div className="pb-4 pl-2">
                                <Link
                                    to={item.link}
                                    onClick={closeMenu}
                                    className="block py-2 text-[16px] font-semibold text-accent"
                                    data-testid={`mobile-nav-link-${testSlug}`}
                                >
                                    {pick(item.label)} →
                                </Link>
                                {item.children.map((c) => (
                                    <Link
                                        key={c.link}
                                        to={c.link}
                                        onClick={closeMenu}
                                        className="block py-2 text-[16px] text-foreground/75"
                                        data-testid={`mobile-nav-sublink-${c.link.replace(/\//g, "-").replace(/^-/, "")}`}
                                    >
                                        {pick(c.label)}
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div
            className="relative"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            data-testid={`nav-group-${testSlug}`}
        >
            <Link
                to={item.link}
                onClick={(e) => {
                    if (window.matchMedia("(hover: none)").matches && !open) {
                        e.preventDefault();
                        setOpen(true);
                    }
                }}
                className="flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent"
                aria-expanded={open}
                data-testid={`nav-link-${testSlug}`}
            >
                {pick(item.label)}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </Link>
            <AnimatePresence>
                {open ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: EASE }}
                        className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3"
                        data-testid={`nav-dropdown-${testSlug}`}
                    >
                        <div className="w-72 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-[0_24px_64px_rgba(0,0,0,0.12)]">
                            {item.children.map((c, i) => (
                                <motion.div
                                    key={c.link}
                                    initial={{ opacity: 0, x: -6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.04 * i, duration: 0.25, ease: EASE }}
                                >
                                    <Link
                                        to={c.link}
                                        className="group flex items-center justify-between rounded-xl px-4 py-3 text-[14px] font-medium text-foreground/80 transition-colors hover:bg-accent-soft hover:text-accent"
                                        data-testid={`nav-sublink-${c.link.replace(/\//g, "-").replace(/^-/, "")}`}
                                    >
                                        {pick(c.label)}
                                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                                        <MenuIcon link={c.link} />
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}

export default function Header() {
    const { pick } = useLang();
    const settings = useSettings();
    const customHeaderMenu = useCustomMenu("header");
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const phone = settings?.phones?.[0] || "";

    return (
        <>
            <header
                className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
                    scrolled ? "border-border bg-background/85 backdrop-blur-xl" : "border-transparent bg-background/60 backdrop-blur-md"
                }`}
                data-testid="site-header"
            >
                <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-6 md:px-10">
                    <Link to="/" aria-label="Elite Master — на головну" data-testid="header-logo-link">
                        <Logo />
                    </Link>
                    <nav className="hidden items-center gap-5 lg:flex xl:gap-6" data-testid="header-nav">
                        {customHeaderMenu ? (
                            <CustomMenuRenderer zone="header" />
                        ) : (
                            MENU.map((item) => <NavItem key={item.link} item={item} />)
                        )}
                    </nav>
                    <div className="hidden items-center gap-3 lg:flex">
                        <LangSwitch />
                        {phone ? (
                            <a
                                href={phoneToTel(phone)}
                                className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover"
                                data-testid="header-phone-button"
                            >
                                <Phone className="h-4 w-4" aria-hidden="true" />
                                {phone}
                            </a>
                        ) : null}
                    </div>
                    <button
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white lg:hidden"
                        onClick={() => setOpen(true)}
                        aria-label={STR.menu.ua}
                        data-testid="mobile-menu-open-button"
                    >
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
            </header>

            <AnimatePresence>
                {open ? (
                    <motion.div
                        className="fixed inset-0 z-[60] overflow-y-auto bg-background lg:hidden"
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        data-testid="mobile-menu"
                    >
                        <div className="flex h-[76px] items-center justify-between px-6">
                            <Logo />
                            <button
                                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white"
                                onClick={() => setOpen(false)}
                                aria-label={STR.close.ua}
                                data-testid="mobile-menu-close-button"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                        <nav className="mt-4 flex flex-col px-6 pb-40" data-testid="mobile-nav">
                            {customHeaderMenu ? (
                                <CustomMenuRenderer zone="header" mobile closeMenu={() => setOpen(false)} />
                            ) : (
                                MENU.map((item, i) => (
                                    <motion.div
                                        key={item.link}
                                        initial={{ opacity: 0, y: 24 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.05 * i + 0.08, duration: 0.5, ease: EASE }}
                                    >
                                        <NavItem item={item} isMobile closeMenu={() => setOpen(false)} />
                                    </motion.div>
                                ))
                            )}
                        </nav>
                        <div className="fixed inset-x-6 bottom-8 flex flex-col gap-4">
                            {phone ? (
                                <a
                                    href={phoneToTel(phone)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 text-[16px] font-semibold text-white"
                                    data-testid="mobile-menu-phone-button"
                                >
                                    <Phone className="h-4 w-4" aria-hidden="true" />
                                    {phone}
                                </a>
                            ) : null}
                            <LangSwitch />
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </>
    );
}
