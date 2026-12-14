"use client";

import { useEffect } from "react";

const BUILTIN_STYLES = `
body { zoom: 0.95; }

:root { --em-accent: #3b82f6; --em-accent2: #06b6d4; }

header [data-testid^="nav-dropdown-"] > div { width: 356px !important; }
a.em-item[data-testid^="nav-sublink-"] {
  display: grid !important;
  grid-template-columns: 36px minmax(0, 1fr) auto !important;
  column-gap: 12px !important;
  row-gap: 2px !important;
  align-items: center !important;
  padding: 10px 14px !important;
}
a.em-item[data-testid^="nav-sublink-"]::before {
  content: none !important;
  display: none !important;
}
a.em-item[data-testid^="nav-sublink-"] .em-mi {
  grid-column: 1 !important;
  grid-row: 1 / span 2 !important;
  align-self: center !important;
}
a.em-item[data-testid^="nav-sublink-"] > strong,
a.em-item[data-testid^="nav-sublink-"] > span:not(.em-mi):not(.em-desc) {
  grid-column: 2 !important;
  grid-row: 1 !important;
  display: block !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  line-height: 1.3 !important;
}
a.em-item[data-testid^="nav-sublink-"] .em-desc {
  grid-column: 2 / span 2 !important;
  grid-row: 2 !important;
  display: block !important;
  max-width: none !important;
  margin-top: 1px !important;
  font-size: 12px !important;
  line-height: 1.35 !important;
  font-weight: 400 !important;
  color: #5C5D60 !important;
  white-space: normal !important;
}
a.em-item[data-testid^="nav-sublink-"] > svg {
  grid-column: 3 !important;
  grid-row: 1 !important;
  justify-self: end !important;
}

.em-call,
[data-testid^="hero-cta"] {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 9px 30px 9px 9px !important;
  border-radius: 999px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #fff;
  text-decoration: none;
  cursor: pointer;
  border: 0;
  background-color: #2563eb;
  background-image: linear-gradient(110deg, #2563eb 0%, #06b6d4 45%, #3b82f6 75%, #2563eb 100%);
  background-size: 220% 100%;
  background-position: 0 0;
  box-shadow: 0 10px 26px rgba(37, 99, 235, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 0 0 0 rgba(6, 182, 212, 0.55);
  animation: emCtaFlow 5s ease-in-out infinite alternate, emCtaPulse 2.8s ease-out infinite;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.35s ease, filter 0.25s ease !important;
}
.em-call::after,
[data-testid^="hero-cta"]::after {
  display: block !important;
  content: "";
  position: absolute;
  top: 0;
  left: -80%;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transform: skewX(-20deg);
  animation: emCtaShine 4s ease-in-out infinite;
  pointer-events: none;
  z-index: 2;
}

header a[data-testid="header-phone-button"] {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  gap: 10px;
  padding: 7px 22px 7px 7px;
  font-weight: 700;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  text-decoration: none;
  background-image: linear-gradient(110deg, #2563eb 0%, #06b6d4 45%, #3b82f6 75%, #2563eb 100%);
  background-size: 220% 100%;
  background-position: 0 0;
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 0 rgba(6, 182, 212, 0.55);
  animation: emBtnFlow 5s ease-in-out infinite alternate, emBtnPulse 2.8s ease-out infinite;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.35s ease, filter 0.25s ease;
}
header a[data-testid="header-phone-button"] > svg {
  box-sizing: content-box;
  width: 16px;
  height: 16px;
  padding: 6px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4);
  transform-origin: 50% 50%;
  animation: emRing 3.6s ease-in-out infinite;
}
header a[data-testid="header-phone-button"]::before {
  content: "";
  position: absolute;
  top: 0;
  left: -80%;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.6), transparent);
  transform: skewX(-20deg);
  animation: emBtnShine 4.2s ease-in-out infinite;
  pointer-events: none;
  z-index: 1;
}
header a[data-testid="header-phone-button"]:hover {
  transform: translateY(-2px) scale(1.05);
  filter: brightness(1.08) saturate(1.1);
  animation: emBtnFlow 1.6s ease-in-out infinite alternate;
  box-shadow: 0 14px 30px rgba(6, 182, 212, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
header a[data-testid="header-phone-button"]:hover > svg {
  background: #fff;
  color: #2563eb;
  animation: emRingFast 0.6s ease-in-out infinite;
}

.em-phones {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-left: 12px;
  vertical-align: middle;
}
.em-ph {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 18px 6px 6px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 0.03em;
  line-height: 1;
  text-decoration: none;
  color: inherit;
  white-space: nowrap;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.12), rgba(6, 182, 212, 0.12));
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.16);
  overflow: hidden;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.35s ease, background 0.35s ease, color 0.25s ease;
}
.em-ph-ico {
  position: relative;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, var(--em-accent), var(--em-accent2));
  box-shadow: 0 3px 8px rgba(59, 130, 246, 0.4);
}
.em-ph-ico svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
  display: block;
  animation: emRing 3.6s ease-in-out infinite;
}
.em-ph:hover {
  transform: translateY(-3px) scale(1.03);
  color: #fff;
  background: linear-gradient(135deg, var(--em-accent), var(--em-accent2));
  box-shadow: 0 12px 26px rgba(59, 130, 246, 0.42);
}

@keyframes emCtaFlow { from { background-position: 0 0; } to { background-position: 100% 0; } }
@keyframes emBtnFlow { from { background-position: 0 0; } to { background-position: 100% 0; } }
@keyframes emCtaPulse {
  0% { box-shadow: 0 10px 26px rgba(37, 99, 235, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 0 0 0 rgba(6, 182, 212, 0.55); }
  70% { box-shadow: 0 10px 26px rgba(37, 99, 235, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 0 0 18px rgba(6, 182, 212, 0); }
  100% { box-shadow: 0 10px 26px rgba(37, 99, 235, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 0 0 0 rgba(6, 182, 212, 0); }
}
@keyframes emBtnPulse {
  0% { box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 0 rgba(6, 182, 212, 0.55); }
  70% { box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 14px rgba(6, 182, 212, 0); }
  100% { box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 0 rgba(6, 182, 212, 0); }
}
@keyframes emCtaShine { 0%, 55% { left: -80%; } 100% { left: 200%; } }
@keyframes emBtnShine { 0%, 55% { left: -80%; } 100% { left: 200%; } }
@keyframes emRing {
  0%, 40%, 100% { transform: rotate(0); }
  5% { transform: rotate(-22deg); }
  10% { transform: rotate(20deg); }
  15% { transform: rotate(-16deg); }
  20% { transform: rotate(14deg); }
  25% { transform: rotate(-8deg); }
  30% { transform: rotate(6deg); }
  35% { transform: rotate(0); }
}
@keyframes emRingFast {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-18deg); }
  75% { transform: rotate(18deg); }
}
`;

