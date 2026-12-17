import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "@/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
    Activity,
    AirVent,
    ArrowRight,
    ArrowUpRight,
    Check,
    CheckCircle2,
    Clock,
    CloudSnow,
    Cpu,
    Disc,
    Droplets,
    Fan,
    Filter,
    Flame,
    Gauge,
    Hand,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    ShieldCheck,
    Snowflake,
    Sparkles,
    Star,
    ThermometerSnowflake,
    WashingMachine,
    Waves,
    Wind,
    Wrench,
    Zap,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Reveal, { EASE, SectionHead } from "@/components/site/Reveal";
import Marquee from "@/components/site/Marquee";
import DiscountGame from "@/components/site/DiscountGame";
import WarrantyCardSite from "@/components/site/WarrantyCardSite";
import { LeadForm, FormContainer } from "@/components/site/LeadForm";
import { STR } from "@/i18n";
import { useLang } from "@/context/LangContext";
import { phoneToTel, useSettings } from "@/hooks/useSiteData";
import { imgSrc, REPAIR_CATEGORIES } from "@/admin/fields";

const CONTAINER = "mx-auto max-w-[1200px] px-6 md:px-10";

function scrollToHash(hash) {
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: "smooth" });
}

function CTAButton({ label, link }) {
    const cls =
        "group inline-flex items-center gap-2.5 rounded-full bg-accent px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover";
    const arrow = <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />;
    if (!link || link.startsWith("#")) {
        return (
            <button className={cls} onClick={() => scrollToHash(link || "#zayavka")} data-testid="hero-cta-button">
                {label}
                {arrow}
            </button>
        );
    }
    return (
        <Link className={cls} to={link} data-testid="hero-cta-link">
            {label}
            {arrow}
        </Link>
    );
}

function HeroBadge() {
    const { pick } = useLang();
    return (
        <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-white/90 p-4 pr-6 shadow-[0_16px_48px_rgba(0,0,0,0.10)] backdrop-blur-xl md:left-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[13.5px] font-semibold leading-tight">
                {pick(STR.warranty)}
                <span className="block font-normal text-muted-foreground">{pick(STR.noWeekends)}</span>
            </span>
        </div>
    );
}

function HeroTrust() {
    const { pick } = useLang();
    const items = [STR.freeVisit, STR.noWeekends, STR.warranty];
    return (
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {items.map((s, i) => (
                <li key={i} className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
                    <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {pick(s)}
                </li>
            ))}
        </ul>
    );
}

function HeroBlock({ b }) {
    const { pick } = useLang();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
    const imgY = useTransform(scrollYProgress, [0, 1], [0, 90]);
    const title = pick(b.title);
    const lines = title.split("\n");
    return (
        <section ref={ref} className="relative overflow-hidden pb-14 md:pb-20">
            <div className="noise-overlay" aria-hidden="true" />
            <div className={`${CONTAINER} grid items-center gap-12 pt-[120px] md:pt-[150px] lg:grid-cols-[1.12fr_1fr] lg:gap-16`}>
                <div>
                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
                        className="text-xs font-semibold uppercase tracking-[0.22em] text-accent"
                        data-testid="hero-eyebrow"
                    >
                        {pick(b.eyebrow)}
                    </motion.p>
                    <h1
                        className="mt-6 font-serif text-[44px] font-medium leading-[0.95] tracking-tight sm:text-6xl lg:text-[76px]"
                        data-testid="hero-title"
                    >
                        {lines.map((line, i) => (
                            <span key={i} className="block overflow-hidden pb-1">
                                <motion.span
                                    className="block"
                                    initial={{ y: "112%" }}
                                    animate={{ y: 0 }}
                                    transition={{ duration: 0.95, delay: 0.15 + i * 0.13, ease: EASE }}
                                >
                                    {line}
                                </motion.span>
                            </span>
                        ))}
                    </h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
                        className="mt-6 max-w-lg text-[16px] leading-relaxed text-muted-foreground"
                        data-testid="hero-subtitle"
                    >
                        {pick(b.subtitle)}
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.7, ease: EASE }}
                        className="mt-9 flex flex-wrap items-center gap-4"
                    >
                        <CTAButton label={pick(b.ctaLabel)} link={b.ctaLink} />
                        <HeroTrust />
                    </motion.div>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
                    className="relative"
                >
                    <motion.div style={{ y: imgY }} className="relative">
                        <div className="relative overflow-hidden rounded-2xl shadow-[0_32px_80px_rgba(10,68,202,0.16)]">
                            <motion.img
                                src={b.image}
                                initial={{ scale: 1.1 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 1.8, ease: EASE }}
                                className="aspect-[4/5] w-full object-cover"
                                alt={title.replace(/\n/g, " ")}
                                data-testid="hero-image"
                            />
                            <div className="absolute inset-0 bg-gradient-to-tr from-accent/25 via-transparent to-transparent" aria-hidden="true" />
                        </div>
                        <HeroBadge />
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}

