"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AirVent,
  ArrowUpRight,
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
  ShieldCheck,
  Snowflake,
  Sparkles,
  ThermometerSnowflake,
  WashingMachine,
  Waves,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import { REPAIR_CATEGORIES, pickLang, resolveMediaUrl, withLangHref } from "@/lib/site-api";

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

function hexToRgbTuple(hex, fallback = "10, 68, 202") {
  if (!hex || typeof hex !== "string") return fallback;
  const clean = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function resolveCardMode(blockStyle, itemCardStyle, index) {
  if (itemCardStyle && itemCardStyle !== "auto") return itemCardStyle;
  if (blockStyle === "mix") {
    const cycle = ["bento", "glass", "nordic"];
    return cycle[index % cycle.length];
  }
  return blockStyle || "bento";
}

function getCardSpan(index, total, effectiveMode, tileSize, featured, stretchX = 100) {
  const sx = Number(stretchX) || 100;

  // Якщо користувач явно змінив повзунок "Розтяг по ширині (X)"
  if (sx <= 65) return "md:col-span-6 lg:col-span-4";
  if (sx >= 135) return "md:col-span-12 lg:col-span-12";
  if (sx >= 112) return "md:col-span-12 lg:col-span-8";

  if (tileSize === "compact") return "md:col-span-6 lg:col-span-4";
  if (tileSize === "expanded")
    return featured ? "md:col-span-12 lg:col-span-8" : "md:col-span-6 lg:col-span-6";
  if (tileSize === "balanced") return "md:col-span-6 lg:col-span-6";

  if (effectiveMode === "nordic") {
    return "md:col-span-6 lg:col-span-6";
  }
  if (effectiveMode === "glass") {
    return "md:col-span-6 lg:col-span-6";
  }
  if (featured) return "md:col-span-6 lg:col-span-6";
  return "md:col-span-6 lg:col-span-6";
}

function buildCustomShadow(item, mode, defaultRgb) {
  const style =
    item.shadowStyle && item.shadowStyle !== "auto"
      ? item.shadowStyle
      : mode === "nordic"
      ? "soft"
      : "colored";
  if (style === "flat") return "none";

  const shadowRgb = item.shadowColor
    ? hexToRgbTuple(item.shadowColor, defaultRgb)
    : style === "soft"
    ? "15, 23, 42"
    : defaultRgb;
  const alpha = Math.min(Math.max(Number(item.shadowOpacity ?? 12) / 100, 0), 0.65);
  const blur = Number(item.shadowBlur ?? 32);
  const x = Number(item.shadowOffsetX ?? 0);
  const y = Number(item.shadowOffsetY ?? 14);

  if (style === "glow") {
    return `0 0 ${Math.max(blur, 24)}px rgba(${shadowRgb}, ${Math.min(alpha + 0.12, 0.7)})`;
  }
  if (style === "elevated") {
    return `${x}px ${Math.max(y + 6, 16)}px ${Math.max(blur + 12, 40)}px rgba(${shadowRgb}, ${Math.min(
      alpha + 0.06,
      0.7
    )}), 0 4px 12px rgba(15, 23, 42, 0.06)`;
  }
  return `${x}px ${y}px ${blur}px rgba(${shadowRgb}, ${alpha})`;
}

function CardIcon({ item, mode, accentColor }) {
  const rgb = hexToRgbTuple(accentColor);
  const isNordic = mode === "nordic";
  const isBento = mode === "bento";
  const animCls =
    item.customIconAnim === "static"
      ? ""
      : item.customIconAnim === "spin"
      ? "em-anim-spin"
      : item.customIconAnim === "float"
      ? "em-anim-float"
      : item.customIconAnim === "wiggle"
      ? "em-anim-wiggle"
      : "em-anim-pulse";

  if (item.customIconUrl) {
    return (
      <span
        style={{ boxShadow: `0 8px 22px rgba(${rgb}, 0.16)` }}
        className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-110 ${animCls} ${
          isNordic
            ? "rounded-xl border border-slate-200 bg-white"
            : "rounded-2xl border border-white/80 bg-white/90"
        }`}
      >
        <img src={resolveMediaUrl(item.customIconUrl)} alt="" className="h-8 w-8 object-contain" />
      </span>
    );
  }

  const IconComp = ICON_MAP[item.icon] || Snowflake;
  return (
    <span
      style={
        isBento
          ? { backgroundColor: accentColor, color: "#FFFFFF" }
          : isNordic
          ? { backgroundColor: "#F1F5F9", color: accentColor, borderColor: "#E2E8F0" }
          : { color: accentColor, boxShadow: `0 8px 22px rgba(${rgb}, 0.16)` }
      }
      className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-110 em-anim-float ${
        isNordic ? "rounded-xl border" : "rounded-2xl border border-white/80 bg-white/85"
      }`}
    >
      <IconComp className="h-5 w-5" />
    </span>
  );
}

function PriceCard({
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
  onNavigate,
}) {
  const [glow, setGlow] = useState({ x: 50, y: 20, active: false });
  const [tearing, setTearing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const mode = resolveCardMode(blockStyle, item.cardStyle, index);
  const featured = Boolean(item.featured);
  const isPromo = Boolean(item.isPromo);
  const badge = pickLang(item.badge, lang);
  const price = pickLang(item.price, lang);
  const desc = pickLang(item.text, lang);
  const title = pickLang(item.title, lang);
  const target = item.link || defaultLink;

  const rgb = hexToRgbTuple(accentColor);
  const opacityAlpha = Math.min(Math.max(Number(glassOpacity) / 100, 0.15), 1);
  const matteWhiteMix = Math.min(Math.max(Number(matteLevel) / 100, 0), 1);
  const blurValue = Number(blurPx) || 0;

  const combinedScale =
    ((Number(blockTileScale) || 100) / 100) * ((Number(item.cardScale) || 100) / 100);
  const rawStretchX = item.stretchX ?? item.widthX ?? item.scaleX ?? 100;
  const rawStretchY = item.stretchY ?? item.heightY ?? item.scaleY ?? 100;
  const sx = (Number(rawStretchX) || 100) / 100;
  const sy = (Number(rawStretchY) || 100) / 100;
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
    ? `rgba(${Math.round(244 + 11 * matteWhiteMix)}, ${Math.round(
        248 + 7 * matteWhiteMix
      )}, 255, ${opacityAlpha})`
    : featured
    ? `rgba(${rgb}, ${0.05 + 0.05 * (1 - matteWhiteMix)})`
    : `rgba(255, 255, 255, ${Math.max(0.72, opacityAlpha * (0.65 + 0.35 * matteWhiteMix))})`;

  const baseMinHeight = tileSize === "compact" ? 190 : tileSize === "expanded" ? 280 : 240;
  const clampedSy = Math.min(Math.max(sy, 0.6), 2.0);
  const computedMinHeight = Math.round(baseMinHeight * clampedSy);
  const explicitHeight =
    Number(rawStretchY) !== 100 ? `${computedMinHeight}px` : undefined;
  const cardOnlyScale = Number(item.cardScale) || 100;
  const transforms = [];
  if (cardOnlyScale !== 100) {
    transforms.push(`scale(${Number((cardOnlyScale / 100).toFixed(3))})`);
  }
  if (tiltDeg !== 0) {
    transforms.push(`rotate(${tiltDeg}deg)`);
  }

  const surfaceStyle = {
    backgroundColor: baseBg,
    minHeight: `${computedMinHeight}px`,
    ...(explicitHeight ? { height: explicitHeight } : {}),
    borderColor: isPromo
      ? accentColor
      : featured
      ? mode === "nordic"
        ? accentColor
        : `rgba(${rgb}, 0.55)`
      : mode === "nordic"
      ? "#E2E8F0"
      : `rgba(${rgb}, 0.2)`,
    backdropFilter:
      mode === "glass"
        ? `blur(${blurValue}px) saturate(${110 + Math.round(matteLevel * 0.4)}%)`
        : blurValue
        ? `blur(${Math.round(blurValue * 0.6)}px)`
        : undefined,
    borderRadius: `${rTL}px ${rTR}px ${rBR}px ${rBL}px`,
    boxShadow: buildCustomShadow(item, mode, rgb),
    transform: transforms.length ? transforms.join(" ") : undefined,
  };

  const bgUrl = item.bgImageUrl ? resolveMediaUrl(item.bgImageUrl) : "";
  const bgFit = item.bgImageFit || "cover";
  const bgImgAlpha = Math.min(Math.max(Number(item.bgImageOpacity ?? 28) / 100, 0.05), 1);

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setGlow({ x, y, active: true });
  };

  const handleTearAndGo = () => {
    if (tearing) return;
    setTearing(true);
    timerRef.current = setTimeout(() => {
      onNavigate(target);
      setTearing(false);
    }, 650);
  };

  const padCls =
    tileSize === "compact" ? "p-5" : tileSize === "expanded" ? "p-7 md:p-9" : "p-6 md:p-7";

  return (
    <article
      onMouseMove={handleMove}
      onMouseLeave={() => setGlow((g) => ({ ...g, active: false }))}
      style={surfaceStyle}
      className={`group relative flex flex-col justify-between overflow-hidden border transition-all duration-300 ${padCls} ${getCardSpan(
        index,
        total,
        mode,
        tileSize,
        featured,
        rawStretchX
      )}`}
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
          />
        ) : (
          <>
            <img
              src={bgUrl}
              alt=""
              loading="lazy"
              style={{ opacity: Math.min(bgImgAlpha, 0.35) }}
              className={`pointer-events-none absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                bgFit === "contain" ? "object-contain p-4" : "object-cover"
              }`}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(120deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 55%, rgba(255,255,255,0.35) 100%)",
              }}
            />
          </>
        )
      ) : null}

      {mode !== "nordic" ? (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: glow.active ? 1 : 0,
            background: `radial-gradient(250px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.78), rgba(${rgb}, 0.12) 45%, transparent 75%)`,
          }}
        />
      ) : null}

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <CardIcon item={item} mode={mode} accentColor={accentColor} />
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {isPromo ? (
              <span
                style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
              >
                {lang === "ru" ? "Акция" : "Акція"}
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
          className={`mt-5 font-medium leading-snug text-[#191B20] ${
            mode === "nordic"
              ? "font-sans text-xl md:text-2xl tracking-tight"
              : "font-serif text-2xl md:text-[26px]"
          }`}
        >
          {title}
        </h3>

        {desc ? (
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#5C5D60]">{desc}</p>
        ) : null}
      </div>

      <div className="relative mt-7 pt-5">
        <div className="pointer-events-none absolute left-0 right-0 top-0 flex items-center">
          <span className="h-2.5 w-2.5 -translate-x-1 rounded-full border border-black/15 bg-white" />
          <span className="flex-1 border-t-2 border-dashed border-[#191B20]/25" />
          <span className="h-2.5 w-2.5 translate-x-1 rounded-full border border-black/15 bg-white" />
        </div>

        {tearing ? (
          <div
            style={{ backgroundColor: accentColor }}
            className="pointer-events-none absolute -top-4 right-4 z-30 flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg transition-all"
          >
            <Hand className="h-4 w-4" />
          </div>
        ) : null}

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div
            className={`transition-all duration-500 ${
              tearing ? "-translate-y-4 translate-x-3 rotate-6 opacity-0" : ""
            }`}
          >
            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5D60]">
              {lang === "ru" ? "Стоимость" : "Вартість"}
            </span>
            <p
              style={{ color: accentColor }}
              className="mt-0.5 font-serif text-2xl font-semibold tracking-tight md:text-3xl"
            >
              {price}
            </p>
          </div>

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
            } ${
              featured || mode === "bento"
                ? "hover:opacity-90"
                : "border bg-white/90 text-[#191B20] hover:opacity-95"
            }`}
          >
            {ctaText}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function PriceBentoClient({ block = {}, lang = "ua" }) {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState("all");
  const items = Array.isArray(block.items) ? block.items : [];
  if (!items.length) return null;

  const blockStyle = block.styleVariant || "bento";
  const tileSize = block.tileSize || "auto";
  const blockTileScale = block.blockTileScale ?? 100;
  const glassOpacity = block.glassOpacity ?? 72;
  const matteLevel = block.matteLevel ?? 55;
  const blurPx = block.blurPx ?? 16;
  const accentColor = block.accentColor || "#0A44CA";
  const rgb = hexToRgbTuple(accentColor);

  const knownIds = new Set(REPAIR_CATEGORIES.map((c) => c.id));
  const presentCats = new Set(items.map((it) => it.category).filter(Boolean));
  const EXTRA_CAT_LABELS = {
    diagnostic: { ua: "Діагностика", ru: "Диагностика" },
    diagnostics: { ua: "Діагностика", ru: "Диагностика" },
    washer: { ua: "Пральні машини", ru: "Стиральные машины" },
    washing_machine: { ua: "Пральні машини", ru: "Стиральные машины" },
    refrigerator: { ua: "Холодильники", ru: "Холодильники" },
    condicioner: { ua: "Кондиціонери", ru: "Кондиционеры" },
    dishwasher: { ua: "Посудомийні машини", ru: "Посудомоечные машины" },
  };
  const extraCats = Array.from(presentCats)
    .filter((id) => !knownIds.has(id))
    .map((id) => {
      const mapped = EXTRA_CAT_LABELS[id.toLowerCase()];
      return {
        id,
        label: mapped ? (lang === "ru" ? mapped.ru : mapped.ua) : id,
      };
    });
  const filterOptions = [
    { id: "all", label: lang === "ru" ? "Все услуги" : "Усі послуги" },
    ...REPAIR_CATEGORIES.filter((c) => presentCats.has(c.id)).map((c) => ({
      id: c.id,
      label: lang === "ru" ? c.ru : c.ua,
    })),
    ...extraCats,
  ];

  const filteredItems =
    activeCat === "all" ? items : items.filter((it) => (it.category || "fridge") === activeCat);

  const defaultCta = lang === "ru" ? "Заказать ремонт" : "Замовити ремонт";
  const ctaText = pickLang(block.ctaLabel, lang) || defaultCta;
  const defaultLink = block.ctaLink || "#zayavka";

  const handleNavigate = (target) => {
    const href = target || defaultLink;
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (/^https?:\/\//i.test(href) || href.startsWith("tel:") || href.startsWith("mailto:")) {
      window.location.href = href;
    } else {
      router.push(withLangHref(href, lang));
    }
  };

  return (
    <section
      style={{ "--accent": accentColor }}
      className={`relative overflow-hidden py-16 md:py-24 ${
        blockStyle === "nordic" ? "bg-[#FAFBFD]" : ""
      }`}
    >
      {blockStyle !== "nordic" ? (
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[780px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
        />
      ) : null}

      <div className="relative mx-auto max-w-[1140px] px-6 md:px-10">
        {block.title ? (
          <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl text-balance">
            {pickLang(block.title, lang)}
          </h2>
        ) : null}

        {pickLang(block.subtitle, lang) ? (
          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#5C5D60]">
            {pickLang(block.subtitle, lang)}
          </p>
        ) : null}

        {filterOptions.length > 1 ? (
          <div className="mt-8 flex flex-wrap gap-2" role="tablist">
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
                      : "border border-black/10 bg-white/85 text-[#5C5D60] hover:text-[#191B20]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
          {filteredItems.map((item, i) => (
            <PriceCard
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
              onNavigate={handleNavigate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
