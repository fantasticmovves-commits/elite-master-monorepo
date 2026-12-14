"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronDown,
    Cloud,
    Home,
    Info,
    LayoutGrid,
    Mail,
    Sparkles,
    Wrench,
} from "lucide-react";
import { useLang } from "@/context/LangContext";
import { useSettings } from "@/hooks/useSiteData";
import { EASE } from "@/components/site/Reveal";

/** Стиль glassmorphism як на референсі Lightweight Spatial Design */
const glassPanel =
    "border border-white/50 bg-white/35 shadow-[0_8px_32px_rgba(31,38,135,0.12)] backdrop-blur-xl backdrop-saturate-150";
const glassPanelStrong =
    "border border-white/60 bg-white/45 shadow-[0_12px_40px_rgba(31,38,135,0.14)] backdrop-blur-2xl backdrop-saturate-150";
const glassItem =
    "rounded-full px-3.5 py-2 text-[13.5px] font-medium text-slate-700/90 transition-all duration-200 hover:bg-white/50 hover:text-slate-900";
const glassItemActive = "bg-white/55 text-slate-900 shadow-sm";

function isExternal(link = "") {
    return /^https?:\/\//i.test(link);
}

function guessIcon(item) {
    const s = `${item?.link || ""} ${item?.label?.ua || ""} ${item?.label?.ru || ""}`.toLowerCase();
    if (s.includes("contact") || s.includes("контакт")) return Mail;
    if (s.includes("blog") || s.includes("блог")) return Cloud;
    if (s.includes("remont") || s.includes("ремонт") || s.includes("service")) return Wrench;
    if (s.includes("about") || s.includes("про нас") || s.includes("о нас")) return Info;
    if (s === "/" || s.includes("home") || s.includes("головн")) return Home;
    if ((item.children || []).length) return LayoutGrid;
    return Sparkles;
}

function MenuLink({ item, className, onClick, children }) {
    const { pick } = useLang();
    const label = children ?? pick(item.label);
    const link = item.link || "/";
    if (isExternal(link)) {
        return (
            <a href={link} target="_blank" rel="noreferrer" className={className} onClick={onClick}>
                {label}
            </a>
        );
    }
    return (
        <Link to={link} className={className} onClick={onClick}>
            {label}
        </Link>
    );
}

function GlassItemDesktop({ item }) {
    const { pick } = useLang();
    const [open, setOpen] = useState(false);
    const children = item.children || [];
    const Icon = guessIcon(item);

    if (!children.length) {
        return (
            <MenuLink item={item} className={`inline-flex items-center gap-1.5 ${glassItem}`}>
                <Icon className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                {pick(item.label)}
            </MenuLink>
        );
    }

    return (
        <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <MenuLink item={item} className={`inline-flex items-center gap-1.5 ${glassItem} ${open ? glassItemActive : ""}`}>
                <Icon className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                {pick(item.label)}
                <ChevronDown className={`h-3 w-3 opacity-60 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </MenuLink>
            <AnimatePresence>
                {open ? (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2"
                    >
                        <div className={`min-w-[200px] rounded-2xl p-2 ${glassPanelStrong}`}>
                            {children.map((c) => {
                                const CIcon = guessIcon(c);
                                return (
                                    <MenuLink
                                        key={c.id || c.link}
                                        item={c}
                                        className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-slate-700/90 transition-colors hover:bg-white/50 hover:text-slate-900"
                                    >
                                        <CIcon className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                                        {pick(c.label)}
                                    </MenuLink>
                                );
                            })}
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}

function GlassItemMobile({ item, closeMenu }) {
    const { pick } = useLang();
    const [open, setOpen] = useState(false);
    const children = item.children || [];
    const Icon = guessIcon(item);

    if (!children.length) {
        return (
            <MenuLink
                item={item}
                onClick={closeMenu}
                className="flex items-center gap-3 border-b border-white/30 py-3.5 text-[17px] font-medium text-slate-800"
            >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/40">
                    <Icon className="h-4 w-4 opacity-70" />
                </span>
                {pick(item.label)}
            </MenuLink>
        );
    }

    return (
        <div className="border-b border-white/30">
            <button type="button" className="flex w-full items-center gap-3 py-3.5 text-left text-[17px] font-medium text-slate-800" onClick={() => setOpen((v) => !v)}>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/40">
                    <Icon className="h-4 w-4 opacity-70" />
                </span>
                <span className="flex-1">{pick(item.label)}</span>
                <ChevronDown className={`h-4 w-4 opacity-50 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open ? (
                <div className="space-y-1 pb-3 pl-11">
                    {children.map((c) => (
                        <MenuLink key={c.id || c.link} item={c} onClick={closeMenu} className="block py-2 text-[15px] text-slate-600">
                            {pick(c.label)}
                        </MenuLink>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

export function useCustomMenus() {
    const settings = useSettings();
    return Array.isArray(settings?.custom_menus) ? settings.custom_menus : [];
}

export function useCustomMenu(zone = "header") {
    const list = useCustomMenus();
    return list.find((m) => m.enabled && (m.zone || "header") === zone) || null;
}

function MenuBar({ menu, mobile, closeMenu, className = "", style, variant = "pill" }) {
    const { pick } = useLang();
    if (!menu || !(menu.items || []).length) return null;

    if (mobile) {
        return (
            <div className={`rounded-3xl p-4 ${glassPanelStrong} ${className}`} style={style} data-testid={`custom-menu-mobile-${menu.zone || "x"}`}>
                {menu.showTitle ? <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{pick(menu.name)}</p> : null}
                {(menu.items || []).map((item) => (
                    <GlassItemMobile key={item.id || item.link} item={item} closeMenu={closeMenu} />
                ))}
            </div>
        );
    }

    const vertical = menu.orientation === "vertical";

    return (
        <nav
            className={[
                vertical ? "flex flex-col gap-1 p-2" : "inline-flex flex-wrap items-center gap-0.5 px-2 py-1.5",
                variant === "pill" ? `rounded-full ${glassPanel}` : `rounded-3xl ${glassPanel}`,
                className,
            ].join(" ")}
            style={style}
            data-testid={`custom-menu-${menu.zone || "x"}`}
        >
            {menu.showTitle ? (
                <span className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{pick(menu.name)}</span>
            ) : null}
            {(menu.items || []).map((item) => (
                <GlassItemDesktop key={item.id || item.link} item={item} />
            ))}
        </nav>
    );
}

/** Меню в шапці (zone=header) — скляна «пігулка» */
export default function CustomMenuRenderer({ zone = "header", mobile = false, closeMenu }) {
    const menu = useCustomMenu(zone);
    return <MenuBar menu={menu} mobile={mobile} closeMenu={closeMenu} variant="pill" />;
}

/**
 * Вільні меню (zone=free): fixed по % екрану, той самий glass-стиль.
 */
export function FreeMenusLayer() {
    const menus = useCustomMenus().filter((m) => m.enabled && (m.zone || "") === "free");
    if (!menus.length) return null;

    return (
        <>
            {menus.map((menu) => {
                const left = menu.xPercent != null ? `${menu.xPercent}%` : `${menu.x ?? 24}px`;
                const top = menu.yPercent != null ? `${menu.yPercent}%` : `${menu.y ?? 80}px`;
                return (
                    <div
                        key={menu.id}
                        className="pointer-events-auto fixed z-[70] max-w-[min(96vw,560px)]"
                        style={{ left, top }}
                        data-testid={`free-menu-${menu.id}`}
                    >
                        <MenuBar menu={menu} variant={menu.orientation === "vertical" ? "card" : "pill"} />
                    </div>
                );
            })}
        </>
    );
}
