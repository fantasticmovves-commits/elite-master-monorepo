import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import {
    ArrowUpRight,
    BookOpen,
    Bot,
    ChevronRight,
    ClipboardList,
    FileText,
    Image,
    LogOut,
    Menu,
    Settings as SettingsIcon,
    ShieldCheck,
    Sparkles,
    Terminal,
    Users,
    X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/hooks/useSiteData";
import { EDITOR_THEMES } from "@/context/ThemeManager";
import { LogoMark } from "@/components/site/Logo";
import api, { apiErrorText } from "@/api";
import TileCharacter from "@/admin/TileCharacter";
import Login from "@/admin/Login";
import Leads from "@/admin/Leads";
import PagesAdmin from "@/admin/PagesAdmin";
import PageEditor from "@/admin/PageEditor";
import SettingsAdmin from "@/admin/SettingsAdmin";
import MediaLibrary from "@/admin/MediaLibrary";
import BlogAdmin from "@/admin/BlogAdmin";
import BlogEditor from "@/admin/BlogEditor";
import SecurityAdmin from "@/admin/SecurityAdmin";
import DevToolsAdmin from "@/admin/DevToolsAdmin";
import AnalyticsAdmin from "@/admin/AnalyticsAdmin";
import AgentAdmin from "@/admin/agent/AgentAdmin";
import MenuBuilder from "@/admin/MenuBuilder";
import DesignConstructor from "@/admin/DesignConstructor";
import SimulationMode from "@/admin/simulation/SimulationMode";

const NAV_ITEMS = [
    { to: "/admin", label: "Заявки", icon: ClipboardList, exact: true, key: "leads", color: "#0078D7", wide: true },
    { to: "/admin/analytics", label: "Відвідувачі", icon: Users, exact: false, key: "analytics", color: "#008A00" },
    { to: "/admin/agent", label: "AI агент", icon: Bot, exact: false, key: "agent", color: "#0E7C86" },
    { to: "/admin/pages", label: "Сторінки", icon: FileText, exact: false, key: "pages", color: "#603CBA" },
    { to: "/admin/menus", label: "Меню", icon: Menu, exact: false, key: "menus", color: "#0F766E" },
    { to: "/admin/lunos", label: "L.U.N.O.S. Design", icon: Sparkles, exact: false, key: "lunos", color: "#7C3AED" },
    { to: "/admin/blog", label: "Блог", icon: BookOpen, exact: false, key: "blog", color: "#D24726" },
    { to: "/admin/media", label: "Медіа", icon: Image, exact: false, key: "media", color: "#D80073" },
    { to: "/admin/security", label: "Безпека", icon: ShieldCheck, exact: false, key: "security", color: "#B91C1C" },
    { to: "/admin/settings", label: "Налаштування", icon: SettingsIcon, exact: false, key: "settings", color: "#5B6B7A" },
    { to: "/admin/devtools", label: "DevTools", icon: Terminal, exact: false, key: "devtools", color: "#0891B2" },
    { to: "/admin/simulation", label: "Симуляція", icon: Sparkles, exact: false, key: "simulation", color: "#7C3AED" },
];

const NAV_LAYOUT_KEY = "admin_nav_layout";
const NAV_LAYOUT_EVENT = "admin-nav-layout-change";

function readNavLayout() {
    try {
        return window.localStorage.getItem(NAV_LAYOUT_KEY) === "top" ? "top" : "side";
    } catch (e) {
        return "side";
    }
}

function useNavLayout() {
    const [layout, setLayout] = useState(readNavLayout);
    useEffect(() => {
        const sync = () => setLayout(readNavLayout());
        window.addEventListener(NAV_LAYOUT_EVENT, sync);
        window.addEventListener("storage", sync);
        return () => {
            window.removeEventListener(NAV_LAYOUT_EVENT, sync);
            window.removeEventListener("storage", sync);
        };
    }, []);
    const change = (next) => {
        try {
            window.localStorage.setItem(NAV_LAYOUT_KEY, next);
        } catch (e) {
            /* storage unavailable */
        }
        window.dispatchEvent(new Event(NAV_LAYOUT_EVENT));
    };
    return [layout, change];
}

function LayoutToggle({ layout, onChange, light = false }) {
    const toTop = layout === "side";
    const label = toTop ? "Меню зверху" : "Меню збоку";
    return (
        <button
            type="button"
            onClick={() => onChange(toTop ? "top" : "side")}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all ${
                light
                    ? "border-black/10 text-black/55 hover:border-black/25 hover:bg-black/[0.04] hover:text-black"
                    : "border-white/10 text-white/50 hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
            }`}
            title={label}
            aria-label={label}
            data-testid="admin-layout-toggle"
        >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2.5" />
                {toTop ? <path d="M3 9.5h18" /> : <path d="M9 4v16" />}
            </svg>
        </button>
    );
}

function Brand({ compact = false, editorTheme = "default" }) {
    const isLight = editorTheme === "ghost" || editorTheme === "notion";
    const isTiptap = editorTheme === "tiptap";
    return (
        <Link to="/" className={`group flex items-center gap-3 ${compact ? "" : "px-5 pb-4 pt-5"}`} data-testid="admin-home-link">
            <span className="relative flex h-9 w-9 items-center justify-center">
                {!isLight ? (
                    <span
                        className="absolute inset-0 rounded-xl opacity-70 blur-md transition-opacity duration-300 group-hover:opacity-100"
                        style={{ backgroundColor: isTiptap ? "#6D28D9" : "#0A44CA" }}
                        aria-hidden="true"
                    />
                ) : null}
                <LogoMark className="relative h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
            </span>
            <span className="leading-none">
                <span
                    className={`font-serif text-lg font-semibold ${
                        isLight
                            ? "text-[#1E1B18]"
                            : "bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent"
                    }`}
                >
                    Elite Master
                </span>
                <span
                    className={`mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] ${
                        editorTheme === "ghost"
                            ? "text-[#0F766E]"
                            : editorTheme === "notion"
                              ? "text-[#6B6A65]"
                              : isTiptap
                                ? "text-violet-300"
                                : "text-white/35"
                    }`}
                >
                    {editorTheme === "ghost"
                        ? "editorial studio"
                        : editorTheme === "notion"
                          ? "workspace"
                          : isTiptap
                            ? "tiptap engine"
                            : "адмін-панель"}
                </span>
            </span>
        </Link>
    );
}

function injectSidebarFxStyles() {
    if (typeof document === "undefined" || document.getElementById("em-sidebar-fx")) return;
    const s = document.createElement("style");
    s.id = "em-sidebar-fx";
    s.textContent = `
@keyframes emSnowFall {
  0% { transform: translate3d(0,-12vh,0); opacity: 0; }
  8% { opacity: 1; }
  92% { opacity: 0.8; }
  100% { transform: translate3d(14px,112vh,0); opacity: 0; }
}
@keyframes emCityPulse {
  0%,100% { opacity: 0.2; }
  50% { opacity: 1; }
}
@keyframes emFirefly {
  0%,100% { transform: translate(0,0) scale(0.75); opacity: 0.12; }
  45% { opacity: 0.95; }
  75% { transform: translate(14px,-20px) scale(1.2); opacity: 0.5; }
}
`;
    document.head.appendChild(s);
}

function SnowStorm() {
    const flakes = Array.from({ length: 60 }, (_, i) => {
        const left = (i * 17 + (i % 7) * 9) % 100;
        const size = 1.1 + (i % 5) * 0.75;
        const dur = 6.5 + (i % 11) * 1.05;
        const delay = -((i * 0.41) % 14);
        return (
            <span
                key={i}
                className="absolute top-[-10vh] rounded-full bg-white"
                style={{
                    left: `${left}%`,
                    width: size,
                    height: size,
                    opacity: 0.35 + (i % 6) * 0.1,
                    boxShadow: size > 2.6 ? "0 0 6px rgba(255,255,255,0.6)" : "none",
                    animation: `emSnowFall ${dur}s linear ${delay}s infinite`,
                }}
            />
        );
    });
    const lights = Array.from({ length: 16 }, (_, i) => {
        const left = 6 + (i * 6) % 88;
        const top = 15 + (i * 13) % 72;
        const color = i % 3 === 0 ? "rgba(255,200,120,0.9)" : i % 3 === 1 ? "rgba(160,205,255,0.8)" : "rgba(255,255,255,0.75)";
        return (
            <span
                key={`l${i}`}
                className="absolute rounded-full"
                style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    width: 2 + (i % 3),
                    height: 2 + (i % 3),
                    background: color,
                    boxShadow: `0 0 ${9 + (i % 4) * 3}px ${color}`,
                    animation: `emCityPulse ${2.2 + (i % 5) * 0.5}s ease-in-out ${(i * 0.28) % 3}s infinite`,
                }}
            />
        );
    });
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 bg-gradient-to-b from-[#0a1224] via-[#0b101c] to-[#05070e]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />
            {lights}
            {flakes}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.4)_100%)]" />
        </div>
    );
}

function FireflyField() {
    const bugs = Array.from({ length: 24 }, (_, i) => (
        <span
            key={i}
            className="absolute rounded-full"
            style={{
                left: `${(i * 13 + 5) % 92}%`,
                top: `${(i * 19 + 8) % 88}%`,
                width: 3,
                height: 3,
                background: i % 2 ? "rgba(190,255,160,0.95)" : "rgba(255,230,140,0.95)",
                boxShadow: i % 2 ? "0 0 12px rgba(180,255,150,0.85)" : "0 0 14px rgba(255,220,120,0.9)",
                animation: `emFirefly ${3.4 + (i % 6) * 0.7}s ease-in-out ${(i * 0.4) % 4}s infinite`,
            }}
        />
    ));
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 bg-gradient-to-b from-[#10160f] via-[#0c1210] to-[#070a08]" />
            <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-lime-500/10 blur-3xl" />
            <div className="absolute -right-8 bottom-16 h-36 w-36 rounded-full bg-amber-400/10 blur-3xl" />
            {bugs}
        </div>
    );
}

function SidebarBackdrop({ variant = "classic", editorTheme = "default" }) {
    if (editorTheme === "ghost" || editorTheme === "notion") return null;
    if (editorTheme === "tiptap") {
        return (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-b from-[#13111C] via-[#0F0E17] to-[#0B0A11]" />
                <div className="absolute -left-12 -top-12 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl" />
                <div className="absolute -bottom-16 right-0 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl" />
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{ backgroundImage: "radial-gradient(rgba(196,181,253,0.9) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
                />
            </div>
        );
    }
    injectSidebarFxStyles();
    const v = variant || "classic";
    const reduced = typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (v === "snow") return reduced ? (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a1224] to-[#05070e]" aria-hidden="true" />
    ) : (
        <SnowStorm />
    );
    if (v === "firefly") return reduced ? (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10160f] to-[#070a08]" aria-hidden="true" />
    ) : (
        <FireflyField />
    );
    if (v === "abyss") {
        return (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0a0d18] via-[#070912] to-[#05060c]" />
                <div className="absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />
                <div className="absolute -bottom-16 left-0 h-40 w-40 rounded-full bg-indigo-600/15 blur-3xl" />
                <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
            </div>
        );
    }
    if (v === "indigo") {
        return (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-br from-[#12183a] via-[#0d1230] to-[#0a0e22]" />
                <div className="absolute -right-10 top-8 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl" />
                <div className="absolute -left-8 bottom-10 h-40 w-40 rounded-full bg-violet-500/15 blur-3xl" />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-300/40 to-transparent" />
            </div>
        );
    }
    if (v === "ember") {
        return (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute inset-0 bg-gradient-to-b from-[#1a100e] via-[#140e0c] to-[#0c0908]" />
                <div className="absolute -left-10 top-0 h-48 w-48 rounded-full bg-orange-500/15 blur-3xl" />
                <div className="absolute -right-8 bottom-0 h-44 w-44 rounded-full bg-rose-600/12 blur-3xl" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-orange-500/5 to-transparent" />
            </div>
        );
    }
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-[#0A44CA] opacity-[0.16] blur-3xl" />
            <div className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-[#D80073] opacity-[0.10] blur-3xl" />
            <div className="absolute right-0 top-1/3 h-40 w-40 rounded-full bg-[#008A00] opacity-[0.07] blur-3xl" />
            <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>
    );
}

const REDUCED_MOTION = typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const NOISE_BG = "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

const BENTO_SPAN = {
    leads: "col-span-2 row-span-1",
    agent: "col-span-1 row-span-2",
    analytics: "col-span-1 row-span-1",
    pages: "col-span-1 row-span-1",
    menus: "col-span-1 row-span-1",
    lunos: "col-span-1 row-span-1",
    blog: "col-span-1 row-span-1",
    media: "col-span-1 row-span-1",
    security: "col-span-1 row-span-1",
    settings: "col-span-1 row-span-1",
    devtools: "col-span-1 row-span-1",
};

function tileFaceStyle(style, item, live) {
    const color = item.color;
    if (style === "glass") {
        return {
            backgroundColor: "rgba(255,255,255,0.22)",
            backgroundImage: "linear-gradient(155deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 42%, rgba(255,255,255,0.08) 100%)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), inset 0 0 0 1px rgba(255,255,255,0.4)",
            backdropFilter: "blur(16px) saturate(1.5)",
            WebkitBackdropFilter: "blur(16px) saturate(1.5)",
        };
    }
    if (style === "aurora") {
        return {
            backgroundColor: color,
            backgroundImage: `radial-gradient(ellipse 80% 60% at 20% 20%, rgba(255,255,255,0.35), transparent 50%), radial-gradient(ellipse 70% 50% at 80% 30%, rgba(255,255,255,0.2), transparent 45%), linear-gradient(135deg, ${color} 0%, ${color}cc 40%, rgba(255,255,255,0.12) 100%)`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 0 0 1px rgba(255,255,255,0.12)",
            backgroundSize: "200% 200%",
            animation: REDUCED_MOTION ? undefined : "emAuroraShift 10s ease-in-out infinite",
        };
    }
    if (style === "edge") {
        return {
            backgroundColor: "#1a1d24",
            backgroundImage: `linear-gradient(155deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 50%, rgba(0,0,0,0.25) 100%)`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 0 0 1px rgba(255,255,255,0.06)",
        };
    }
    if (style === "noise") {
        return {
            backgroundColor: color,
            backgroundImage: `linear-gradient(155deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.04) 40%, rgba(0,0,0,0.22) 100%)`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.28), 0 8px 20px rgba(0,0,0,0.28), 0 2px 4px rgba(0,0,0,0.18)",
        };
    }
    if (style === "status") {
        return {
            backgroundColor: color,
            backgroundImage: "linear-gradient(155deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 42%, rgba(0,0,0,0.18) 100%)",
            boxShadow: live
                ? `inset 0 1px 0 rgba(255,255,255,0.3), 0 0 0 1px rgba(255,255,255,0.2), 0 0 24px ${color}99`
                : "inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.10)",
        };
    }
    return {
        backgroundColor: color,
        backgroundImage: "linear-gradient(155deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.02) 42%, rgba(0,0,0,0.20) 100%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.10)",
    };
}

function MetroTile({ item, active, count, onNavigate, index, draggingRef, lastDragEndAt, styleKey = "classic", bento = false }) {
    const ref = useRef(null);
    const playedRef = useRef(false);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
    const [glow, setGlow] = useState({ x: 50, y: 50, o: 0 });
    const [flipped, setFlipped] = useState(false);
    const live = count > 0;
    const style = styleKey || "classic";

    useEffect(() => {
        playedRef.current = true;
    }, []);

    useEffect(() => {
        if (REDUCED_MOTION || !live) return undefined;
        let t1;
        let t2;
        const loop = () => {
            t1 = setTimeout(() => {
                setFlipped(true);
                t2 = setTimeout(() => setFlipped(false), 2400);
                loop();
            }, 8000 + Math.random() * 8000 + index * 1500);
        };
        loop();
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [index, live]);

    const onMove = (e) => {
        if (REDUCED_MOTION || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        setTilt({ rx: (0.5 - py) * 9, ry: (px - 0.5) * 11 });
        setGlow({ x: px * 100, y: py * 100, o: 1 });
    };
    const onLeave = () => {
        setTilt({ rx: 0, ry: 0 });
        setGlow((g) => ({ ...g, o: 0 }));
    };

    const face = tileFaceStyle(style, item, live);
    const spanClass = bento ? (BENTO_SPAN[item.key] || "col-span-1") : item.wide ? "col-span-2" : "";
    const tall = bento && item.key === "agent";

    const outerShadow = (() => {
        if (style === "glass") return active ? "ring-2 ring-white/80 shadow-[0_12px_36px_rgba(31,38,135,0.22)]" : "shadow-[0_8px_28px_rgba(31,38,135,0.16)]";
        if (style === "noise") return active ? "ring-2 ring-white/70 shadow-[0_14px_32px_rgba(0,0,0,0.4)]" : "shadow-[0_10px_24px_rgba(0,0,0,0.32)]";
        if (style === "status" && live) return active ? "ring-2 ring-white shadow-[0_0_28px_rgba(255,255,255,0.25)]" : "shadow-[0_0_22px_rgba(255,255,255,0.12)]";
        if (style === "edge") return active ? "ring-1 ring-white/40 shadow-[0_10px_28px_rgba(0,0,0,0.45)]" : "shadow-[0_6px_18px_rgba(0,0,0,0.35)]";
        return active ? "ring-2 ring-white shadow-[0_10px_28px_rgba(0,0,0,0.45)]" : "shadow-[0_4px_14px_rgba(0,0,0,0.3)]";
    })();

    return (
        <motion.div
            className={`relative ${spanClass}`}
            initial={playedRef.current ? false : { opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.05 + index * 0.06, type: "spring", stiffness: 170, damping: 16 }}
        >
            <Link
                ref={ref}
                to={item.to}
                onClick={(e) => {
                    if (draggingRef?.current || (lastDragEndAt && Date.now() - lastDragEndAt.current < 300)) {
                        e.preventDefault();
                        return;
                    }
                    onNavigate?.();
                }}
                onMouseMove={onMove}
                onMouseLeave={onLeave}
                className={`group relative block overflow-hidden rounded-lg text-white ${tall ? "h-full min-h-[12.5rem]" : "h-24"} ${outerShadow}`}
                style={{ perspective: 700 }}
                data-testid={`admin-nav-${item.key}`}
            >
                {(style === "conic" || style === "edge") && !REDUCED_MOTION ? (
                    <span
                        className="pointer-events-none absolute -inset-[1px] rounded-lg opacity-90"
                        style={{
                            background: `conic-gradient(from var(--em-angle, 0deg), transparent 0%, ${item.color} 12%, #fff 18%, transparent 30%)`,
                            animation: "emConicSpin 4s linear infinite",
                        }}
                        aria-hidden="true"
                    />
                ) : null}
                {(style === "conic" || style === "edge") ? (
                    <span className="pointer-events-none absolute inset-[1.5px] rounded-[7px] bg-[#12151c]" aria-hidden="true" />
                ) : null}

                <motion.div
                    className="absolute inset-0"
                    style={{ transformStyle: "preserve-3d", inset: (style === "conic" || style === "edge") ? 1.5 : 0 }}
                    animate={flipped ? { rotateY: 180, rotateX: 0 } : { rotateY: tilt.ry, rotateX: tilt.rx }}
                    transition={flipped ? { duration: 0.65, ease: [0.16, 1, 0.3, 1] } : { type: "spring", stiffness: 260, damping: 22 }}
                >
                    <div
                        className="absolute inset-0 flex flex-col justify-between p-3"
                        style={{ ...face, backfaceVisibility: "hidden" }}
                    >
                        {style === "noise" ? (
                            <span
                                className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay"
                                style={{ backgroundImage: NOISE_BG }}
                                aria-hidden="true"
                            />
                        ) : null}
                        {style === "aurora" ? (
                            <span
                                className="pointer-events-none absolute -left-6 top-0 h-24 w-24 rounded-full opacity-40 blur-2xl"
                                style={{ background: "rgba(255,255,255,0.5)", animation: REDUCED_MOTION ? undefined : "emAuroraOrb 7s ease-in-out infinite" }}
                                aria-hidden="true"
                            />
                        ) : null}
                        <span
                            className="pointer-events-none absolute -right-4 -top-6 h-20 w-20 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-125"
                            aria-hidden="true"
                        />
                        <div className="relative z-[1] flex items-start gap-2">
                            <item.icon className="h-7 w-7" aria-hidden="true" />
                            {live ? (
                                <motion.span
                                    key={count}
                                    initial={{ scale: 0.3, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                                    className={`min-w-6 rounded-sm px-1.5 py-0.5 text-center text-[13px] font-extrabold leading-none ${
                                        style === "status" ? "bg-white text-[#14161A] shadow-[0_0_12px_rgba(255,255,255,0.65)]" : "bg-white/95 text-[#14161A]"
                                    }`}
                                    data-testid={item.key === "security" ? "security-alert-badge" : `admin-nav-badge-${item.key}`}
                                >
                                    {count}
                                </motion.span>
                            ) : null}
                        </div>
                        <span className="relative z-[1] text-[13.5px] font-semibold leading-tight">{item.label}</span>
                        <TileCharacter ckey={item.key} seed={index} suit={style === "glass" || style === "edge" ? "#94a3b8" : item.color} />
                    </div>
                    <div
                        className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 p-3"
                        style={{
                            backgroundColor: style === "glass" || style === "edge" ? "rgba(255,255,255,0.16)" : item.color,
                            backgroundImage: style === "glass"
                                ? "linear-gradient(155deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 100%)"
                                : "linear-gradient(155deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.42) 100%)",
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), inset 0 0 0 1px rgba(255,255,255,0.08)",
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                        }}
                        aria-hidden="true"
                    >
                        <span className="font-serif text-3xl font-bold leading-none">{count}</span>
                        <span className="text-[11px] font-semibold uppercase tracking-widest opacity-90">{item.label}</span>
                    </div>
                </motion.div>

                {(style === "status" && live) || (live && style === "aurora") ? (
                    <span
                        className="pointer-events-none absolute inset-0 rounded-lg"
                        style={{ boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.25), 0 0 18px ${item.color}66`, animation: REDUCED_MOTION ? undefined : "emStatusPulse 2.4s ease-in-out infinite" }}
                        aria-hidden="true"
                    />
                ) : null}

                <span
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{ background: `radial-gradient(140px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.32), transparent 65%)`, opacity: glow.o }}
                    aria-hidden="true"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
                <span className="pointer-events-none absolute -left-1/3 inset-y-0 w-1/2 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[380%]" />
            </Link>
        </motion.div>
    );
}

/* Спеціальна навігація для тем Ghost / Notion / Tiptap — повністю міняє форму, вигляд і логіку сайдбару */
function EditorStyleNav({ items, pathname, badges, onNavigate, editorTheme, horizontal = false, layout, onLayoutChange }) {
    const isGhost = editorTheme === "ghost";
    const isNotion = editorTheme === "notion";
    const isTiptap = editorTheme === "tiptap";

    if (horizontal) {
        return (
            <nav className="relative z-10 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1" data-testid="admin-nav">
                {items.map((item) => {
                    const active = item.exact ? pathname === "/admin" : pathname.startsWith(item.to);
                    const count = badges[item.key] ?? 0;
                    return (
                        <Link
                            key={item.key}
                            to={item.to}
                            onClick={() => onNavigate?.()}
                            data-testid={`admin-nav-${item.key}`}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-all ${
                                isGhost
                                    ? active
                                        ? "bg-[#1E1B18] text-[#FFFDF9] shadow-xs"
                                        : "text-[#57504A] hover:bg-black/[0.05] hover:text-[#1E1B18]"
                                    : isNotion
                                      ? active
                                          ? "bg-[#EFEFED] font-semibold text-[#191918]"
                                          : "text-[#5F5E5B] hover:bg-black/[0.04] hover:text-[#191918]"
                                      : active
                                        ? "bg-violet-600 text-white shadow-[0_0_20px_rgba(124,58,237,0.45)]"
                                        : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                            }`}
                        >
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                            {count > 0 ? (
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                                        isTiptap
                                            ? "bg-violet-400/20 text-violet-200"
                                            : active && isGhost
                                              ? "bg-white/20 text-white"
                                              : "bg-black/10 text-current"
                                    }`}
                                >
                                    {count}
                                </span>
                            ) : null}
                        </Link>
                    );
                })}
            </nav>
        );
    }

    return (
        <nav className="relative z-10 mt-1 flex-1 space-y-1 px-3 pb-4" data-testid="admin-nav">
            <div className="mb-2 flex items-center justify-between px-2">
                <span
                    className={`text-[10.5px] font-bold uppercase tracking-[0.2em] ${
                        isGhost ? "text-[#7A7269]" : isNotion ? "text-[#91918E]" : "text-violet-300/60"
                    }`}
                >
                    {isGhost ? "Публікація та розділи" : isNotion ? "Робочий простір" : "Модулі студії"}
                </span>
                {onLayoutChange ? <LayoutToggle layout={layout} onChange={onLayoutChange} light={isGhost || isNotion} /> : null}
            </div>

            <div className={isGhost ? "divide-y divide-[#1E1B18]/[0.07]" : "space-y-1"}>
                {items.map((item) => {
                    const active = item.exact ? pathname === "/admin" : pathname.startsWith(item.to);
                    const count = badges[item.key] ?? 0;

                    if (isGhost) {
                        return (
                            <Link
                                key={item.key}
                                to={item.to}
                                onClick={() => onNavigate?.()}
                                data-testid={`admin-nav-${item.key}`}
                                className={`group flex items-center justify-between px-2.5 py-3 transition-colors ${
                                    active
                                        ? "bg-[#1E1B18]/[0.05] text-[#1E1B18]"
                                        : "text-[#5C554E] hover:bg-[#1E1B18]/[0.03] hover:text-[#1E1B18]"
                                }`}
                            >
                                <span className="flex items-center gap-3">
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full transition-all ${
                                            active ? "scale-125 bg-[#0F766E]" : "bg-transparent group-hover:bg-[#0F766E]/40"
                                        }`}
                                    />
                                    <item.icon className={`h-4 w-4 ${active ? "text-[#0F766E]" : "text-[#7D756D]"}`} />
                                    <span className={`font-serif text-[16px] ${active ? "font-semibold" : "font-medium"}`}>
                                        {item.label}
                                    </span>
                                </span>
                                {count > 0 ? (
                                    <span className="rounded-full bg-[#0F766E]/12 px-2 py-0.5 text-[11px] font-bold text-[#0F766E]">
                                        {count}
                                    </span>
                                ) : (
                                    <ChevronRight className={`h-3.5 w-3.5 transition-opacity ${active ? "opacity-60" : "opacity-0 group-hover:opacity-40"}`} />
                                )}
                            </Link>
                        );
                    }

                    if (isNotion) {
                        return (
                            <Link
                                key={item.key}
                                to={item.to}
                                onClick={() => onNavigate?.()}
                                data-testid={`admin-nav-${item.key}`}
                                className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${
                                    active
                                        ? "bg-[#EFEFED] font-semibold text-[#191918]"
                                        : "font-medium text-[#5F5E5B] hover:bg-[#F1F1EF] hover:text-[#191918]"
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <span
                                        className={`flex h-6 w-6 items-center justify-center rounded-md border text-xs transition-colors ${
                                            active
                                                ? "border-black/10 bg-white text-[#2563EB] shadow-2xs"
                                                : "border-transparent bg-black/[0.04] text-[#6B6A65] group-hover:bg-white"
                                        }`}
                                    >
                                        <item.icon className="h-3.5 w-3.5" />
                                    </span>
                                    <span>{item.label}</span>
                                </span>
                                {count > 0 ? (
                                    <span className="rounded-md bg-[#2563EB]/12 px-1.5 py-0.5 text-[11px] font-bold text-[#2563EB]">
                                        {count}
                                    </span>
                                ) : null}
                            </Link>
                        );
                    }

                    /* Tiptap — інженерна док-навігація з підсвіткою активного модуля */
                    return (
                        <Link
                            key={item.key}
                            to={item.to}
                            onClick={() => onNavigate?.()}
                            data-testid={`admin-nav-${item.key}`}
                            className={`group flex items-center justify-between rounded-xl border px-3 py-2.5 text-[13.5px] transition-all ${
                                active
                                    ? "border-violet-400/40 bg-violet-600/20 font-semibold text-white shadow-[0_0_24px_rgba(124,58,237,0.22)]"
                                    : "border-transparent text-white/60 hover:border-white/10 hover:bg-white/[0.04] hover:text-white"
                            }`}
                        >
                            <span className="flex items-center gap-3">
                                <span
                                    className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                                        active
                                            ? "border-violet-400/40 bg-violet-500 text-white"
                                            : "border-white/10 bg-white/[0.04] text-white/65 group-hover:text-white"
                                    }`}
                                >
                                    <item.icon className="h-4 w-4" />
                                </span>
                                <span>{item.label}</span>
                            </span>
                            {count > 0 ? (
                                <span className="rounded-md bg-violet-500/25 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-200">
                                    {count}
                                </span>
                            ) : null}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

function NavLinks({ pathname, onNavigate, horizontal = false, layout, onLayoutChange, editorTheme = "default" }) {
    const qc = useQueryClient();
    const settings = useSettings();
    const adminNavStyle = settings?.admin_nav_style || (settings?.admin_nav_glass ? "glass" : "classic");
    const adminNavBento = Boolean(settings?.admin_nav_bento);
    const { data: secStatus } = useQuery({
        queryKey: ["security-status"],
        queryFn: async () => (await api.get("/admin/security/status")).data,
        refetchInterval: 60000,
        retry: false,
    });
    const { data: leads = [] } = useQuery({
        queryKey: ["leads"],
        queryFn: async () => (await api.get("/admin/leads")).data,
        refetchInterval: 60000,
        retry: false,
    });
    const { data: analytics } = useQuery({
        queryKey: ["analytics-overview"],
        queryFn: async () => (await api.get("/admin/analytics/overview")).data,
        refetchInterval: 60000,
        retry: false,
    });
    const badges = {
        leads: leads.filter((l) => l.status === "new").length,
        analytics: analytics?.online ?? 0,
        security: secStatus?.open_events ?? 0,
    };

    const savedOrder = Array.isArray(settings?.admin_tile_order) ? settings.admin_tile_order : null;
    const [dragOrder, setDragOrder] = useState(null);
    const [justDragged, setJustDragged] = useState(false);
    const draggingRef = useRef(false);
    const lastDragEndAt = useRef(0);

    const items = useMemo(() => {
        const keys = dragOrder || savedOrder;
        if (!keys?.length) return NAV_ITEMS;
        const byKey = new Map(NAV_ITEMS.map((i) => [i.key, i]));
        const sorted = keys.map((k) => byKey.get(k)).filter(Boolean);
        NAV_ITEMS.forEach((i) => {
            if (!sorted.includes(i)) sorted.push(i);
        });
        return sorted;
    }, [dragOrder, savedOrder]);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { delay: 220, tolerance: 7 } }));

    if (editorTheme === "ghost" || editorTheme === "notion" || editorTheme === "tiptap") {
        return (
            <EditorStyleNav
                items={items}
                pathname={pathname}
                badges={badges}
                onNavigate={onNavigate}
                editorTheme={editorTheme}
                horizontal={horizontal}
                layout={layout}
                onLayoutChange={onLayoutChange}
            />
        );
    }

    const persistOrder = async (order) => {
        try {
            await api.patch("/admin/settings/tile-order", { order });
            qc.setQueryData(["settings"], (prev) => ({ ...(prev || {}), admin_tile_order: order }));
            toast.success("Порядок плиток збережено");
        } catch (err) {
            toast.error(apiErrorText(err));
        }
    };

    const onDragStart = () => {
        draggingRef.current = true;
        setJustDragged(true);
    };

    const onDragEnd = ({ active, over }) => {
        lastDragEndAt.current = Date.now();
        setTimeout(() => setJustDragged(false), 350);
        if (!over || active.id === over.id) return;
        const keys = items.map((i) => i.key);
        const next = arrayMove(keys, keys.indexOf(active.id), keys.indexOf(over.id));
        setDragOrder(next);
        persistOrder(next);
    };

    const resetOrder = () => {
        setDragOrder(null);
        persistOrder([]);
    };

    return (
        <nav className={`relative z-10 ${horizontal ? "min-w-0 flex-1" : "mt-1 px-3 pb-4"} ${justDragged ? "nav-just-dragged" : ""}`} data-testid="admin-nav">
            <div className={`flex items-center gap-2.5 px-1.5 ${horizontal ? "hidden" : "mb-2.5"}`}>
                <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-white/30">Меню</span>
                <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" aria-hidden="true" />
                {savedOrder?.length ? (
                    <button
                        type="button"
                        onClick={resetOrder}
                        className="text-[10px] font-semibold uppercase tracking-wider text-white/35 transition-colors hover:text-white/80"
                        data-testid="admin-nav-reset-order"
                    >
                        Скинути
                    </button>
                ) : null}
                {onLayoutChange ? <LayoutToggle layout={layout} onChange={onLayoutChange} /> : null}
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
                <SortableContext items={items.map((i) => i.key)} strategy={rectSortingStrategy}>
                    <div className={horizontal ? "flex gap-2 overflow-x-auto p-1 pb-3" : adminNavBento ? "grid auto-rows-[6rem] grid-cols-2 gap-2" : "grid grid-cols-2 gap-2"}>
                        {items.map((item, i) => {
                            const active = item.exact ? pathname === "/admin" : pathname.startsWith(item.to);
                            return (
                                <SortableMetroTile
                                    key={item.key}
                                    item={item}
                                    active={active}
                                    count={badges[item.key] ?? 0}
                                    onNavigate={onNavigate}
                                    index={i}
                                    draggingRef={draggingRef}
                                    lastDragEndAt={lastDragEndAt}
                                    horizontal={horizontal}
                                    styleKey={adminNavStyle}
                                    bento={adminNavBento && !horizontal}
                                />
                            );
                        })}
                    </div>
                </SortableContext>
            </DndContext>
            <p className={`mt-2.5 px-1.5 text-[10.5px] leading-snug text-white/25 ${horizontal ? "hidden" : ""}`}>Утримуйте плитку й перетягніть, щоб змінити порядок</p>
        </nav>
    );
}

function SortableMetroTile(props) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.item.key });
    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
                zIndex: isDragging ? 50 : undefined,
            }}
            className={`${props.horizontal ? "w-36 shrink-0" : ""} ${props.bento && props.item?.key === "agent" ? "row-span-2" : ""} ${isDragging ? "scale-[1.06] rotate-2 opacity-95 drop-shadow-2xl" : ""}`}
            {...attributes}
            {...listeners}
            onPointerDown={(e) => {
                props.draggingRef.current = false;
                listeners?.onPointerDown?.(e);
            }}
            onClickCapture={(e) => {
                if (props.draggingRef.current || (props.lastDragEndAt && Date.now() - props.lastDragEndAt.current < 300)) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }}
        >
            <MetroTile {...props} />
        </div>
    );
}

function UserBlock({ compact = false, editorTheme = "default" }) {
    const { user, logout } = useAuth();
    const initial = (user?.email || "A")[0].toUpperCase();
    const isLight = editorTheme === "ghost" || editorTheme === "notion";

    if (compact) {
        return (
            <div className="relative z-10 flex shrink-0 items-center gap-2" data-testid="admin-user-compact">
                <span
                    title={user?.email}
                    className={`relative flex h-9 w-9 items-center justify-center rounded-full text-[14px] font-bold text-white ${
                        editorTheme === "ghost"
                            ? "bg-[#0F766E]"
                            : editorTheme === "notion"
                              ? "bg-[#2563EB]"
                              : editorTheme === "tiptap"
                                ? "bg-violet-600"
                                : "bg-gradient-to-br from-[#2E6BFF] to-[#603CBA]"
                    }`}
                >
                    {initial}
                </span>
                <button
                    onClick={logout}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                        isLight
                            ? "border-black/10 text-black/55 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            : "border-white/10 text-white/50 hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
                    }`}
                    aria-label="Вийти"
                    title="Вийти"
                    data-testid="admin-logout-button"
                >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        );
    }

    return (
        <div className="relative z-10 p-4">
            <div
                className={`flex items-center gap-3 rounded-2xl border p-3 ${
                    isLight
                        ? "border-black/[0.08] bg-white/80"
                        : "border-white/10 bg-white/[0.04] backdrop-blur-sm"
                }`}
            >
                <span
                    className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white ${
                        editorTheme === "ghost"
                            ? "bg-[#0F766E]"
                            : editorTheme === "notion"
                              ? "bg-[#2563EB]"
                              : editorTheme === "tiptap"
                                ? "bg-violet-600"
                                : "bg-gradient-to-br from-[#2E6BFF] to-[#603CBA]"
                    }`}
                >
                    {initial}
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className={`truncate text-[12.5px] font-semibold ${isLight ? "text-[#1E1B18]" : "text-white/85"}`} data-testid="admin-user-email">
                        {user?.email}
                    </p>
                    <p className={`text-[11px] ${isLight ? "text-emerald-700" : "text-emerald-400/90"}`}>онлайн · адміністратор</p>
                </div>
                <button
                    onClick={logout}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
                        isLight
                            ? "border-black/10 text-black/50 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            : "border-white/10 text-white/50 hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300"
                    }`}
                    aria-label="Вийти"
                    title="Вийти"
                    data-testid="admin-logout-button"
                >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

