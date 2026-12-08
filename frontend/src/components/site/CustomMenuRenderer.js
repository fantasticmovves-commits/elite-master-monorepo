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
    const { pick } = useLang();
    const [open, setOpen] = useState(false);
    const children = item.children || [];
    if (!children.length) {
        return (
            <MenuLink
                item={item}
                className="whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent"
            />
        );
    }
    return (
        <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <MenuLink
                item={item}
                className="flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-accent"
            />
            <ChevronDown className={`pointer-events-none absolute -right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 transition-transform ${open ? "rotate-180" : ""}`} />
            <AnimatePresence>
                {open ? (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: EASE }}
                        className="absolute left-0 top-full z-50 pt-3"
                    >
                        <div className="min-w-[220px] rounded-2xl border border-border bg-white p-2 shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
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
        return (
            <MenuLink
                item={item}
                onClick={closeMenu}
                className="block border-b border-border py-4 font-serif text-[24px] tracking-tight"
            />
        );
    }
    return (
        <div className="border-b border-border">
            <button
                type="button"
                className="flex w-full items-center justify-between py-4 font-serif text-[24px] tracking-tight"
                onClick={() => setOpen((v) => !v)}
            >
                {pick(item.label)}
                <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
            {open ? (
                <div className="space-y-1 pb-3 pl-3">
                    {children.map((c) => (
                        <MenuLink
                            key={c.id || c.link}
                            item={c}
                            onClick={closeMenu}
                            className="block py-2 text-[16px] text-muted-foreground"
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
}

/** Повертає перше увімкнене меню для зони, або null */
export function useCustomMenu(zone = "header") {
    const settings = useSettings();
    const list = Array.isArray(settings?.custom_menus) ? settings.custom_menus : [];
    return list.find((m) => m.enabled && (m.zone || "header") === zone) || null;
}

export default function CustomMenuRenderer({ zone = "header", mobile = false, closeMenu }) {
    const menu = useCustomMenu(zone);
    const { pick } = useLang();
    if (!menu || !(menu.items || []).length) return null;

    const freeStyle =
        menu.zone === "free"
            ? {
                  position: "fixed",
                  left: menu.x ?? 24,
                  top: menu.y ?? 80,
                  zIndex: 60,
              }
            : undefined;

    if (mobile) {
        return (
            <div data-testid={`custom-menu-mobile-${zone}`}>
                {menu.showTitle ? <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{pick(menu.name)}</p> : null}
                {(menu.items || []).map((item) => (
                    <ItemMobile key={item.id || item.link} item={item} closeMenu={closeMenu} />
                ))}
            </div>
        );
    }

    return (
        <nav
            className={menu.orientation === "vertical" ? "flex flex-col gap-3" : "flex items-center gap-5 xl:gap-6"}
            style={freeStyle}
            data-testid={`custom-menu-${zone}`}
        >
            {menu.showTitle ? <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{pick(menu.name)}</span> : null}
            {(menu.items || []).map((item) => (
                <ItemDesktop key={item.id || item.link} item={item} />
            ))}
        </nav>
    );
}
