"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Snowflake, Sparkles, X } from "lucide-react";
import { useLang } from "@/context/LangContext";

const POOL = [4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 10];
const STORAGE_KEY = "em_discount";

const T = {
    cta: { ua: "Твоя знижка", ru: "Твоя скидка" },
    won: { ua: "Твоя знижка", ru: "Твоя скидка" },
    tierGold: { ua: "Золота записка", ru: "Золотая записка" },
    tierSilver: { ua: "Срібна записка", ru: "Серебряная записка" },
    tierBronze: { ua: "Бронзова записка", ru: "Бронзовая записка" },
    onRepair: { ua: "на ремонт холодильника", ru: "на ремонт холодильника" },
    hint: { ua: "Назвіть промокод майстру або вкажіть його в заявці", ru: "Назовите промокод мастеру или укажите его в заявке" },
    claim: { ua: "Отримати знижку", ru: "Получить скидку" },
    again: { ua: "Торкніться, щоб побачити ще раз", ru: "Нажмите, чтобы увидеть ещё раз" },
};

const TIERS = {
    gold: {
        label: T.tierGold,
        paper: "linear-gradient(135deg,#FEF3C7 0%,#FDE68A 30%,#F59E0B 65%,#B45309 100%)",
        border: "#D97706",
        text: "#451A03",
        glow: "0 0 60px rgba(245,158,11,0.55)",
    },
    silver: {
        label: T.tierSilver,
        paper: "linear-gradient(135deg,#FFFFFF 0%,#E2E8F0 35%,#B6C2D2 70%,#7C8DA6 100%)",
        border: "#94A3B8",
        text: "#1E293B",
        glow: "0 0 60px rgba(148,163,184,0.55)",
    },
    bronze: {
        label: T.tierBronze,
        paper: "linear-gradient(135deg,#F3D0A9 0%,#D8A066 35%,#A96B34 70%,#6B3A15 100%)",
        border: "#92400E",
        text: "#3B1D08",
        glow: "0 0 60px rgba(180,120,60,0.5)",
    },
};

function rollDiscount() {
    return POOL[Math.floor(Math.random() * POOL.length)];
}

function tierOf(v) {
    return v >= 9 ? "gold" : v >= 7 ? "silver" : "bronze";
}

function loadWon() {
    try {
        const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (!raw) return null;
        const v = Number(raw);
        return v >= 4 && v <= 10 ? v : null;
    } catch {
        return null;
    }
}

