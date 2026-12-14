"use client";

import { useEffect } from "react";

const BUILTIN_STYLES = `

.em-wow-reveal {
  perspective: 1200px;
  backface-visibility: hidden;
  will-change: opacity, transform;
}

.em-wow-inner {
  position: relative;
  opacity: 0;
  transform: translate3d(0, 56px, -45px) rotateX(6deg) scale(0.95);
  filter: blur(4px);
  transition:
    opacity 0.95s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.95s cubic-bezier(0.16, 1, 0.3, 1),
    filter 0.85s cubic-bezier(0.16, 1, 0.3, 1);
  transform-origin: center top;
}

.em-wow-glimmer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: linear-gradient(
    135deg,
    transparent 20%,
    rgba(10, 68, 202, 0.04) 40%,
    rgba(6, 182, 212, 0.05) 50%,
    transparent 70%
  );
  background-size: 200% 200%;
  background-position: 120% 120%;
  opacity: 0;
  mix-blend-mode: color-dodge;
  transition:
    opacity 1s ease-out,
    background-position 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 40;
}

.em-wow-reveal.is-revealed {
  will-change: auto;
}

.em-wow-reveal.is-revealed .em-wow-inner {
  opacity: 1;
  transform: translate3d(0, 0, 0) rotateX(0deg) scale(1);
  filter: blur(0);
}

.em-wow-reveal.is-revealed .em-wow-glimmer {
  opacity: 1;
  background-position: -20% -20%;
}

.em-wow-reveal.is-revealed h2,
.em-wow-reveal.is-revealed .em-hero-title {
  animation: emWowTextSlide 0.85s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.em-wow-reveal.is-revealed p,
.em-wow-reveal.is-revealed .em-hero-subtitle {
  animation: emWowTextSlide 0.95s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

.em-wow-reveal.is-revealed .grid > div,
.em-wow-reveal.is-revealed .grid > a,
.em-wow-reveal.is-revealed .em-faq-item,
.em-wow-reveal.is-revealed .em-discount-card {
  animation: emWowItemPop 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(1),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(1) {
  animation-delay: 0.12s;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(2),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(2) {
  animation-delay: 0.22s;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(3),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(3) {
  animation-delay: 0.32s;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(4),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(4) {
  animation-delay: 0.42s;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(5),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(5) {
  animation-delay: 0.52s;
}

.em-wow-reveal.is-revealed .grid > *:nth-child(6),
.em-wow-reveal.is-revealed .em-faq-item:nth-child(6) {
  animation-delay: 0.62s;
}

@keyframes emWowTextSlide {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes emWowItemPop {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.975);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .em-wow-reveal,
  .em-wow-inner,
  .em-wow-glimmer,
  .em-wow-reveal.is-revealed h2,
  .em-wow-reveal.is-revealed p,
  .em-wow-reveal.is-revealed .grid > *,
  .em-wow-reveal.is-revealed .em-faq-item,
  .em-wow-reveal.is-revealed .em-discount-card {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    animation: none !important;
    transition: none !important;
  }
}



[data-testid="hero-section"] .em-hero-media {
  max-width: 476px !important;
  width: 100% !important;
}
[data-testid="hero-section"] .em-hero-media img {
  width: 100% !important;
  height: 592px !important;
  max-height: 592px !important;
  object-fit: cover !important;
}
@media (max-width: 1023px) {
  [data-testid="hero-section"] .em-hero-media img {
    height: 540px !important;
    max-height: 540px !important;
  }
}
@media (max-width: 639px) {
  [data-testid="hero-section"] .em-hero-media img {
    height: 460px !important;
    max-height: 460px !important;
  }
}



@keyframes emFaqReveal {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.em-faq-item[open] .em-faq-panel {
  animation: emFaqReveal 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.em-faq-item summary::-webkit-details-marker {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .em-faq-item,
  .em-faq-item .em-faq-panel,
  .em-faq-plus {
    animation: none !important;
    transition: none !important;
  }
}



@keyframes emHeroFadeUp {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes emHeroMediaIn {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.em-hero-eyebrow {
  animation: emHeroFadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.em-hero-title {
  animation: emHeroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.06s both;
}

.em-hero-subtitle {
  animation: emHeroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
}

.em-hero-actions {
  animation: emHeroFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
}

.em-hero-media {
  animation: emHeroMediaIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
}

.em-hero-badge {
  animation: emHeroFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both;
}

.em-hero-actions .em-phones {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 10px !important;
  margin-left: 0 !important;
  margin-top: 12px !important;
}

@media (prefers-reduced-motion: reduce) {
  .em-hero-eyebrow,
  .em-hero-title,
  .em-hero-subtitle,
  .em-hero-actions,
  .em-hero-media,
  .em-hero-badge {
    animation: none !important;
  }
}



header [data-testid^="nav-dropdown-"] > div {
  width: 356px !important;
  animation: emDrop .2s ease both !important;
}
a.em-item[data-testid^="nav-sublink-"] {
  display: grid !important;
  grid-template-columns: 34px minmax(0, 1fr) auto !important;
  column-gap: 12px !important;
  row-gap: 2px !important;
  align-items: center !important;
  padding: 10px 14px !important;
  animation: none !important;
  transform: none !important;
  opacity: 1 !important;
}
a.em-item[data-testid^="nav-sublink-"] .em-mi {
  grid-column: 1 !important;
  grid-row: 1 / span 2 !important;
  margin-right: 0 !important;
  align-self: center !important;
}
a.em-item[data-testid^="nav-sublink-"] > strong {
  grid-column: 2 !important;
  grid-row: 1 !important;
  display: block !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  line-height: 1.25 !important;
  margin: 0 !important;
  padding: 0 !important;
  transform: none !important;
}
a.em-item[data-testid^="nav-sublink-"] .em-desc {
  grid-column: 2 !important;
  grid-row: 2 !important;
  display: block !important;
  max-width: none !important;
  margin-top: 2px !important;
  font-size: 12px !important;
  line-height: 1.35 !important;
  font-weight: 400 !important;
  color: #5C5D60 !important;
  opacity: 0.78 !important;
  white-space: normal !important;
  transform: none !important;
}
a.em-item[data-testid^="nav-sublink-"]:hover .em-desc {
  opacity: 1 !important;
  transform: none !important;
}
a.em-item[data-testid^="nav-sublink-"] > svg {
  grid-column: 3 !important;
  grid-row: 1 / span 2 !important;
  justify-self: end !important;
  align-self: center !important;
}


:root{--em-accent:#3b82f6;--em-accent2:#06b6d4}
header{backdrop-filter:saturate(180%) blur(14px);-webkit-backdrop-filter:saturate(180%) blur(14px);box-shadow:0 6px 24px rgba(15,23,42,.08);transition:box-shadow .25s ease,background-color .25s ease}
header nav a{position:relative;transition:color .2s ease,opacity .2s ease;letter-spacing:.01em}
header nav > ul > li > a::after,header nav > a::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:2px;border-radius:2px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .28s ease}
header nav > ul > li > a:hover::after,header nav > a:hover::after{transform:scaleX(1)}
header [data-testid^="nav-dropdown-"] > div{width:350px!important;border-radius:18px;padding:10px;box-shadow:0 20px 50px rgba(15,23,42,.2);border:1px solid rgba(148,163,184,.25);animation:emDrop .24s ease both}
a.em-item[data-testid^="nav-sublink-"]{display:grid!important;grid-template-columns:34px minmax(0,1fr) auto;column-gap:12px;align-items:center;padding:10px 14px;border-radius:12px;position:relative;overflow:hidden;transition:background-color .25s ease,transform .25s ease,box-shadow .25s ease;animation:emItem .4s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*45ms + 60ms)}
a.em-item[data-testid^="nav-sublink-"] .em-mi{grid-column:1;grid-row:1 / span 2;margin-right:0;order:-1;align-self:center}
a.em-item[data-testid^="nav-sublink-"] .em-desc{grid-column:2 / span 2;grid-row:2;max-width:none;margin-top:2px;font-size:12px;line-height:1.35;font-weight:400;opacity:.68;white-space:normal;transition:opacity .25s ease,transform .25s ease}
a.em-item[data-testid^="nav-sublink-"]:hover .em-desc{opacity:1;transform:translateX(2px)}
a.em-item[data-testid^="nav-sublink-"] > svg{grid-column:3;grid-row:1;justify-self:end}
@keyframes emDrop{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes emItem{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.em-call,[data-testid^="hero-cta"]{position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:12px;padding:8px 26px 8px 8px!important;border-radius:999px;font-weight:700;letter-spacing:.03em;color:#fff;text-decoration:none;cursor:pointer;border:0;background-color:#2563eb;background-image:linear-gradient(110deg,#2563eb 0%,#06b6d4 45%,#3b82f6 75%,#2563eb 100%);background-size:220% 100%;background-position:0 0;box-shadow:0 10px 26px rgba(37,99,235,.38),inset 0 1px 0 rgba(255,255,255,.4),0 0 0 0 rgba(6,182,212,.55);animation:emCtaFlow 5s ease-in-out infinite alternate,emCtaPulse 2.8s ease-out infinite;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s ease,filter .25s ease!important}
[data-testid^="hero-cta"]{font-size:16px;padding:9px 30px 9px 9px!important}
.em-call::before,[data-testid^="hero-cta"]::before{content:"";flex:0 0 auto;width:36px;height:36px;border-radius:50%;background-color:rgba(255,255,255,.22);background-repeat:no-repeat;background-position:center;background-size:18px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fff'%3E%3Cpath d='M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z'/%3E%3C/svg%3E");box-shadow:inset 0 0 0 1px rgba(255,255,255,.45);transform-origin:50% 50%;animation:emRing 3.6s ease-in-out infinite;position:static;transition:background-color .3s ease}
.em-call::after,[data-testid^="hero-cta"]::after{display:block!important;content:"";position:absolute;top:0;bottom:auto;right:auto;left:-80%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);transform:skewX(-20deg);animation:emCtaShine 4s ease-in-out infinite;pointer-events:none;z-index:2}
.em-call:hover,[data-testid^="hero-cta"]:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.08) saturate(1.1);animation:emCtaFlow 1.6s ease-in-out infinite alternate;box-shadow:0 18px 38px rgba(6,182,212,.5),inset 0 1px 0 rgba(255,255,255,.5)}
.em-call:hover::before,[data-testid^="hero-cta"]:hover::before{background-color:#fff;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%232563eb'%3E%3Cpath d='M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z'/%3E%3C/svg%3E");animation:emRingFast .6s ease-in-out infinite}
.em-call:hover::after,[data-testid^="hero-cta"]:hover::after{animation-duration:1.4s}
.em-call:active,[data-testid^="hero-cta"]:active{transform:translateY(0) scale(.96)}
@keyframes emCtaFlow{from{background-position:0 0}to{background-position:100% 0}}
@keyframes emCtaPulse{0%{box-shadow:0 10px 26px rgba(37,99,235,.38),inset 0 1px 0 rgba(255,255,255,.4),0 0 0 0 rgba(6,182,212,.55)}70%{box-shadow:0 10px 26px rgba(37,99,235,.38),inset 0 1px 0 rgba(255,255,255,.4),0 0 0 18px rgba(6,182,212,0)}100%{box-shadow:0 10px 26px rgba(37,99,235,.38),inset 0 1px 0 rgba(255,255,255,.4),0 0 0 0 rgba(6,182,212,0)}}
@keyframes emCtaShine{0%,55%{left:-80%}100%{left:200%}}
@property --emA{syntax:'<angle>';inherits:false;initial-value:0deg}
.em-phones{display:inline-flex;align-items:center;gap:10px;margin-left:12px;vertical-align:middle}
.em-ph{position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:10px;padding:6px 18px 6px 6px;border-radius:999px;font-weight:700;font-size:14px;letter-spacing:.03em;line-height:1;text-decoration:none;color:inherit;white-space:nowrap;background:linear-gradient(135deg,rgba(59,130,246,.12),rgba(6,182,212,.12));box-shadow:0 4px 14px rgba(59,130,246,.16);overflow:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s ease,background .35s ease,color .25s ease;animation:emPhIn .6s cubic-bezier(.2,.8,.2,1) both}
.em-ph:nth-child(2){animation-delay:.14s}
.em-ph::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:conic-gradient(from var(--emA),#3b82f6,#06b6d4,rgba(59,130,246,.12) 45%,#3b82f6);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask-composite:exclude;animation:emSpin 4s linear infinite;pointer-events:none}
.em-ph:nth-child(2)::before{animation-delay:-2s}
.em-ph::after{display:block!important;content:"";position:absolute;top:0;left:-70%;width:45%;height:100%;right:auto;bottom:auto;border-radius:0;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);transition:left .75s ease;pointer-events:none;z-index:2}
.em-ph:hover::after{left:150%}
.em-ph b{font-weight:700;position:relative;z-index:1}
.em-ph-ico{position:relative;width:28px;height:28px;flex:0 0 28px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--em-accent),var(--em-accent2));box-shadow:0 3px 8px rgba(59,130,246,.4);transition:transform .35s cubic-bezier(.3,1.6,.5,1),background .3s ease,color .3s ease}
.em-ph-ico::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--em-accent2);opacity:.55;z-index:-1;animation:emRipple 2.4s ease-out infinite}
.em-ph:nth-child(2) .em-ph-ico::before{animation-delay:1.2s}
.em-ph-ico svg{width:15px;height:15px;fill:currentColor;display:block;transform-origin:50% 50%;animation:emRing 3.6s ease-in-out infinite}
.em-ph:nth-child(2) .em-ph-ico svg{animation-delay:1.8s}
.em-ph:hover{transform:translateY(-3px) scale(1.03);color:#fff;background:linear-gradient(135deg,var(--em-accent),var(--em-accent2));box-shadow:0 12px 26px rgba(59,130,246,.42)}
.em-ph:hover .em-ph-ico{background:#fff;color:var(--em-accent);transform:rotate(-8deg) scale(1.08)}
.em-ph:hover .em-ph-ico svg{animation:emRingFast .6s ease-in-out infinite}
@keyframes emPhIn{from{opacity:0;transform:translateX(-12px) scale(.9)}to{opacity:1;transform:translateX(0) scale(1)}}
@keyframes emSpin{to{--emA:360deg}}
@keyframes emRipple{0%{transform:scale(1);opacity:.55}70%,100%{transform:scale(1.45);opacity:0}}
@keyframes emRing{0%,40%,100%{transform:rotate(0)}5%{transform:rotate(-22deg)}10%{transform:rotate(20deg)}15%{transform:rotate(-16deg)}20%{transform:rotate(14deg)}25%{transform:rotate(-8deg)}30%{transform:rotate(6deg)}35%{transform:rotate(0)}}
@keyframes emRingFast{0%,100%{transform:rotate(0)}25%{transform:rotate(-18deg)}75%{transform:rotate(18deg)}}
header a[data-testid="header-phone-button"]{position:relative;isolation:isolate;overflow:hidden;gap:10px;padding:7px 22px 7px 7px;font-weight:700;letter-spacing:.04em;font-variant-numeric:tabular-nums;text-decoration:none;background-image:linear-gradient(110deg,#2563eb 0%,#06b6d4 45%,#3b82f6 75%,#2563eb 100%);background-size:220% 100%;background-position:0 0;box-shadow:0 6px 18px rgba(37,99,235,.35),inset 0 1px 0 rgba(255,255,255,.35),0 0 0 0 rgba(6,182,212,.55);animation:emBtnFlow 5s ease-in-out infinite alternate,emBtnPulse 2.8s ease-out infinite;transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s ease,filter .25s ease}
header a[data-testid="header-phone-button"] > svg{box-sizing:content-box;width:16px;height:16px;padding:6px;border-radius:50%;flex:0 0 auto;background:rgba(255,255,255,.22);box-shadow:inset 0 0 0 1px rgba(255,255,255,.4);transform-origin:50% 50%;animation:emRing 3.6s ease-in-out infinite;transition:background .3s ease,color .3s ease}
header a[data-testid="header-phone-button"]::before{content:"";position:absolute;top:0;left:-80%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);transform:skewX(-20deg);animation:emBtnShine 4.2s ease-in-out infinite;pointer-events:none;z-index:1}
header a[data-testid="header-phone-button"]:hover{transform:translateY(-2px) scale(1.05);filter:brightness(1.08) saturate(1.1);animation:emBtnFlow 1.6s ease-in-out infinite alternate;box-shadow:0 14px 30px rgba(6,182,212,.45),inset 0 1px 0 rgba(255,255,255,.45)}
header a[data-testid="header-phone-button"]:hover > svg{background:#fff;color:#2563eb;animation:emRingFast .6s ease-in-out infinite}
@keyframes emBtnFlow{from{background-position:0 0}to{background-position:100% 0}}
@keyframes emBtnPulse{0%{box-shadow:0 6px 18px rgba(37,99,235,.35),inset 0 1px 0 rgba(255,255,255,.35),0 0 0 0 rgba(6,182,212,.55)}70%{box-shadow:0 6px 18px rgba(37,99,235,.35),inset 0 1px 0 rgba(255,255,255,.35),0 0 0 14px rgba(6,182,212,0)}100%{box-shadow:0 6px 18px rgba(37,99,235,.35),inset 0 1px 0 rgba(255,255,255,.35),0 0 0 0 rgba(6,182,212,0)}}
@keyframes emBtnShine{0%,55%{left:-80%}100%{left:200%}}
@media (max-width:1100px){
  html body .em-phones{display:flex!important;flex-wrap:wrap!important;gap:8px!important;margin-left:0!important;margin-top:10px!important;width:100%!important}
  html body .em-phones .em-ph{display:inline-flex!important;align-items:center!important;padding:6px 12px 6px 6px!important;font-size:13px!important;gap:8px!important;width:auto!important;max-width:100%!important}
  html body .em-phones .em-ph b{display:inline!important;visibility:visible!important;opacity:1!important;width:auto!important;height:auto!important;overflow:visible!important}
  html body .em-phones .em-ph-ico{width:24px!important;height:24px!important;flex:0 0 24px!important}
  html body .em-phones .em-ph-ico svg{width:13px!important;height:13px!important}
}
@media (max-width:420px){
  html body .em-phones .em-ph{padding:6px 10px 6px 5px!important;font-size:12px!important;gap:6px!important;letter-spacing:0!important}
}
@media (prefers-reduced-motion:reduce){header *,header *::before,header *::after{transition:none!important;animation:none!important}}
`;