const BRANDS = { bosch: "Bosch", samsung: "Samsung", lg: "LG", siemens: "Siemens", miele: "Miele" };

function getSublinkInfo(href) {
  const lower = (href || "").toLowerCase();
  if (lower.includes("condicioner")) {
    return { ico: "❄️", ua: "Спліт-системи: діагностика та ремонт", ru: "Сплит-системы: диагностика и ремонт" };
  }
  if (lower.includes("refrigerator")) {
    return { ico: "🧊", ua: "Не морозить, протікає, шумить", ru: "Не морозит, течёт, шумит" };
  }
  if (lower.includes("dishwashing")) {
    return { ico: "🍽️", ua: "Не миє, не зливає воду, видає помилку", ru: "Не моет, не сливает воду, выдаёт ошибку" };
  }
  if (/\/remont\/levij\/?$/.test(lower)) {
    return { ico: "📍", ua: "Виїзд майстра по лівому березі Києва", ru: "Выезд мастера по левому берегу Киева" };
  }
  if (/\/remont\/pravij\/?$/.test(lower)) {
    return { ico: "📍", ua: "Виїзд майстра по правому березі Києва", ru: "Выезд мастера по правому берегу Киева" };
  }
  if (lower.includes("/remont-washing-mashin")) {
    let br = "";
    for (const k in BRANDS) {
      if (lower.includes(k)) {
        br = BRANDS[k];
        break;
      }
    }
    const s = br ? ` ${br}` : "";
    return {
      ico: "🧺",
      ua: `Пральні машини${s}: діагностика та ремонт`,
      ru: `Стиральные машины${s}: диагностика и ремонт`,
    };
  }
  return null;
}

export default function CustomCodeClient({ settings = {} }) {
  const css = settings?.custom_code?.css || "";
  const js = settings?.custom_code?.js || "";

  useEffect(() => {
    const baseStyle = document.createElement("style");
    baseStyle.id = "em-builtin-custom-css";
    baseStyle.textContent = BUILTIN_STYLES;
    document.head.appendChild(baseStyle);

    let extraStyle = null;
    if (css) {
      extraStyle = document.createElement("style");
      extraStyle.id = "em-db-custom-css";
      extraStyle.textContent = css;
      document.head.appendChild(extraStyle);
    }

    return () => {
      baseStyle.remove();
      if (extraStyle) extraStyle.remove();
    };
  }, [css]);

  useEffect(() => {
    const decorateLinks = () => {
      const isRu = /^ru/i.test(document.documentElement.lang || "");
      const links = document.querySelectorAll(
        'a[data-testid^="nav-sublink-"], a[data-testid^="mobile-nav-sublink-"]'
      );
      links.forEach((a, i) => {
        const info = getSublinkInfo(a.getAttribute("href"));
        if (!info) return;
        a.classList.add("em-item");
        a.setAttribute("data-ico", info.ico);
        a.style.setProperty("--i", String(i % 8));
        let descEl = a.querySelector(":scope > .em-desc");
        const txt = isRu ? info.ru : info.ua;
        if (!descEl) {
          descEl = document.createElement("span");
          descEl.className = "em-desc";
          descEl.textContent = txt;
          a.appendChild(descEl);
        } else if (descEl.textContent !== txt) {
          descEl.textContent = txt;
        }
      });
    };

    decorateLinks();
    const observer = new MutationObserver(decorateLinks);
    observer.observe(document.body, { childList: true, subtree: true });

    let customCleanup = null;
    if (js) {
      try {
        const result = new Function(js)();
        if (typeof result === "function") customCleanup = result;
      } catch (err) {
        console.error("Custom script failed:", err);
      }
    }

    return () => {
      observer.disconnect();
      if (typeof customCleanup === "function") customCleanup();
    };
  }, [js]);

  return null;
}
