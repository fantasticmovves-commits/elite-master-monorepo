"use client";

import React from "react";

// Themed animated icons for the header dropdown (replace the 01-05 numbers).
const CSS = `
[data-testid^="nav-sublink-"]::before { display: none !important; }
.em-mi {
    order: -1;
    flex: none;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    margin-right: 12px;
    border-radius: 11px;
    color: #0A44CA;
    background: rgba(10, 68, 202, 0.08);
    transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.25s ease;
}
.em-mi svg { width: 24px; height: 24px; overflow: visible; }
[data-testid^="nav-sublink-"]:hover .em-mi,
[data-testid^="nav-sublink-"]:focus-visible .em-mi {
    color: #fff;
    background: linear-gradient(135deg, #0A44CA 0%, #2F6BFF 100%);
    box-shadow: 0 6px 14px rgba(10, 68, 202, 0.35);
    transform: rotate(-4deg) scale(1.06);
}
.em-mi .em-wr { transform-box: fill-box; transform-origin: 0% 100%; animation: em-mi-wrench 1.1s ease-in-out infinite; }
.em-mi .em-snow { transform-box: fill-box; transform-origin: 50% 50%; animation: em-mi-snow 2s ease-in-out infinite; }
.em-mi .em-air { animation: em-mi-air 1.6s ease-in-out infinite; }
.em-mi .em-air.a2 { animation-delay: 0.3s; }
.em-mi .em-air.a3 { animation-delay: 0.6s; }
.em-mi .em-spin { transform-box: fill-box; transform-origin: 50% 50%; animation: em-mi-spin 3s linear infinite; }
.em-mi .em-bub { animation: em-mi-bub 2.2s ease-in infinite; }
.em-mi .em-bub.b2 { animation-delay: 1s; }
.em-mi .em-bounce { animation: em-mi-bounce 1.2s ease-in-out infinite; }
.em-mi .em-rip { transform-box: fill-box; transform-origin: 50% 50%; animation: em-mi-rip 1.2s ease-out infinite; }
@keyframes em-mi-wrench { 0%, 100% { transform: rotate(-16deg); } 50% { transform: rotate(20deg); } }
@keyframes em-mi-snow { 0%, 100% { opacity: 0.35; transform: rotate(0) scale(0.9); } 50% { opacity: 1; transform: rotate(90deg) scale(1.15); } }
@keyframes em-mi-air { 0% { opacity: 0; transform: translateY(-3px); } 40% { opacity: 1; } 100% { opacity: 0; transform: translateY(4px); } }
@keyframes em-mi-spin { to { transform: rotate(360deg); } }
@keyframes em-mi-bub { 0% { opacity: 0; transform: translateY(2px); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-9px); } }
@keyframes em-mi-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
@keyframes em-mi-rip { 0% { opacity: 0.8; transform: scale(0.5); } 100% { opacity: 0; transform: scale(1.3); } }
@media (prefers-reduced-motion: reduce) {
    .em-mi * { animation: none !important; }
}
`;

if (typeof document !== "undefined" && !document.getElementById("em-menu-icons-css")) {
    const style = document.createElement("style");
    style.id = "em-menu-icons-css";
    style.textContent = CSS;
    document.head.appendChild(style);
}

function kindOf(link) {
    if (!link) return null;
    if (link.includes("condicioner")) return "ac";
    if (link.includes("refrigerator")) return "fridge";
    if (link.includes("dishwashing")) return "dish";
    if (link === "/remont/levij" || link === "/remont/pravij") return "pin";
    if (link.startsWith("/remont-washing-mashin")) return "washer";
    return null;
}

const ICONS = {
    fridge: (
        <>
            <rect x="8" y="3" width="14" height="26" rx="2.5" />
            <path d="M8 13h14" />
            <path d="M19.5 7v3M19.5 16v4" />
            <g className="em-snow"><path d="M13.5 6.5v4M11.5 8.5h4" /></g>
            <g className="em-wr">
                <path d="M19 28l7-7" />
                <circle cx="27.5" cy="19.5" r="2.6" />
            </g>
        </>
    ),
    ac: (
        <>
            <rect x="3" y="5" width="26" height="9" rx="2.5" />
            <path d="M7 11h18" />
            <g className="em-air a1"><path d="M9 18c1.5 1.5 1.5 3.5 0 5" /></g>
            <g className="em-air a2"><path d="M16 18c1.5 1.5 1.5 3.5 0 5" /></g>
            <g className="em-air a3"><path d="M23 18c1.5 1.5 1.5 3.5 0 5" /></g>
        </>
    ),
    dish: (
        <>
            <rect x="4" y="3" width="24" height="26" rx="3" />
            <path d="M4 9h24" />
            <circle cx="8" cy="6" r="0.6" />
            <circle cx="11.5" cy="6" r="0.6" />
            <circle cx="16" cy="19" r="6.5" />
            <g className="em-spin"><path d="M11 19h10M16 14v10" /></g>
            <circle className="em-bub b1" cx="7" cy="25" r="1" />
            <circle className="em-bub b2" cx="25" cy="24" r="1" />
        </>
    ),
    washer: (
        <>
            <rect x="5" y="3" width="22" height="26" rx="3" />
            <path d="M5 9h22" />
            <circle cx="9" cy="6" r="0.6" />
            <circle cx="12.5" cy="6" r="0.6" />
            <circle cx="16" cy="19" r="7" />
            <circle className="em-spin" cx="16" cy="19" r="3.6" strokeDasharray="5 4" />
        </>
    ),
    pin: (
        <>
            <ellipse className="em-rip" cx="16" cy="28" rx="7" ry="2" />
            <g className="em-bounce">
                <path d="M16 25C16 25 8 18 8 12.5a8 8 0 0 1 16 0C24 18 16 25 16 25z" />
                <circle cx="16" cy="12.5" r="3" />
            </g>
        </>
    ),
};

export default function MenuIcon({ link }) {
    const kind = kindOf(link);
    if (!kind) return null;
    return (
        <span className="em-mi" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {ICONS[kind]}
            </svg>
        </span>
    );
}