function useIsMobile() {
    const [mobile, setMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 768 : false));
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 767px)");
        const fn = () => setMobile(mq.matches);
        fn();
        mq.addEventListener("change", fn);
        return () => mq.removeEventListener("change", fn);
    }, []);
    return mobile;
}

function Sidebar({ editorTheme = "default" }) {
    const { pathname } = useLocation();
    const settings = useSettings();
    const sidebarBg = settings?.admin_sidebar_bg || "classic";
    const [open, setOpen] = useState(false);
    const isMobile = useIsMobile();
    const [layout, setLayout] = useNavLayout();
    const top = layout === "top" || editorTheme === "tiptap";

    useEffect(() => setOpen(false), [pathname]);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const shellThemeClass =
        editorTheme === "ghost"
            ? "border-[#1E1B18]/10 bg-[#F2EFE7] text-[#1E1B18]"
            : editorTheme === "notion"
              ? "border-[#37352F]/12 bg-[#FBFBFA] text-[#191918]"
              : editorTheme === "tiptap"
                ? "border-violet-500/20 bg-[#110F1A] text-white"
                : "border-white/[0.06] bg-[#0D1015] text-white";

    return (
        <>
            <div className={`sticky top-0 z-40 flex items-center justify-between border-b px-4 py-3 md:hidden ${shellThemeClass}`} data-testid="admin-topbar">
                <Brand compact editorTheme={editorTheme} />
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-current/15 transition-colors"
                    aria-label="Відкрити меню"
                    data-testid="admin-menu-button"
                >
                    <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>

            {open ? (
                <div className="fixed inset-0 z-50 md:hidden" data-testid="admin-mobile-drawer">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
                    <aside className={`absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col justify-between shadow-2xl ${shellThemeClass}`}>
                        <SidebarBackdrop variant={sidebarBg} editorTheme={editorTheme} />
                        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                            <div className="flex items-center justify-between py-3 pl-4 pr-3">
                                <Brand compact editorTheme={editorTheme} />
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="flex h-10 w-10 items-center justify-center rounded-xl opacity-70 hover:opacity-100"
                                    aria-label="Закрити меню"
                                    data-testid="admin-menu-close-button"
                                >
                                    <X className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </div>
                            {isMobile ? <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} editorTheme={editorTheme} /> : null}
                        </div>
                        <UserBlock editorTheme={editorTheme} />
                    </aside>
                </div>
            ) : null}

            {top ? (
                <header
                    className={`relative z-20 hidden items-center gap-4 border-b px-5 py-2.5 md:flex ${shellThemeClass}`}
                    data-testid="admin-topnav"
                >
                    <SidebarBackdrop variant={sidebarBg} editorTheme={editorTheme} />
                    <div className="relative z-10 shrink-0">
                        <Brand compact editorTheme={editorTheme} />
                    </div>
                    {!isMobile ? (
                        <NavLinks
                            pathname={pathname}
                            horizontal
                            layout={layout}
                            onLayoutChange={setLayout}
                            editorTheme={editorTheme}
                        />
                    ) : null}
                    <div className="relative z-10 flex shrink-0 items-center gap-2.5">
                        {editorTheme !== "tiptap" ? (
                            <LayoutToggle layout={layout} onChange={setLayout} light={editorTheme === "ghost" || editorTheme === "notion"} />
                        ) : null}
                        <UserBlock compact editorTheme={editorTheme} />
                    </div>
                </header>
            ) : (
                <aside
                    className={`hidden w-68 shrink-0 flex-col justify-between border-r md:sticky md:top-0 md:flex md:h-screen ${
                        editorTheme === "default" ? "w-72" : "w-64"
                    } ${shellThemeClass}`}
                    data-testid="admin-sidebar"
                >
                    <SidebarBackdrop variant={sidebarBg} editorTheme={editorTheme} />
                    <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
                        <Brand editorTheme={editorTheme} />
                        {!isMobile ? (
                            <NavLinks
                                pathname={pathname}
                                layout={layout}
                                onLayoutChange={setLayout}
                                editorTheme={editorTheme}
                            />
                        ) : null}
                    </div>
                    <UserBlock editorTheme={editorTheme} />
                </aside>
            )}
        </>
    );
}

