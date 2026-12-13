"use client";

import { useEffect } from "react";

const BUILTIN_STYLES = `
body { zoom: 0.95; }

:root { --em-accent: #3b82f6; --em-accent2: #06b6d4; }

header [data-testid^="nav-dropdown-"] > div { width: 350px !important; }
a.em-item[data-ico][data-testid^="nav-sublink-"] {
  display: grid !important;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  column-gap: 12px;
  align-items: center;
  padding: 10px 14px;
}
a.em-item[data-ico][data-testid^="nav-sublink-"]::before {
  content: attr(data-ico);
  grid-column: 1;
  grid-row: 1 / span 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  font-size: 18px;
  line-height: 1;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.18), rgba(6, 182, 212, 0.18));
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.22);
  transition: transform 0.35s cubic-bezier(0.3, 1.6, 0.5, 1), background 0.3s ease;
}
a.em-item[data-testid^="nav-sublink-"]:hover::before {
  transform: scale(1.12) rotate(-6deg);
  background: linear-gradient(135deg, var(--em-accent), var(--em-accent2));
  box-shadow: 0 6px 14px rgba(59, 130, 246, 0.35);
}
a.em-item[data-testid^="nav-sublink-"] .em-desc {
  grid-column: 2 / span 2;
  grid-row: 2;
  max-width: none;
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.35;
  opacity: 0.72;
  white-space: normal;
}
a.em-item[data-testid^="nav-sublink-"] > svg {
  grid-column: 3;
  grid-row: 1;
  justify-self: end;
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
    if (!js) return;
    try {
      new Function(js)();
    } catch (err) {
      console.error("Custom script failed:", err);
    }
  }, [js]);

  return null;
}