function ServicesBlock({ b }) {
    const { pick, lang } = useLang();
    const spans = ["md:col-span-8 md:row-span-2", "md:col-span-4", "md:col-span-4", "md:col-span-12"];
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <Reveal delay={0.1} className="mt-12">
                    <div className="grid grid-cols-1 gap-5 md:auto-rows-[280px] md:grid-cols-12" data-testid="services-bento">
                        {(b.items || []).map((item, i) => (
                            <Link
                                key={i}
                                to={item.link || "/"}
                                className={`group relative overflow-hidden rounded-2xl min-h-[280px] ${spans[i] || "md:col-span-4"}`}
                                data-testid={`service-card-${i}`}
                            >
                                <img
                                    src={item.image}
                                    alt={pick(item.title)}
                                    loading="lazy"
                                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" aria-hidden="true" />
                                <div className="relative flex h-full flex-col justify-end p-7 md:p-9">
                                    <h3 className="font-serif text-2xl font-medium text-white md:text-3xl">{pick(item.title)}</h3>
                                    <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/80">{pick(item.text)}</p>
                                    <span className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-white">
                                        {STR.more[lang]}
                                        <ArrowUpRight
                                            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

const ICON_MAP = {
    snowflake: Snowflake,
    thermometer: ThermometerSnowflake,
    droplets: Droplets,
    gauge: Gauge,
    fan: Fan,
    cpu: Cpu,
    washing: WashingMachine,
    disc: Disc,
    waves: Waves,
    flame: Flame,
    activity: Activity,
    dishwasher: Sparkles,
    sparkles: Sparkles,
    filter: Filter,
    wind: Wind,
    airvent: AirVent,
    cloudSnow: CloudSnow,
    wrench: Wrench,
    shield: ShieldCheck,
    zap: Zap,
    clock: Clock,
    checkCircle: CheckCircle2,
};

function getSpectacularIconMotion(iconId) {
    switch (iconId) {
        case "snowflake":
            return {
                rotate: [0, 180, 360],
                scale: [1, 1.14, 1],
                transition: { duration: 7, repeat: Infinity, ease: "easeInOut" },
            };
        case "thermometer":
            return {
                y: [0, -3, 1, 0],
                scale: [1, 1.16, 0.96, 1],
                transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
            };
        case "droplets":
            return {
                y: [-2, 4, -2],
                scale: [0.95, 1.15, 0.95],
                transition: { duration: 1.9, repeat: Infinity, ease: "easeInOut" },
            };
        case "gauge":
            return {
                rotate: [-18, 22, -12, 18, -18],
                scale: [1, 1.08, 1],
                transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" },
            };
        case "fan":
        case "disc":
            return {
                rotate: [0, 360],
                transition: { duration: 2.1, repeat: Infinity, ease: "linear" },
            };
        case "cpu":
            return {
                scale: [1, 1.13, 1],
                boxShadow: [
                    "0 0 0 0 rgba(10,68,202,0.0)",
                    "0 0 0 7px rgba(10,68,202,0.16)",
                    "0 0 0 0 rgba(10,68,202,0.0)",
                ],
                transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
            };
        case "washing":
            return {
                rotate: [-14, 14, -8, 12, -14],
                y: [0, -2, 1, -1, 0],
                transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
            };
        case "waves":
            return {
                x: [-3, 3, -3],
                y: [0, -2.5, 0],
                transition: { duration: 2.1, repeat: Infinity, ease: "easeInOut" },
            };
        case "flame":
            return {
                scale: [1, 1.18, 0.96, 1.14, 1],
                y: [0, -2.5, 0, -1.5, 0],
                transition: { duration: 1.7, repeat: Infinity, ease: "easeInOut" },
            };
        case "activity":
            return {
                scaleX: [1, 1.16, 0.92, 1.1, 1],
                scaleY: [1, 0.9, 1.14, 0.95, 1],
                transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
            };
        case "dishwasher":
        case "sparkles":
            return {
                rotate: [0, 15, -15, 0],
                scale: [1, 1.2, 0.95, 1.15, 1],
                transition: { duration: 2.3, repeat: Infinity, ease: "easeInOut" },
            };
        case "filter":
            return {
                y: [0, 2.5, -2.5, 0],
                rotate: [0, -8, 8, 0],
                transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" },
            };
        case "wind":
        case "airvent":
            return {
                x: [-2, 4, -2],
                scale: [1, 1.1, 1],
                transition: { duration: 2.0, repeat: Infinity, ease: "easeInOut" },
            };
        case "cloudSnow":
            return {
                y: [-2, 2.5, -2],
                scale: [1, 1.1, 1],
                transition: { duration: 2.7, repeat: Infinity, ease: "easeInOut" },
            };
        case "wrench":
            return {
                rotate: [0, -22, 18, -10, 0],
                scale: [1, 1.12, 1],
                transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
            };
        case "shield":
            return {
                scale: [1, 1.12, 1],
                y: [0, -2, 0],
                transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
            };
        case "zap":
            return {
                scale: [1, 1.24, 0.92, 1.18, 1],
                rotate: [0, -8, 8, 0],
                transition: { duration: 1.35, repeat: Infinity, ease: "easeInOut" },
            };
        case "clock":
            return {
                rotate: [0, 360],
                transition: { duration: 9, repeat: Infinity, ease: "linear" },
            };
        case "checkCircle":
        default:
            return {
                scale: [1, 1.12, 1],
                transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
            };
    }
}

function getCustomIconMotion(animType) {
    switch (animType) {
        case "static":
            return {};
        case "spin":
            return {
                rotate: [0, 360],
                transition: { duration: 4.5, repeat: Infinity, ease: "linear" },
            };
        case "float":
            return {
                y: [-3, 3, -3],
                transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
            };
        case "wiggle":
            return {
                rotate: [-10, 10, -7, 8, -10],
                transition: { duration: 1.9, repeat: Infinity, ease: "easeInOut" },
            };
        case "pulse":
        default:
            return {
                scale: [1, 1.15, 0.97, 1.12, 1],
                transition: { duration: 2.1, repeat: Infinity, ease: "easeInOut" },
            };
    }
}

function hexToRgbTuple(hex, fallback = "10, 68, 202") {
    if (!hex || typeof hex !== "string") return fallback;
    const clean = hex.trim().replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
}

function AnimatedRepairIcon({ iconId, customIconUrl, customIconAnim, mode, accentColor }) {
    const rgb = hexToRgbTuple(accentColor);
    const isNordic = mode === "nordic";
    const isBentoHero = mode === "bento";

    if (customIconUrl) {
        return (
            <motion.span
                animate={getCustomIconMotion(customIconAnim)}
                style={{ boxShadow: `0 8px 22px rgba(${rgb}, 0.16)` }}
                className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-110 ${
                    isNordic ? "rounded-xl border border-slate-200 bg-white" : "rounded-2xl border border-white/80 bg-white/90"
                }`}
                aria-hidden="true"
            >
                <img src={imgSrc(customIconUrl)} alt="" className="h-8 w-8 object-contain" />
            </motion.span>
        );
    }

    const IconComp = ICON_MAP[iconId] || Snowflake;
    const anim = getSpectacularIconMotion(iconId);

    return (
        <motion.span
            animate={anim}
            style={
                isBentoHero
                    ? { backgroundColor: accentColor, color: "#FFFFFF" }
                    : isNordic
                    ? { backgroundColor: "#F1F5F9", color: accentColor, borderColor: "#E2E8F0" }
                    : { color: accentColor, boxShadow: `0 8px 22px rgba(${rgb}, 0.16)` }
            }
            className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                isNordic ? "rounded-xl border" : "rounded-2xl border border-white/80 bg-white/85"
            }`}
            aria-hidden="true"
        >
            <IconComp className="h-5 w-5" />
        </motion.span>
    );
}

function getCardSpan(index, total, effectiveMode, tileSize, featured) {
    if (tileSize === "compact") return "md:col-span-6 lg:col-span-4";
    if (tileSize === "expanded") return featured ? "md:col-span-12 lg:col-span-6" : "md:col-span-6 lg:col-span-6";
    if (tileSize === "balanced") return "md:col-span-6 lg:col-span-4";

    if (effectiveMode === "nordic") {
        return featured ? "md:col-span-6 lg:col-span-6" : "md:col-span-6 lg:col-span-4";
    }
    if (effectiveMode === "glass") {
        if (featured) return "md:col-span-6 lg:col-span-6";
        if (total >= 4 && index % 3 === 0) return "md:col-span-6 lg:col-span-7";
        if (total >= 4 && index % 3 === 1) return "md:col-span-6 lg:col-span-5";
        return "md:col-span-6 lg:col-span-4";
    }
    if (featured) return "md:col-span-6 lg:col-span-6";
    if (total >= 5 && index === 0) return "md:col-span-6 lg:col-span-6";
    if (total >= 6 && index === 3) return "md:col-span-6 lg:col-span-5";
    if (total >= 6 && index === 4) return "md:col-span-6 lg:col-span-7";
    return "md:col-span-6 lg:col-span-4";
}

function resolveCardMode(blockStyle, itemCardStyle, index) {
    if (itemCardStyle && itemCardStyle !== "auto") return itemCardStyle;
    if (blockStyle === "mix") {
        const cycle = ["bento", "glass", "nordic"];
        return cycle[index % cycle.length];
    }
    return blockStyle || "bento";
}

function buildCustomShadow(item, mode, accentColor, defaultRgb) {
    const style = item.shadowStyle && item.shadowStyle !== "auto" ? item.shadowStyle : mode === "nordic" ? "soft" : "colored";
    if (style === "flat") return "none";

    const shadowRgb = item.shadowColor ? hexToRgbTuple(item.shadowColor, defaultRgb) : style === "soft" ? "15, 23, 42" : defaultRgb;
    const alpha = Math.min(Math.max((Number(item.shadowOpacity ?? 12)) / 100, 0), 0.65);
    const blur = Number(item.shadowBlur ?? 32);
    const x = Number(item.shadowOffsetX ?? 0);
    const y = Number(item.shadowOffsetY ?? 14);

    if (style === "glow") {
        return `0 0 ${Math.max(blur, 24)}px rgba(${shadowRgb}, ${Math.min(alpha + 0.12, 0.7)})`;
    }
    if (style === "elevated") {
        return `${x}px ${Math.max(y + 6, 16)}px ${Math.max(blur + 12, 40)}px rgba(${shadowRgb}, ${Math.min(alpha + 0.06, 0.7)}), 0 4px 12px rgba(15, 23, 42, 0.06)`;
    }
    return `${x}px ${y}px ${blur}px rgba(${shadowRgb}, ${alpha})`;
}

function BentoGlassCard({
    item,
    index,
    total,
    blockStyle,
    tileSize,
    blockTileScale,
    glassOpacity,
    matteLevel,
    blurPx,
    accentColor,
    ctaText,
    defaultLink,
    lang,
    pick,
    onNavigateTarget,
}) {
    const [glow, setGlow] = useState({ x: 50, y: 20, active: false });
    const [tearing, setTearing] = useState(false);
    const tearTimerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (tearTimerRef.current) clearTimeout(tearTimerRef.current);
        };
    }, []);

    const mode = resolveCardMode(blockStyle, item.cardStyle, index);
    const featured = Boolean(item.featured);
    const isPromo = Boolean(item.isPromo);
    const badge = pick(item.badge);
    const price = pick(item.price);
    const desc = pick(item.text);
    const title = pick(item.title);
    const target = item.link || defaultLink;

    const rgb = hexToRgbTuple(accentColor);
    const opacityAlpha = Math.min(Math.max(Number(glassOpacity) / 100, 0.15), 1);
    const matteWhiteMix = Math.min(Math.max(Number(matteLevel) / 100, 0), 1);
    const blurValue = Number(blurPx) || 0;

    const combinedScale = ((Number(blockTileScale) || 100) / 100) * ((Number(item.cardScale) || 100) / 100);
    const sx = (Number(item.stretchX) || 100) / 100;
    const sy = (Number(item.stretchY) || 100) / 100;
    const finalScaleX = Number((combinedScale * sx).toFixed(3));
    const finalScaleY = Number((combinedScale * sy).toFixed(3));
    const tiltDeg = Number(item.tiltDeg) || 0;

    const rTL = Number(item.deformTopLeft ?? (mode === "nordic" ? 18 : 24));
    const rTR = Number(item.deformTopRight ?? (mode === "nordic" ? 18 : 24));
    const rBR = Number(item.deformBottomRight ?? (mode === "nordic" ? 18 : 24));
    const rBL = Number(item.deformBottomLeft ?? (mode === "nordic" ? 18 : 24));

    const hasCustomHue = typeof item.bgHue === "number" && item.bgHue >= 0;
    const sat = Number(item.bgSaturation ?? 65);
    const light = Number(item.bgLightness ?? 95);

    const baseBg = hasCustomHue
        ? `hsla(${item.bgHue}, ${sat}%, ${light}%, ${opacityAlpha})`
        : mode === "nordic"
        ? `rgba(255, 255, 255, ${Math.max(opacityAlpha, 0.92)})`
        : mode === "glass"
        ? `rgba(${Math.round(244 + 11 * matteWhiteMix)}, ${Math.round(248 + 7 * matteWhiteMix)}, 255, ${opacityAlpha})`
        : featured
        ? `rgba(${rgb}, ${0.05 + 0.05 * (1 - matteWhiteMix)})`
        : `rgba(255, 255, 255, ${Math.max(0.72, opacityAlpha * (0.65 + 0.35 * matteWhiteMix))})`;

    const promoPulseAnimate = isPromo
        ? {
              scale: [1, 1.018, 1],
              backgroundColor: [
                  baseBg,
                  hasCustomHue ? `hsla(${(item.bgHue + 38) % 360}, ${Math.min(sat + 15, 100)}%, ${Math.max(light - 6, 72)}%, ${opacityAlpha})` : `rgba(${rgb}, 0.14)`,
                  hasCustomHue ? `hsla(${(item.bgHue + 330) % 360}, ${Math.min(sat + 12, 100)}%, ${Math.max(light - 4, 74)}%, ${opacityAlpha})` : "rgba(251, 191, 36, 0.14)",
                  baseBg,
              ],
              transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
          }
        : undefined;

    const surfaceStyle = {
        backgroundColor: baseBg,
        borderColor: isPromo ? accentColor : featured ? (mode === "nordic" ? accentColor : `rgba(${rgb}, 0.55)`) : mode === "nordic" ? "#E2E8F0" : `rgba(${rgb}, 0.2)`,
        backdropFilter: mode === "glass" ? `blur(${blurValue}px) saturate(${110 + Math.round(matteLevel * 0.4)}%)` : blurValue ? `blur(${Math.round(blurValue * 0.6)}px)` : undefined,
        borderRadius: `${rTL}px ${rTR}px ${rBR}px ${rBL}px`,
        boxShadow: buildCustomShadow(item, mode, accentColor, rgb),
        transform: `scale(${finalScaleX}, ${finalScaleY}) rotate(${tiltDeg}deg)`,
    };

    const bgUrl = item.bgImageUrl ? imgSrc(item.bgImageUrl) : "";
    const bgFit = item.bgImageFit || "cover";
    const bgImgAlpha = Math.min(Math.max((Number(item.bgImageOpacity ?? 28)) / 100, 0.05), 1);

    const handleMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        setGlow({ x, y, active: true });
    };

    const handleTearAndGo = (e) => {
        e.preventDefault();
        if (tearing) return;
        setTearing(true);
        tearTimerRef.current = setTimeout(() => {
            onNavigateTarget(target);
        }, 780);
    };

    const padCls = tileSize === "compact" ? "p-5" : tileSize === "expanded" ? "p-7 md:p-9" : "p-6 md:p-7";

    return (
        <motion.article
            layout
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={promoPulseAnimate || { opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.28, ease: EASE }}
            onMouseMove={handleMove}
            onMouseLeave={() => setGlow((g) => ({ ...g, active: false }))}
            style={surfaceStyle}
            className={`group relative flex flex-col justify-between overflow-hidden border transition-all duration-300 hover:-translate-y-1 ${padCls} ${getCardSpan(
                index,
                total,
                mode,
                tileSize,
                featured
            )}`}
            data-testid={`price-bento-card-${index}`}
        >
            {bgUrl ? (
                bgFit === "tile" ? (
                    <div
                        className="pointer-events-none absolute inset-0 transition-transform duration-500 group-hover:scale-105"
                        style={{
                            opacity: bgImgAlpha,
                            backgroundImage: `url("${bgUrl}")`,
                            backgroundRepeat: "repeat",
                            backgroundSize: "120px 120px",
                        }}
                        aria-hidden="true"
                    />
                ) : (
                    <img
                        src={bgUrl}
                        alt=""
                        loading="lazy"
                        style={{ opacity: bgImgAlpha }}
                        className={`pointer-events-none absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                            bgFit === "contain" ? "object-contain p-4" : "object-cover"
                        }`}
                        aria-hidden="true"
                    />
                )
            ) : null}

            {mode !== "nordic" ? (
                <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                        opacity: glow.active ? 1 : 0,
                        background: `radial-gradient(250px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.78), rgba(${rgb}, 0.12) 45%, transparent 75%)`,
                    }}
                    aria-hidden="true"
                />
            ) : null}

            <div className="relative">
                <div className="flex items-start justify-between gap-4">
                    <AnimatedRepairIcon
                        iconId={item.icon || "snowflake"}
                        customIconUrl={item.customIconUrl}
                        customIconAnim={item.customIconAnim || "pulse"}
                        mode={mode}
                        accentColor={accentColor}
                    />
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {isPromo ? (
                            <motion.span
                                animate={{ scale: [1, 1.08, 1] }}
                                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                                style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
                                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-xs"
                            >
                                {lang === "ru" ? "Акция" : "Акція"}
                            </motion.span>
                        ) : null}
                        {blockStyle === "mix" ? (
                            <span className="rounded-full border border-border/70 bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                {mode}
                            </span>
                        ) : null}
                        {badge ? (
                            <span
                                style={
                                    featured
                                        ? { backgroundColor: accentColor, color: "#FFFFFF" }
                                        : { color: accentColor, borderColor: `rgba(${rgb}, 0.25)` }
                                }
                                className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                                    featured ? "" : "border bg-white/85"
                                }`}
                            >
                                {badge}
                            </span>
                        ) : null}
                    </div>
                </div>

                <h3
                    className={`mt-5 font-medium leading-snug text-foreground ${
                        mode === "nordic" ? "font-sans text-xl md:text-2xl tracking-tight" : "font-serif text-2xl md:text-[26px]"
                    }`}
                >
                    {title}
                </h3>

                {desc ? <p className="mt-2.5 text-[14px] leading-relaxed text-muted-foreground">{desc}</p> : null}
            </div>

            {/* Зона ціни з лінією відриву та анімацією руки */}
            <div className="relative mt-7 pt-5">
                <div
                    className="pointer-events-none absolute left-0 right-0 top-0 flex items-center"
                    aria-hidden="true"
                >
                    <span className="h-2.5 w-2.5 -translate-x-1 rounded-full border border-border/80 bg-white" />
                    <span className="flex-1 border-t-2 border-dashed border-foreground/25" />
                    <span className="h-2.5 w-2.5 translate-x-1 rounded-full border border-border/80 bg-white" />
                </div>

                {tearing ? (
                    <motion.div
                        initial={{ scaleX: 0, opacity: 0.9 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.42, ease: "easeInOut" }}
                        style={{ backgroundColor: accentColor, transformOrigin: "left center" }}
                        className="pointer-events-none absolute left-1 right-1 top-0 z-20 h-[2px]"
                        aria-hidden="true"
                    />
                ) : null}

                <AnimatePresence>
                    {tearing ? (
                        <motion.div
                            initial={{ x: "-18%", y: 18, rotate: -26, opacity: 0, scale: 0.85 }}
                            animate={{
                                x: ["0%", "55%", "105%"],
                                y: [14, -6, -26],
                                rotate: [-22, -8, 12],
                                opacity: [1, 1, 0],
                                scale: [1, 1.08, 0.96],
                            }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.72, ease: "easeInOut" }}
                            style={{ backgroundColor: accentColor }}
                            className="pointer-events-none absolute -top-4 left-2 z-30 flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg"
                            aria-hidden="true"
                        >
                            <Hand className="h-4 w-4" />
                        </motion.div>
                    ) : null}
                </AnimatePresence>

                <div className="relative flex flex-wrap items-end justify-between gap-4">
                    <motion.div
                        animate={
                            tearing
                                ? {
                                      y: -18,
                                      x: 16,
                                      rotate: 11,
                                      opacity: 0,
                                      scale: 0.94,
                                      transition: { duration: 0.58, delay: 0.14, ease: "easeIn" },
                                  }
                                : { y: 0, x: 0, rotate: 0, opacity: 1, scale: 1 }
                        }
                    >
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                            {lang === "ru" ? "Стоимость" : "Вартість"}
                        </span>
                        <p
                            style={{ color: accentColor }}
                            className="mt-0.5 font-serif text-2xl font-semibold tracking-tight md:text-3xl"
                            data-testid={`price-bento-value-${index}`}
                        >
                            {price}
                        </p>
                    </motion.div>

                    <button
                        type="button"
                        onClick={handleTearAndGo}
                        disabled={tearing}
                        style={
                            featured || mode === "bento"
                                ? { backgroundColor: accentColor, color: "#FFFFFF" }
                                : { borderColor: `rgba(${rgb}, 0.3)` }
                        }
                        className={`inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-semibold transition-all disabled:opacity-80 ${
                            mode === "nordic" ? "rounded-xl" : "rounded-full"
                        } ${featured || mode === "bento" ? "hover:opacity-90" : "border bg-white/90 text-foreground hover:opacity-95"}`}
                        data-testid={`price-bento-cta-${index}`}
                    >
                        {ctaText}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </motion.article>
    );
}

function PriceBentoBlock({ b }) {
    const { pick, lang } = useLang();
    const navigate = useNavigate();
    const [activeCat, setActiveCat] = useState("all");
    const items = b.items || [];
    if (!items.length) return null;

    const blockStyle = b.styleVariant || "bento";
    const tileSize = b.tileSize || "auto";
    const blockTileScale = b.blockTileScale ?? 100;
    const glassOpacity = b.glassOpacity ?? 72;
    const matteLevel = b.matteLevel ?? 55;
    const blurPx = b.blurPx ?? 16;
    const accentColor = b.accentColor || "#0A44CA";
    const rgb = hexToRgbTuple(accentColor);

    const presentCats = new Set(items.map((it) => it.category).filter(Boolean));
    const filterOptions = [
        { id: "all", label: lang === "ru" ? "Все услуги" : "Усі послуги" },
        ...REPAIR_CATEGORIES.filter((c) => presentCats.has(c.id)).map((c) => ({
            id: c.id,
            label: lang === "ru" ? c.ru : c.ua,
        })),
    ];

    const filteredItems = activeCat === "all" ? items : items.filter((it) => (it.category || "fridge") === activeCat);

    const defaultCta = lang === "ru" ? "Заказать ремонт" : "Замовити ремонт";
    const ctaText = pick(b.ctaLabel) || defaultCta;
    const defaultLink = b.ctaLink || "#zayavka";

    const handleNavigateTarget = (target) => {
        const href = target || defaultLink;
        if (href.startsWith("#")) {
            scrollToHash(href);
        } else if (/^https?:\/\//i.test(href) || href.startsWith("tel:") || href.startsWith("mailto:")) {
            window.location.href = href;
        } else {
            navigate(href);
        }
    };

    return (
        <section
            style={{ "--accent": accentColor }}
            className={`relative overflow-hidden py-16 md:py-24 ${blockStyle === "nordic" ? "bg-[#FAFBFD]" : ""}`}
            data-testid="price-bento-section"
        >
            {blockStyle !== "nordic" ? (
                <div
                    className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[780px] -translate-x-1/2 rounded-full blur-3xl"
                    style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                    aria-hidden="true"
                />
            ) : null}

            <div className={`${CONTAINER} relative`}>
                <SectionHead title={pick(b.title)} />
                {pick(b.subtitle) ? (
                    <Reveal delay={0.08} className="mt-4 max-w-2xl">
                        <p className="text-[15.5px] leading-relaxed text-muted-foreground">{pick(b.subtitle)}</p>
                    </Reveal>
                ) : null}

                {filterOptions.length > 1 ? (
                    <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Фільтр послуг" data-testid="price-bento-filters">
                        {filterOptions.map((opt) => {
                            const active = activeCat === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setActiveCat(opt.id)}
                                    style={active ? { backgroundColor: accentColor, color: "#FFFFFF" } : undefined}
                                    className={`px-4 py-2 text-[13px] font-semibold transition-all ${
                                        blockStyle === "nordic" ? "rounded-xl" : "rounded-full"
                                    } ${
                                        active
                                            ? "shadow-xs"
                                            : "border border-border bg-white/85 text-muted-foreground hover:text-foreground"
                                    }`}
                                    data-testid={`price-bento-filter-${opt.id}`}
                                >
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                ) : null}

                <Reveal delay={0.14} className="mt-8">
                    <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-12" data-testid="price-bento-grid">
                        <AnimatePresence mode="popLayout">
                            {filteredItems.map((item, i) => (
                                <BentoGlassCard
                                    key={`${item.title?.ua || "item"}-${i}`}
                                    item={item}
                                    index={i}
                                    total={filteredItems.length}
                                    blockStyle={blockStyle}
                                    tileSize={tileSize}
                                    blockTileScale={blockTileScale}
                                    glassOpacity={glassOpacity}
                                    matteLevel={matteLevel}
                                    blurPx={blurPx}
                                    accentColor={accentColor}
                                    ctaText={ctaText}
                                    defaultLink={defaultLink}
                                    lang={lang}
                                    pick={pick}
                                    onNavigateTarget={handleNavigateTarget}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                </Reveal>
            </div>
        </section>
    );
}

function StatsBlock({ b }) {
    const { pick } = useLang();
    return (
        <section className="border-y border-border bg-white py-14 md:py-20">
            <div className={`${CONTAINER} grid grid-cols-2 gap-10 md:grid-cols-4`} data-testid="stats-band">
                {(b.items || []).map((s, i) => (
                    <Reveal key={i} delay={i * 0.08}>
                        <p className="font-serif text-5xl font-medium tracking-tight text-accent md:text-6xl" data-testid={`stat-value-${i}`}>
                            {s.value}
                        </p>
                        <p className="mt-2 max-w-[180px] text-[14px] text-muted-foreground">{pick(s.label)}</p>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

function StepsBlock({ b }) {
    const { pick } = useLang();
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <div className="mt-12 grid gap-8 md:grid-cols-4" data-testid="process-steps">
                    {(b.items || []).map((step, i) => (
                        <Reveal key={i} delay={i * 0.08} className="border-t-2 border-border pt-6">
                            <p className="font-serif text-4xl text-accent/40">{String(i + 1).padStart(2, "0")}</p>
                            <h3 className="mt-4 text-[17px] font-semibold">{pick(step.title)}</h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{pick(step.text)}</p>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

const isHtml = (s) => typeof s === "string" && /<[a-z][\s\S]*>/i.test(s);

function TextBlock({ b, asH1 = false }) {
    const { pick } = useLang();
    const TitleTag = asH1 ? "h1" : "h2";
    const body = pick(b.body);
    return (
        <section className="py-16 md:py-24">
            <div className={`${CONTAINER} max-w-[880px]`}>
                {asH1 ? (
                    <Reveal>
                        <TitleTag className="pt-[110px] font-serif text-4xl font-medium tracking-tight sm:text-5xl" data-testid="page-title">
                            {pick(b.title)}
                        </TitleTag>
                    </Reveal>
                ) : (
                    <SectionHead title={pick(b.title)} />
                )}
                <Reveal delay={0.12} className="mt-6">
                    {isHtml(body) ? (
                        <div className="rich-text text-[15.5px] text-foreground/80" data-testid="text-rich" dangerouslySetInnerHTML={{ __html: body }} />
                    ) : (
                        <div className="space-y-4">
                            {body
                                .split("\n")
                                .filter(Boolean)
                                .map((p, i) => (
                                    <p key={i} className="text-[15.5px] leading-relaxed text-foreground/80" data-testid={`text-paragraph-${i}`}>
                                        {p}
                                    </p>
                                ))}
                        </div>
                    )}
                </Reveal>
            </div>
        </section>
    );
}

function ImageTextBlock({ b, asH1 = false }) {
    const { pick } = useLang();
    const imageLeft = b.imageSide === "left";
    return (
        <section className={`py-16 md:py-24 ${asH1 ? "pt-[120px]" : ""}`}>
            <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
                <Reveal className={imageLeft ? "lg:order-1" : "lg:order-2"}>
                    <div className="relative overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.10)]">
                        <img src={b.image} alt={pick(b.title)} loading="lazy" className="aspect-[4/3] w-full object-cover" data-testid="imagetext-image" />
                    </div>
                </Reveal>
                <div className={imageLeft ? "lg:order-2" : "lg:order-1"}>
                    {asH1 ? (
                        <Reveal>
                            <h1 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl" data-testid="page-title">
                                {pick(b.title)}
                            </h1>
                        </Reveal>
                    ) : (
                        <SectionHead title={pick(b.title)} />
                    )}
                    <Reveal delay={0.12} className="mt-6">
                        {isHtml(pick(b.text)) ? (
                            <div className="rich-text text-[15.5px] text-foreground/80" dangerouslySetInnerHTML={{ __html: pick(b.text) }} />
                        ) : (
                            <div className="space-y-4">
                                {pick(b.text)
                                    .split("\n")
                                    .filter(Boolean)
                                    .map((p, i) => (
                                        <p key={i} className="text-[15.5px] leading-relaxed text-foreground/80">
                                            {p}
                                        </p>
                                    ))}
                            </div>
                        )}
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

function ListBlock({ b }) {
    const { pick } = useLang();
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <Reveal delay={0.1} className="mt-10">
                    <div className="overflow-hidden rounded-2xl border border-border bg-white" data-testid="price-list">
                        {(b.items || []).map((row, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-4 border-b border-border/60 px-6 py-5 transition-colors last:border-0 hover:bg-background md:px-8"
                                data-testid={`price-row-${i}`}
                            >
                                <span className="text-[15px] font-medium">{pick(row.label)}</span>
                                <span className="h-px flex-1 border-b border-dashed border-border/80" aria-hidden="true" />
                                <span className="whitespace-nowrap text-[15px] font-semibold text-accent">{pick(row.value)}</span>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

function LinksBlock({ b }) {
    const { pick } = useLang();
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {(b.items || []).map((item, i) => (
                        <Reveal key={i} delay={i * 0.06}>
                            <Link
                                to={item.link || "/"}
                                className="group flex items-center justify-between rounded-2xl border border-border bg-white p-6 transition-all hover:border-accent/40 hover:shadow-[0_8px_24px_rgba(10,68,202,0.08)]"
                                data-testid={`link-card-${i}`}
                            >
                                <span className="text-[16px] font-semibold">{pick(item.label)}</span>
                                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                </span>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}

function FaqBlock({ b }) {
    const { pick } = useLang();
    return (
        <section className="py-16 md:py-24">
            <div className={`${CONTAINER} max-w-[880px]`}>
                <SectionHead title={pick(b.title)} />
                <Reveal delay={0.1} className="mt-10">
                    <Accordion type="single" collapsible className="rounded-2xl border border-border bg-white px-6" data-testid="faq-accordion">
                        {(b.items || []).map((item, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="border-border/60">
                                <AccordionTrigger className="py-5 text-left text-[16px] font-semibold hover:no-underline" data-testid={`faq-question-${i}`}>
                                    {pick(item.q)}
                                </AccordionTrigger>
                                <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
                                    {isHtml(pick(item.a)) ? (
                                        <div className="rich-text" dangerouslySetInnerHTML={{ __html: pick(item.a) }} />
                                    ) : (
                                        pick(item.a)
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </Reveal>
            </div>
        </section>
    );
}

function FormBlock({ b }) {
    const { pick } = useLang();
    return <FormContainer title={pick(b.title)} text={pick(b.text)} />;
}

function ReviewsBlock({ b }) {
    const { pick } = useLang();
    const items = (b.items || []).filter((r) => r.name || pick(r.text));
    if (!items.length) return null;
    return (
        <section className="border-y border-border bg-white py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-testid="reviews-grid">
                    {items.map((r, i) => {
                        const rating = Number(r.rating) ? Math.min(Math.max(Number(r.rating), 1), 5) : 0;
                        return (
                            <Reveal key={i} delay={i * 0.06} className="flex h-full flex-col rounded-2xl border border-border bg-background p-7">
                                {rating ? (
                                    <div className="flex gap-1 text-accent" aria-label={`Оцінка ${rating} з 5`}>
                                        {Array.from({ length: rating }).map((_, s) => (
                                            <Star key={s} className="h-4 w-4 fill-current" aria-hidden="true" />
                                        ))}
                                    </div>
                                ) : null}
                                <p className="mt-4 flex-1 font-serif text-[19px] leading-relaxed text-foreground/85" data-testid={`review-text-${i}`}>
                                    «{pick(r.text)}»
                                </p>
                                <p className="mt-5 text-[14px] font-semibold" data-testid={`review-name-${i}`}>{r.name}</p>
                                {r.meta ? <p className="text-[12.5px] text-muted-foreground">{r.meta}</p> : null}
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function ReviewFormBlock({ b }) {
    const { lang, pick } = useLang();
    const [form, setForm] = useState({ name: "", rating: "", text: "" });
    const [sending, setSending] = useState(false);
    const inputCls =
        "w-full rounded-xl border border-input bg-white px-4 py-3.5 text-[15px] placeholder:text-muted-foreground/70 transition-colors focus:border-accent";

    const submit = async (e) => {
        e.preventDefault();
        if (form.name.trim().length < 2 || form.text.trim().length < 10) {
            toast.error(STR.reviewRequired[lang]);
            return;
        }
        setSending(true);
        try {
            await api.post("/reviews", {
                name: form.name.trim(),
                text: form.text.trim(),
                rating: form.rating ? Number(form.rating) : null,
            });
            toast.success(STR.reviewSuccess[lang]);
            setForm({ name: "", rating: "", text: "" });
        } catch {
            toast.error(STR.reviewError[lang]);
        } finally {
            setSending(false);
        }
    };

    return (
        <section className="py-16 md:py-24">
            <div className={`${CONTAINER} max-w-[720px]`}>
                <SectionHead title={pick(b.title)} />
                <Reveal delay={0.1} className="mt-10">
                    <form
                        onSubmit={submit}
                        className="rounded-2xl border border-border bg-white p-7 shadow-[0_16px_48px_rgba(0,0,0,0.06)] md:p-9"
                        data-testid="review-form"
                    >
                        <p className="mb-6 text-[14.5px] leading-relaxed text-muted-foreground">{pick(b.text)}</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <input
                                className={inputCls}
                                placeholder={STR.reviewName[lang]}
                                value={form.name}
                                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                data-testid="review-name-input"
                            />
                            <select
                                className={`${inputCls} ${form.rating ? "" : "text-muted-foreground/70"}`}
                                value={form.rating}
                                onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
                                data-testid="review-rating-select"
                            >
                                <option value="">{STR.reviewNoRating[lang]}</option>
                                {[5, 4, 3, 2, 1].map((n) => (
                                    <option key={n} value={n}>
                                        {n} / 5
                                    </option>
                                ))}
                            </select>
                            <textarea
                                className={`${inputCls} sm:col-span-2 min-h-[120px] resize-y`}
                                placeholder={STR.reviewText[lang]}
                                value={form.text}
                                onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                                data-testid="review-text-textarea"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={sending}
                            className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-accent px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                            data-testid="review-submit-button"
                        >
                            {sending ? STR.formSending[lang] : STR.reviewSubmit[lang]}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </button>
                    </form>
                </Reveal>
            </div>
        </section>
    );
}

function ContactsBlock({ b }) {
    const { pick, lang } = useLang();
    const settings = useSettings() || {};
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <div className="mt-12 grid gap-12 lg:grid-cols-2" data-testid="contacts-block">
                    <div className="space-y-4">
                        {(settings.phones || []).map((phone, i) => (
                            <Reveal key={phone} delay={i * 0.06}>
                                <a
                                    href={phoneToTel(phone)}
                                    className="group flex items-center gap-4"
                                    data-testid={`contact-phone-${i}`}
                                >
                                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                                        <Phone className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                    <span className="font-serif text-3xl font-medium tracking-tight md:text-4xl">{phone}</span>
                                </a>
                            </Reveal>
                        ))}
                    </div>
                    <div className="space-y-6">
                        {[
                            { icon: MapPin, label: STR.address[lang], value: pick(settings.address) },
                            { icon: Clock, label: STR.workingHours[lang], value: pick(settings.hours) },
                            { icon: Mail, label: STR.email[lang], value: settings.email },
                            { icon: MessageCircle, label: STR.messengers[lang], value: settings.viber },
                        ]
                            .filter((r) => r.value)
                            .map((row, i) => (
                                <Reveal key={i} delay={i * 0.06} className="flex items-start gap-4">
                                    <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 text-accent">
                                        <row.icon className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{row.label}</p>
                                        <p className="mt-1 text-[16px] font-medium" data-testid={`contact-row-${i}`}>
                                            {row.value}
                                        </p>
                                    </div>
                                </Reveal>
                            ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

const dotIcon = L.divIcon({
    className: "",
    html: '<div style="width:18px;height:18px;border-radius:50%;background:var(--accent);border:3px solid #fff;box-shadow:0 2px 10px rgba(10,68,202,0.5)"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
});

function MapBlock({ b }) {
    const { pick } = useLang();
    const markers = (b.markers || []).filter((m) => Number(m.lat) && Number(m.lng));
    if (!markers.length) return null;
    return (
        <section className="py-16 md:py-24">
            <div className={CONTAINER}>
                <SectionHead title={pick(b.title)} />
                <Reveal delay={0.1} className="mt-10">
                    <div className="overflow-hidden rounded-2xl border border-border shadow-[0_16px_48px_rgba(0,0,0,0.08)]" data-testid="district-map">
                        <MapContainer
                            center={[50.4501, 30.5234]}
                            zoom={11}
                            scrollWheelZoom={false}
                            style={{ height: "520px", width: "100%", background: "#F3F4F6" }}
                            attributionControl={false}
                        >
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {markers.map((m, i) => (
                                <Marker key={i} position={[Number(m.lat), Number(m.lng)]} icon={dotIcon}>
                                    <Popup>
                                        <div className="text-center">
                                            <p className="text-[14px] font-semibold">{pick(m.label)}</p>
                                            <Link to={m.link} className="text-[13px] font-semibold text-accent underline" data-testid={`map-marker-link-${i}`}>
                                                {pick(STR.more)} →
                                            </Link>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

const RENDERERS = {
    discount: DiscountGame,
    map: MapBlock,
    hero: HeroBlock,
    marquee: (b) => <Marquee items={(b.items || []).filter(Boolean)} />,
    services: ServicesBlock,
    priceBento: PriceBentoBlock,
    stats: StatsBlock,
    steps: StepsBlock,
    text: TextBlock,
    imageText: ImageTextBlock,
    list: ListBlock,
    links: LinksBlock,
    faq: FaqBlock,
    form: FormBlock,
    reviews: ReviewsBlock,
    reviewForm: ReviewFormBlock,
    contacts: ContactsBlock,
    warrantyCard: WarrantyCardSite,
    warranty: WarrantyCardSite,
};

const H1_BLOCKS = ["text", "imageText"];

export function Blocks({ blocks }) {
    const list = blocks || [];
    const hasHero = list.some((b) => b.type === "hero");
    const firstH1Idx = hasHero ? -1 : list.findIndex((b) => H1_BLOCKS.includes(b.type));
    return list.map((b, i) => {
        const Renderer = RENDERERS[b?.type];
        if (!Renderer) return null;
        const hasDesign = b.designClass || b.minHeight || b.animated || b.colSpan;
        if (!hasDesign) {
            return <Renderer key={b.id || `${b.type}-${i}`} b={b} asH1={i === firstH1Idx} />;
        }
        const style = {};
        if (b.minHeight) style.minHeight = `${b.minHeight}px`;
        const cls = [
            b.designClass || "",
            b.animated ? "transition-all duration-500 hover:scale-[1.01]" : "",
            b.colSpan ? `md:col-span-${Math.min(12, Math.max(1, b.colSpan))}` : "",
        ].filter(Boolean).join(" ");
        return (
            <div key={b.id || `${b.type}-${i}`} className={cls} style={style}>
                <Renderer b={b} asH1={i === firstH1Idx} />
            </div>
        );
    });
}

export function BlockView({ block }) {
    const Renderer = RENDERERS[block?.type];
    return Renderer ? <Renderer b={block} /> : null;
}