var BRANDS = { bosch: "Bosch", samsung: "Samsung", lg: "LG", siemens: "Siemens", miele: "Miele" };
var PHONES = [
  { tel: "+380974639900", text: "(097) 463 99 00" },
  { tel: "+380634639900", text: "(063) 463 99 00" }
];
var PH_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>';

function getSublinkInfo(href) {
  var lower = (href || "").toLowerCase();
  if (lower.indexOf("condicioner") > -1) {
    return { ico: "❄️", ua: "Спліт-системи: діагностика та ремонт", ru: "Сплит-системы: диагностика и ремонт" };
  }
  if (lower.indexOf("refrigerator") > -1) {
    return { ico: "🧊", ua: "Не морозить, протікає, шумить", ru: "Не морозит, течёт, шумит" };
  }
  if (lower.indexOf("dishwashing") > -1) {
    return { ico: "🍽️", ua: "Не миє, не зливає воду, видає помилку", ru: "Не моет, не сливает воду, выдаёт ошибку" };
  }
  if (/\/remont\/levij\/?$/.test(lower)) {
    return { ico: "📍", ua: "Виїзд майстра по лівому березі Києва", ru: "Выезд мастера по левому берегу Киева" };
  }
  if (/\/remont\/pravij\/?$/.test(lower)) {
    return { ico: "📍", ua: "Виїзд майстра по правому березі Києва", ru: "Выезд мастера по правому берегу Киева" };
  }
  if (lower.indexOf("/remont-washing-mashin") > -1) {
    var br = "";
    for (var k in BRANDS) {
      if (lower.indexOf(k) > -1) {
        br = BRANDS[k];
        break;
      }
    }
    var s = br ? " " + br : "";
    return {
      ico: "🧺",
      ua: "Пральні машини" + s + ": діагностика та ремонт",
      ru: "Стиральные машины" + s + ": диагностика и ремонт"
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
    const isRu = () => {
      const b = document.querySelector('[data-testid="lang-option-ru"]');
      if (b && /bg-accent/.test(b.className)) return true;
      const a = document.querySelector('[data-testid="lang-option-ua"]');
      if (a && /bg-accent/.test(a.className)) return false;
      return /^ru/i.test(document.documentElement.lang || "");
    };

    const decorateLinks = () => {
      const ru = isRu();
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
        const txt = ru ? info.ru : info.ua;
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

    const syncPhoneVisibility = () => {
      const labels = document.querySelectorAll(".em-phones .em-ph b");
      labels.forEach((lbl) => {
        if (lbl.style.getPropertyValue("display") !== "inline") {
          lbl.style.setProperty("display", "inline", "important");
        }
        lbl.style.setProperty("visibility", "visible", "important");
        lbl.style.setProperty("opacity", "1", "important");
      });
    };

    const ensurePhones = () => {
      const cta = document.querySelector('[data-testid^="hero-cta"]');
      if (!cta || !cta.parentNode) return;
      const parent = cta.parentNode;
      if (!parent.querySelector(".em-phones")) {
        const wrap = document.createElement("span");
        wrap.className = "em-phones";
        PHONES.forEach((p) => {
          const a = document.createElement("a");
          a.className = "em-ph";
          a.href = "tel:" + p.tel;
          a.setAttribute("aria-label", p.text);
          a.innerHTML = `<span class="em-ph-ico">${PH_SVG}</span><b>${p.text}</b>`;
          wrap.appendChild(a);
        });
        cta.insertAdjacentElement("afterend", wrap);
      }
      syncPhoneVisibility();
    };

    let raf = 0;
    const run = () => {
      raf = 0;
      try {
        decorateLinks();
        ensurePhones();
      } catch (e) {
        console.error(e);
      }
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(run);
    };

    run();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    const timer = window.setInterval(syncPhoneVisibility, 500);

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
      if (raf) window.cancelAnimationFrame(raf);
      window.clearInterval(timer);
      observer.disconnect();
      if (typeof customCleanup === "function") customCleanup();
    };
  }, [js]);

  return null;
}