function CrackSvg({ visible }) {
    return (
        <motion.svg
            viewBox="0 0 100 40"
            className="pointer-events-none absolute inset-0 h-full w-full"
            initial={false}
            animate={{ opacity: visible ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            aria-hidden="true"
        >
            <g stroke="#E0F2FE" fill="none" strokeLinecap="round">
                <path d="M30 0 L37 9 L29 17 L39 25 L32 33 L35 40" strokeWidth="1.8" />
                <path d="M37 9 L47 13" strokeWidth="1.2" />
                <path d="M29 17 L20 22" strokeWidth="1.2" />
                <path d="M39 25 L48 29" strokeWidth="1.1" />
                <path d="M66 0 L61 8 L69 16 L62 24 L67 33 L64 40" strokeWidth="1.6" />
                <path d="M61 8 L53 12" strokeWidth="1.1" />
                <path d="M69 16 L78 20" strokeWidth="1.2" />
                <path d="M48 4 L52 12 L46 19 L51 27" strokeWidth="1.3" />
                <path d="M14 8 L19 15 L13 23" strokeWidth="1.1" />
                <path d="M84 10 L80 18 L86 26" strokeWidth="1.1" />
            </g>
        </motion.svg>
    );
}

function ColdMist() {
    const puffs = useMemo(
        () =>
            Array.from({ length: 8 }, (_, i) => ({
                left: `${4 + i * 12}%`,
                size: 20 + Math.random() * 26,
                delay: Math.random() * 0.8,
                drift: (Math.random() - 0.5) * 70,
                dur: 1.0 + Math.random() * 0.7,
            })),
        []
    );
    return (
        <div className="pointer-events-none absolute -inset-x-12 -top-16 bottom-0 z-10" data-testid="discount-cold-mist" aria-hidden="true">
            {puffs.map((p, i) => (
                <motion.span
                    key={i}
                    className="absolute rounded-full"
                    style={{
                        left: p.left,
                        bottom: -4,
                        width: p.size,
                        height: p.size,
                        backgroundColor: "rgba(224,242,254,0.85)",
                        filter: "blur(9px)",
                    }}
                    initial={{ y: 0, x: 0, opacity: 0, scale: 0.5 }}
                    animate={{ y: -75, x: p.drift, opacity: [0, 0.95, 0], scale: 1.7 }}
                    transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeOut" }}
                />
            ))}
        </div>
    );
}

function Chest({ opened }) {
    return (
        <div className="relative h-44 w-56" style={{ perspective: 900 }} data-testid="discount-chest">
            <div
                className="absolute bottom-0 h-32 w-full overflow-hidden rounded-b-2xl rounded-t-md shadow-[0_30px_60px_rgba(0,0,0,0.35)]"
                style={{ background: "linear-gradient(160deg,#8B5A2B 0%,#6B3F17 55%,#4A2A0D 100%)" }}
            >
                <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2" style={{ background: "linear-gradient(90deg,#F59E0B,#FDE68A,#F59E0B)" }} />
                <div className="absolute inset-x-3 top-3 h-1.5 rounded-full bg-white/10" />
                <div className="absolute inset-x-3 top-7 h-1.5 rounded-full bg-white/5" />
            </div>
            <motion.div
                className="absolute left-0 top-4 h-12 w-full rounded-t-2xl"
                style={{
                    background: "linear-gradient(160deg,#A06B33 0%,#7C4E1D 60%,#54300F 100%)",
                    transformOrigin: "50% 0%",
                    transformStyle: "preserve-3d",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
                }}
                initial={false}
                animate={{ rotateX: opened ? -118 : 0, y: opened ? -4 : 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 14 }}
                data-testid="discount-chest-lid"
            >
                <div className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2" style={{ background: "linear-gradient(90deg,#F59E0B,#FDE68A,#F59E0B)" }} />
                <div className="absolute left-1/2 top-full h-5 w-9 -translate-x-1/2 -translate-y-1 rounded-md border-2 border-amber-200 bg-amber-500 shadow" />
            </motion.div>
            {opened ? (
                <motion.div
                    className="absolute left-1/2 top-6 h-10 w-40 rounded-full"
                    style={{
                        background: "radial-gradient(ellipse at center, rgba(253,230,138,0.9), rgba(253,230,138,0))",
                        marginLeft: "-5rem",
                    }}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1.4 }}
                    transition={{ duration: 0.5 }}
                    aria-hidden="true"
                />
            ) : null}
        </div>
    );
}

export default function DiscountGame() {
    const { pick } = useLang();
    const [phase, setPhase] = useState("idle"); // idle | crack | burst | box | note | done
    const [discount, setDiscount] = useState(() => loadWon());
    const timers = useRef([]);

    const particles = useMemo(
        () =>
            Array.from({ length: 20 }, (_, i) => ({
                angle: (i / 20) * Math.PI * 2 + Math.random() * 0.4,
                dist: 90 + Math.random() * 100,
                size: 5 + Math.random() * 10,
                color: ["#E0F2FE", "#BAE6FD", "#7DD3FC", "#FFFFFF", "#38BDF8"][i % 5],
                delay: Math.random() * 0.08,
                rot: Math.random() * 320 - 160,
                shard: i % 3 !== 0,
            })),
        []
    );

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    const start = () => {
        if (phase !== "idle") return;
        const value = discount ?? rollDiscount();
        setDiscount(value);
        try {
            if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, String(value));
        } catch {}
        setPhase("crack");
        timers.current = [
            setTimeout(() => setPhase("burst"), 950),
            setTimeout(() => setPhase("box"), 1400),
            setTimeout(() => setPhase("note"), 2350),
            setTimeout(() => setPhase("done"), 3050),
        ];
    };

    const reset = () => {
        timers.current.forEach(clearTimeout);
        setPhase("idle");
    };

    const claim = () => {
        reset();
        const el = document.querySelector("#zayavka");
        if (el) el.scrollIntoView({ behavior: "smooth" });
    };

    const tier = TIERS[tierOf(discount ?? 4)];
    const playing = phase !== "idle";

    return (
        <section className="py-14 md:py-20" data-testid="discount-game">
            <div className="mx-auto flex max-w-[1200px] flex-col items-center px-6 md:px-10">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                    <Sparkles className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
                    {pick({ ua: "Гра для клієнтів", ru: "Игра для клиентов" })}
                </p>
                <div className="relative mt-5">
                    {phase === "crack" ? <ColdMist /> : null}
                    <motion.button
                        type="button"
                        onMouseEnter={start}
                        onClick={start}
                        className="relative inline-flex items-center gap-3 overflow-visible rounded-full border border-white/70 px-10 py-5 text-lg font-bold text-white shadow-[0_16px_44px_rgba(14,116,233,0.5)]"
                        style={{ background: "linear-gradient(135deg,#7DD3FC 0%,#38BDF8 32%,#0A44CA 78%,#0836A3 100%)" }}
                        data-testid="discount-game-button"
                        initial={false}
                        animate={
                            phase === "crack"
                                ? { x: [0, -7, 7, -6, 6, -4, 4, -2, 2, 0], rotate: [0, -2.5, 2.5, -2, 2, -1, 1, 0], scale: [1, 1.04, 1.08, 1.13, 1.18] }
                                : phase === "burst"
                                  ? { scale: [1.18, 1.35, 0], opacity: [1, 1, 0], rotate: [0, 8, -14] }
                                  : { x: 0, rotate: 0, scale: 1, opacity: 1 }
                        }
                        transition={
                            phase === "crack"
                                ? { duration: 0.95, ease: "easeInOut" }
                                : phase === "burst"
                                  ? { duration: 0.45, ease: "easeIn" }
                                  : { duration: 0.3 }
                        }
                        aria-label={pick(T.cta)}
                    >
                        <Snowflake className="h-6 w-6" aria-hidden="true" />
                        {discount && phase === "idle" ? `${pick(T.won)} −${discount}%` : pick(T.cta)}
                        <CrackSvg visible={phase === "crack"} />
                        <span
                            className="pointer-events-none absolute inset-0 rounded-full"
                            style={{
                                backgroundImage:
                                    "radial-gradient(circle at 18% 22%, rgba(255,255,255,0.55) 0%, transparent 22%), radial-gradient(circle at 78% 70%, rgba(255,255,255,0.35) 0%, transparent 20%), radial-gradient(circle at 55% 15%, rgba(224,242,254,0.4) 0%, transparent 18%)",
                            }}
                            aria-hidden="true"
                        />
                        <span className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.45)_50%,transparent_70%)] bg-[length:250%_100%] animate-[shimmer_2.6s_linear_infinite]" aria-hidden="true" />
                    </motion.button>

                    {phase === "burst" || phase === "box" ? (
                        <div className="pointer-events-none absolute left-1/2 top-1/2" data-testid="discount-explosion">
                            {particles.map((p, i) => (
                                <motion.span
                                    key={i}
                                    className="absolute"
                                    style={{
                                        width: p.size,
                                        height: p.size,
                                        backgroundColor: p.color,
                                        borderRadius: p.shard ? "2px" : "50%",
                                        clipPath: p.shard ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" : undefined,
                                        boxShadow: p.shard ? "0 0 6px rgba(186,230,253,0.9)" : "none",
                                    }}
                                    initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                                    animate={{
                                        x: Math.cos(p.angle) * p.dist,
                                        y: Math.sin(p.angle) * p.dist,
                                        opacity: 0,
                                        scale: 0.25,
                                        rotate: p.rot,
                                    }}
                                    transition={{ duration: 0.85, delay: p.delay, ease: "easeOut" }}
                                />
                            ))}
                            <motion.span
                                className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-4 border-sky-200"
                                initial={{ scale: 0.2, opacity: 0.9 }}
                                animate={{ scale: 2.6, opacity: 0 }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                            />
                            <motion.span
                                className="absolute -left-16 -top-16 h-32 w-32 rounded-full"
                                style={{ background: "radial-gradient(circle, rgba(224,242,254,0.75), rgba(224,242,254,0))" }}
                                initial={{ scale: 0.3, opacity: 1 }}
                                animate={{ scale: 2.2, opacity: 0 }}
                                transition={{ duration: 0.9, ease: "easeOut" }}
                            />
                        </div>
                    ) : null}
                </div>
                <p className="mt-4 text-[13px] text-muted-foreground">
                    {discount ? pick(T.again) : pick({ ua: "Наведіть курсор або торкніться — дізнайтесь свою знижку від 4% до 10%", ru: "Наведите курсор или коснитесь — узнайте свою скидку от 4% до 10%" })}
                </p>
            </div>

            <AnimatePresence>
                {phase === "box" || phase === "note" || phase === "done" ? (
                    <motion.div
                        className="fixed inset-0 z-[90] flex items-center justify-center bg-[#14161A]/70 p-6 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="dialog"
                        aria-modal="true"
                        data-testid="discount-overlay"
                        onClick={phase === "done" ? reset : undefined}
                    >
                        <div className="relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                            <motion.div
                                initial={{ y: 260, scale: 0.3, rotate: -14, opacity: 0 }}
                                animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 90, damping: 13 }}
                            >
                                <Chest opened={phase === "note" || phase === "done"} />
                            </motion.div>

                            <AnimatePresence>
                                {phase === "note" || phase === "done" ? (
                                    <div className="absolute -top-44 left-1/2 z-10 w-[270px] -translate-x-1/2 sm:-top-52 sm:w-[320px]">
                                        <motion.div
                                            key="note"
                                            initial={{ y: 190, scale: 0.15, rotate: -18, opacity: 0 }}
                                            animate={{ y: 0, scale: 1, rotate: -3, opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ type: "spring", stiffness: 110, damping: 13, delay: 0.15 }}
                                            data-testid="discount-note"
                                        >
                                            <div
                                                className="rounded-2xl border-2 p-6 text-center shadow-2xl"
                                                style={{ background: tier.paper, borderColor: tier.border, color: tier.text, boxShadow: tier.glow }}
                                            >
                                                <p className="text-[11px] font-bold uppercase tracking-[0.25em]">{pick(tier.label)}</p>
                                                <p className="mt-2 font-serif text-6xl font-semibold leading-none" data-testid="discount-note-value">
                                                    −{discount}%
                                                </p>
                                                <p className="mt-2 text-[14px] font-semibold">{pick(T.onRepair)}</p>
                                                <p className="mx-auto mt-3 inline-block rounded-lg border border-current/30 bg-white/25 px-3 py-1 font-mono text-[13px] font-bold tracking-widest" data-testid="discount-promo-code">
                                                    FRIDGE-{discount}
                                                </p>
                                                <p className="mt-3 text-[11.5px] opacity-80">{pick(T.hint)}</p>
                                            </div>
                                        </motion.div>
                                    </div>
                                ) : null}
                            </AnimatePresence>

                            {phase === "done" ? (
                                <motion.div
                                    className="mt-8 flex flex-col items-center gap-3"
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                >
                                    <button
                                        type="button"
                                        onClick={claim}
                                        className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#14161A] transition-transform hover:scale-105"
                                        data-testid="discount-claim-button"
                                    >
                                        {pick(T.claim)}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={reset}
                                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/70 transition-colors hover:text-white"
                                        data-testid="discount-close-button"
                                    >
                                        <X className="h-4 w-4" aria-hidden="true" />
                                        {pick({ ua: "Закрити", ru: "Закрыть" })}
                                    </button>
                                </motion.div>
                            ) : null}
                        </div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </section>
    );
}
