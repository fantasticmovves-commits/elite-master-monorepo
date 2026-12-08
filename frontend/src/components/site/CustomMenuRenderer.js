import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLang } from "@/context/LangContext";
import { useSettings } from "@/hooks/useSiteData";
import { EASE } from "@/components/site/Reveal";

function isExternal(link = "") {
    return /^https?:\/\//i.test(link);
}

function MenuLink({ item, className, onClick }) {
    const { pick } = useLang();
    const label = pick(item.label);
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

function ItemDesktop({ item }) {
    const [open, setOpen] = useState(false);
    const children = item.children || [];
    if (!children.length) {
        return (
            <MenuLink item={item} className="whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent" />
        );
    }
    return (
        <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <MenuLink item={item} className="flex items-center gap-1 whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent" />
            <AnimatePresence>
                {open ? (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: EASE }}
                        className="absolute left-0 top-full z-50 pt-2"
                    >
                        <div className="min-w-[200px] rounded-2xl border border-border bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
                            {children.map((c) => (
                                <MenuLink
                                    key={c.id || c.link}
                                    item={c}
                                    className="block rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-foreground/80 hover:bg-muted hover:text-accent"
                                />
                            ))}
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}

function ItemMobile({ item, closeMenu }) {
    const { pick } = useLang();
    const [open, setOpen] = useState(false);
    const children = item.children || [];
    if (!children.length) {
        return <MenuLink item={item} onClick={closeMenu} className="block border-b border-border py-4 font-serif text-[24px] tracking-tight" />;
    }
    return (
        <div className="border-b border-border">
            <button type="button" className="flex w-full items-center justify-between py-4 font-serif text-[24px] tracking-tight" onClick={() => setOpen((v) => !v)}>
                {pick(item.label)}
                <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open ? (
                <div className="space-y-1 pb-3 pl-3">
                    {children.map((c) => (
                        <MenuLink key={c.id || c.link} item={c} onClick={closeMenu} className="block py-2 text-[16px] text-muted-foreground" />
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

function MenuBar({ menu, mobile, closeMenu, className = "", style }) {
    const { pick } = useLang();
    if (!menu || !(menu.items || []).length) return null;

    if (mobile) {
        return (
            <div className={className} style={style} data-testid={`custom-menu-mobile-${menu.zone || "x"}`}>
                {menu.showTitle ? <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{pick(menu.name)}</p> : null}
                {(menu.items || []).map((item) => (
                    <ItemMobile key={item.id || item.link} item={item} closeMenu={closeMenu} />
                ))}
            </div>
        );
    }

    return (
        <nav
            className={`${menu.orientation === "vertical" ? "flex flex-col gap-2" : "flex flex-wrap items-center gap-4 xl:gap-5"} ${className}`}
            style={style}
            data-testid={`custom-menu-${menu.zone || "x"}`}
        >
            {menu.showTitle ? <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{pick(menu.name)}</span> : null}
            {(menu.items || []).map((item) => (
                <ItemDesktop key={item.id || item.link} item={item} />
            ))}
        </nav>
    );
}

/** Меню в шапці (zone=header) */
export default function CustomMenuRenderer({ zone = "header", mobile = false, closeMenu }) {
    const menu = useCustomMenu(zone);
    return <MenuBar menu={menu} mobile={mobile} closeMenu={closeMenu} />;
}

/**
 * Вільні меню (zone=free): fixed по % екрану — як у симуляторі конструктора.
 * Підключати на публічних сторінках (SitePage, Blog…).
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
                        className="pointer-events-auto fixed z-[70] max-w-[min(96vw,520px)] rounded-2xl border border-border/80 bg-white/95 px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-md"
                        style={{ left, top }}
                        data-testid={`free-menu-${menu.id}`}
                    >
                        <MenuBar menu={menu} />
                    </div>
                );
            })}
        </>
    );
}