function Loader() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7]">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-label="Loading" />
        </div>
    );
}

function QuickThemeBar({ activeTheme, onSwitch }) {
    const items = [
        { key: "default", label: "Classic" },
        { key: "ghost", label: "Ghost" },
        { key: "notion", label: "Notion" },
        { key: "tiptap", label: "Tiptap" },
    ];
    return (
        <div className="hidden items-center gap-1 rounded-full border border-black/10 bg-white/80 p-0.5 backdrop-blur lg:flex" data-testid="admin-quick-theme-switcher">
            {items.map((t) => {
                const active = activeTheme === t.key;
                return (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => onSwitch(t.key)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                            active
                                ? "bg-[#14161A] text-white shadow-2xs"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {t.label}
                    </button>
                );
            })}
        </div>
    );
}

function AdminTopbar({ editorTheme = "default" }) {
    const { pathname } = useLocation();
    const qc = useQueryClient();
    const settings = useSettings();
    const section = NAV_ITEMS.find((i) => (i.exact ? pathname === "/admin" : pathname.startsWith(i.to)));
    const themeMeta = EDITOR_THEMES[editorTheme];
    const date = new Date().toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });

    const quickSwitch = async (nextTheme) => {
        if (nextTheme === editorTheme) return;
        const nextSettings = { ...(settings || {}), admin_editor_theme: nextTheme };
        qc.setQueryData(["settings"], nextSettings);
        qc.setQueryData(["admin-settings"], (prev) => ({ ...(prev || {}), admin_editor_theme: nextTheme }));
        try {
            await api.put("/admin/settings", nextSettings);
            toast.success(`Режим інтерфейсу: ${EDITOR_THEMES[nextTheme]?.label || nextTheme}`);
        } catch (e) {
            toast.error(apiErrorText(e));
        }
    };

    return (
        <div className="em-admin-topbar sticky top-0 z-30 border-b border-black/[0.05] bg-[#F4F5F7]/85 backdrop-blur-md" data-testid="admin-content-topbar">
            <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5 md:px-8">
                <div className="flex items-center gap-2.5 text-[13px]">
                    <span className="text-muted-foreground">Адмін-панель</span>
                    <span className="text-muted-foreground/40">/</span>
                    <span className="font-semibold" data-testid="admin-topbar-section">{section?.label || "Редактор"}</span>
                    {editorTheme && editorTheme !== "default" && themeMeta ? (
                        <span
                            className="hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex"
                            style={{
                                borderColor: themeMeta.border,
                                backgroundColor: themeMeta.accentSoft,
                                color: themeMeta.accent,
                            }}
                            data-testid="admin-editor-theme-badge"
                        >
                            <Sparkles className="h-3 w-3" />
                            {themeMeta.label}
                        </span>
                    ) : null}
                </div>
                <div className="flex items-center gap-3">
                    <QuickThemeBar activeTheme={editorTheme} onSwitch={quickSwitch} />
                    <span className="hidden text-[12.5px] capitalize text-muted-foreground xl:block">{date}</span>
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors hover:border-accent hover:text-accent"
                        data-testid="admin-view-site-link"
                    >
                        Переглянути сайт
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                </div>
            </div>
        </div>
    );
}

function ContentBackdrop({ full = false, editorTheme = "default" }) {
    if (editorTheme !== "default") return null;
    return (
        <div className={`pointer-events-none fixed inset-0 hidden md:block ${full ? "" : "left-auto w-[calc(100%-18rem)]"}`} aria-hidden="true">
            <div className="admin-glow-a absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent opacity-[0.05] blur-3xl" />
            <div className="admin-glow-b absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-[#008A00] opacity-[0.04] blur-3xl" />
            <div
                className="admin-dots absolute inset-0 opacity-[0.35]"
                style={{ backgroundImage: "radial-gradient(rgba(20,22,26,0.05) 1px, transparent 1px)", backgroundSize: "26px 26px" }}
            />
        </div>
    );
}

function AdminShell() {
    const { pathname } = useLocation();
    const settings = useSettings();
    const bgKey = settings?.admin_bg || "light";
    const editorTheme = settings?.admin_editor_theme || "default";
    const [navLayout] = useNavLayout();
    const isTopLayout = navLayout === "top" || editorTheme === "tiptap";

    return (
        <div
            className={`admin-theme-${bgKey} admin-editor-${editorTheme} flex min-h-screen flex-col ${isTopLayout ? "md:flex-col" : "md:flex-row"}`}
            data-editor-theme={editorTheme}
            data-testid="admin-shell"
        >
            <Sidebar editorTheme={editorTheme} />
            <main className="admin-main relative min-w-0 flex-1 bg-[#F4F5F7]">
                <ContentBackdrop full={isTopLayout} editorTheme={editorTheme} />
                <AdminTopbar editorTheme={editorTheme} />
                <motion.div
                    key={`${pathname}-${editorTheme}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className={`relative z-10 mx-auto p-5 md:p-8 ${
                        editorTheme === "ghost"
                            ? "max-w-4xl"
                            : editorTheme === "notion"
                              ? "max-w-5xl"
                              : "max-w-6xl"
                    }`}
                >
                    <Routes>
                        <Route index element={<Leads />} />
                        <Route path="analytics" element={<AnalyticsAdmin />} />
                        <Route path="agent" element={<AgentAdmin />} />
                        <Route path="pages" element={<PagesAdmin />} />
                        <Route path="pages/:id" element={<PageEditor />} />
                        <Route path="menus" element={<MenuBuilder />} />
                        <Route path="lunos" element={<DesignConstructor />} />
                        <Route path="media" element={<MediaLibrary />} />
                        <Route path="blog" element={<BlogAdmin />} />
                        <Route path="blog/:id" element={<BlogEditor />} />
                        <Route path="settings" element={<SettingsAdmin />} />
                        <Route path="devtools" element={<DevToolsAdmin />} />
                        <Route path="security" element={<SecurityAdmin />} />
                        <Route path="simulation" element={<SimulationMode />} />
                    </Routes>
                </motion.div>
            </main>
        </div>
    );
}

export default function AdminApp() {
    const { user } = useAuth();
    return (
        <Routes>
            <Route path="login" element={user ? <Navigate to="/admin" replace /> : <Login />} />
            <Route
                path="*"
                element={
                    user === null ? <Loader /> : user ? <AdminShell /> : <Navigate to="/admin/login" replace />
                }
            />
        </Routes>
    );
}
