import { useMemo } from "react";
import { motion } from "framer-motion";

const REDUCED =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

function resolveRole(ckey = "") {
    const k = String(ckey).toLowerCase();
    if (k.includes("blog") || k.includes("блог")) return "blog";
    if (k.includes("ai") || k.includes("agent") || k.includes("агент")) return "ai";
    if (k.includes("media") || k.includes("медіа")) return "media";
    if (k.includes("request") || k.includes("call") || k.includes("заявк") || k.includes("виклик")) return "requests";
    if (k.includes("review") || k.includes("feedback") || k.includes("відгук")) return "reviews";
    if (k.includes("sec") || k.includes("безпек")) return "security";
    if (k.includes("set") || k.includes("налаштув")) return "settings";
    return "ai";
}

function BlogGirlScene({ suit }) {
    return (
        <g>
            {/* Косички */}
            <motion.path
                d="M12 10 Q7 15 9 23"
                stroke="#4A2E1B"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: [-3, 3, -3] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "12px 10px" }}
            />
            <motion.path
                d="M28 10 Q33 15 31 23"
                stroke="#4A2E1B"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: [3, -3, 3] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "28px 10px" }}
            />
            {/* Тулуб і голова */}
            <rect x="13" y="18" width="14" height="14" rx="5" fill={suit} />
            <motion.g
                animate={REDUCED ? {} : { rotate: [0, 5, 0, 4, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "20px 11px" }}
            >
                <circle cx="20" cy="11" r="7.5" fill="#F6D5B8" />
                <path d="M12.5 10 Q20 3.5 27.5 10 Q24 8 20 8 Q16 8 12.5 10 Z" fill="#4A2E1B" />
                <circle cx="17.3" cy="11.5" r="1.1" fill="#23272F" />
                <circle cx="22.7" cy="11.5" r="1.1" fill="#23272F" />
                <path d="M18.2 14.5 Q20 15.8 21.8 14.5" stroke="#8A5636" strokeWidth="0.9" fill="none" strokeLinecap="round" />
            </motion.g>
            {/* Книжка */}
            <path d="M9 28 L18 26.5 L18 35.5 L9 37 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="0.9" />
            <path d="M18 26.5 L27 28 L27 37 L18 35.5 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="0.9" />
            {/* Блокнот і ручка, що пише */}
            <rect x="24" y="23" width="9" height="11" rx="1.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1" />
            <motion.line
                x1="25.5"
                y1="26"
                x2="31"
                y2="26"
                stroke="#2563EB"
                strokeWidth="1.4"
                strokeLinecap="round"
                animate={REDUCED ? {} : { y: [0, 2.2, 4.4, 0], x: [-1, 1.5, -1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
        </g>
    );
}

function AiGuyScene({ suit }) {
    return (
        <g>
            {/* Тулуб і голова в окулярах */}
            <rect x="12" y="19" width="16" height="13" rx="5" fill={suit} />
            <circle cx="20" cy="12" r="7.5" fill="#F2CFAF" />
            <path d="M13 10 Q20 4 27 10 Z" fill="#2C3545" />
            {/* Окуляри */}
            <rect x="14.2" y="9.8" width="4.8" height="3.8" rx="1.2" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1" />
            <rect x="21" y="9.8" width="4.8" height="3.8" rx="1.2" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1" />
            <line x1="19" y1="11.6" x2="21" y2="11.6" stroke="#0F172A" strokeWidth="1" />
            {/* Ноутбук */}
            <path d="M11 31 L29 31 L31 35 L9 35 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="0.9" />
            <rect x="13" y="24" width="14" height="7" rx="1.2" fill="#1E293B" />
            {/* Бульбашки коду та зірочки над головою */}
            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [2, -7], opacity: [0, 1, 0] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: "easeOut" }}
            >
                <rect x="6" y="4" width="11" height="6" rx="2.5" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="0.8" />
                <text x="11.5" y="8.5" textAnchor="middle" fontSize="4.2" fill="#1D4ED8">{"</>"}</text>
            </motion.g>
            <motion.path
                d="M29 5 L29.9 7.2 L32.2 8.1 L29.9 9 L29 11.2 L28.1 9 L25.8 8.1 L28.1 7.2 Z"
                fill="#FACC15"
                animate={REDUCED ? {} : { scale: [0.7, 1.2, 0.7], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "29px 8px" }}
            />
        </g>
    );
}

function MediaGirlScene({ suit }) {
    return (
        <g>
            <rect x="13" y="19" width="14" height="13" rx="5" fill={suit} />
            {/* Гойдання головою в такт */}
            <motion.g
                animate={REDUCED ? {} : { rotate: [-6, 6, -6], y: [0, 1.2, 0] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "20px 12px" }}
            >
                <circle cx="20" cy="12" r="7.2" fill="#F7D7BC" />
                <path d="M13 11 Q20 4.5 27 11 Z" fill="#5C2D50" />
                <circle cx="17.5" cy="12.2" r="1" fill="#1F2937" />
                <circle cx="22.5" cy="12.2" r="1" fill="#1F2937" />
                <path d="M18 15 Q20 16.4 22 15" stroke="#8C5230" strokeWidth="0.9" fill="none" strokeLinecap="round" />
                {/* Великі навушники */}
                <path d="M12 12 Q12 3.5 20 3.5 Q28 3.5 28 12" stroke="#EC4899" strokeWidth="2.4" fill="none" />
                <rect x="10.2" y="9.5" width="3.5" height="6.5" rx="1.7" fill="#DB2777" />
                <rect x="26.3" y="9.5" width="3.5" height="6.5" rx="1.7" fill="#DB2777" />
            </motion.g>
            {/* Нотка та іконка відтворення */}
            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [1, -7], opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            >
                <circle cx="7.5" cy="19" r="1.8" fill="#FDE047" />
                <path d="M9.3 19 L9.3 13.5 L12 14.5" stroke="#FDE047" strokeWidth="1.2" fill="none" />
            </motion.g>
            <motion.polygon
                points="30,15 34.5,17.5 30,20"
                fill="#38BDF8"
                animate={REDUCED ? {} : { scale: [0.9, 1.15, 0.9], opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{ transformOrigin: "32px 17.5px" }}
            />
        </g>
    );
}

function RequestsGuyScene({ suit }) {
    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="4.5" fill={suit} />
            <circle cx="20" cy="12" r="7.2" fill="#F2CFAF" />
            <path d="M13 10 Q20 4.5 27 10 Z" fill="#334155" />
            {/* Викрутка / ключ у руці */}
            <line x1="27" y1="24" x2="34" y2="18" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="34.5" cy="17.5" r="2.2" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />
            {/* Крапля поту, що падає */}
            <motion.path
                d="M14 9 Q15.6 11.5 14 13.2 Q12.4 11.5 14 9 Z"
                fill="#7DD3FC"
                animate={REDUCED ? { opacity: 1 } : { y: [0, 6], opacity: [1, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeIn" }}
            />
            {/* Маленька іконка годинника поруч */}
            <motion.g
                animate={REDUCED ? {} : { y: [-2, 3, -2] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="8" cy="27" r="4.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                <line x1="8" y1="27" x2="8" y2="24.6" stroke="#B45309" strokeWidth="1.1" strokeLinecap="round" />
                <line x1="8" y1="27" x2="10" y2="27" stroke="#B45309" strokeWidth="1.1" strokeLinecap="round" />
            </motion.g>
        </g>
    );
}

function ReviewsGuyScene({ suit }) {
    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="5" fill={suit} />
            <circle cx="20" cy="12" r="7.2" fill="#F4D3B6" />
            <path d="M13.2 9.5 Q20 4 26.8 9.5 Z" fill="#3B2F2F" />
            <circle cx="17.5" cy="12" r="1" fill="#1E293B" />
            <circle cx="22.5" cy="12" r="1" fill="#1E293B" />
            <path d="M17.8 14.8 Q20 16.5 22.2 14.8" stroke="#8A5636" strokeWidth="1" fill="none" strokeLinecap="round" />
            {/* Планшет */}
            <rect x="14" y="23" width="12" height="15" rx="1.6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1" />
            <motion.rect
                x="15.6"
                y="25"
                width="8.8"
                height="2.2"
                rx="1"
                fill="#38BDF8"
                animate={REDUCED ? {} : { y: [0, 4, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Сердечко та зірочка рейтингу */}
            <motion.path
                d="M9 11 C9 9.2 11.4 9.2 11.4 11 C11.4 12.6 9 14 9 14 C9 14 6.6 12.6 6.6 11 C6.6 9.2 9 9.2 9 11 Z"
                fill="#FB7185"
                animate={REDUCED ? { opacity: 1 } : { y: [2, -5], opacity: [0, 1, 0] }}
                transition={{ duration: 1.7, repeat: Infinity }}
            />
            <motion.path
                d="M31 7 L31.8 8.8 L33.8 9.1 L32.4 10.5 L32.7 12.5 L31 11.5 L29.3 12.5 L29.6 10.5 L28.2 9.1 L30.2 8.8 Z"
                fill="#FBBF24"
                animate={REDUCED ? {} : { scale: [0.85, 1.15, 0.85] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                style={{ transformOrigin: "31px 10px" }}
            />
        </g>
    );
}

function SecurityGirlScene({ suit }) {
    return (
        <g>
            <rect x="13" y="19" width="14" height="14" rx="5" fill={suit} />
            <circle cx="20" cy="11.5" r="7.2" fill="#F7D7BC" />
            <path d="M13 10 Q20 4 27 10 Z" fill="#312E81" />
            {/* Щит */}
            <path
                d="M15 24 L25 24 L25 30.5 Q25 35.5 20 38 Q15 35.5 15 30.5 Z"
                fill="#E0E7FF"
                stroke="#4338CA"
                strokeWidth="1.4"
            />
            <path d="M18 30 L19.6 31.6 L22.5 28.4" stroke="#16A34A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Іконки замків, що обертаються */}
            <motion.g
                animate={REDUCED ? {} : { rotate: 360 }}
                transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "20px 23px" }}
            >
                <g transform="translate(6, 12)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <path d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1" stroke="#92400E" strokeWidth="0.8" fill="none" />
                </g>
                <g transform="translate(34, 24)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <path d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1" stroke="#92400E" strokeWidth="0.8" fill="none" />
                </g>
            </motion.g>
        </g>
    );
}

function SettingsGuyScene({ suit }) {
    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="4.5" fill={suit} />
            <circle cx="20" cy="12" r="7.2" fill="#F2CFAF" />
            <path d="M13 10 Q20 4.5 27 10 Z" fill="#1E293B" />
            {/* Гайковий ключ, що обертається */}
            <motion.g
                animate={REDUCED ? {} : { rotate: [-25, 25, -25] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "10px 26px" }}
            >
                <line x1="7" y1="29" x2="13" y2="23" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="13.5" cy="22.5" r="2.3" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />
            </motion.g>
            {/* Великий важіль, що перемикається */}
            <rect x="26" y="29" width="9" height="6" rx="1.5" fill="#475569" />
            <motion.line
                x1="30.5"
                y1="29"
                x2="30.5"
                y2="19"
                stroke="#EF4444"
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={REDUCED ? {} : { rotate: [-28, 28, -28] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "30.5px 29px" }}
            />
            <motion.circle
                cx="30.5"
                cy="19"
                r="2.6"
                fill="#FCA5A5"
                animate={REDUCED ? {} : { rotate: [-28, 28, -28] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "30.5px 29px" }}
            />
        </g>
    );
}

export default function TileCharacter({ ckey, seed = 0, suit = "#0078D7" }) {
    const role = useMemo(() => resolveRole(ckey), [ckey]);

    return (
        <motion.div
            className="pointer-events-none absolute right-0.5 top-0 h-11 w-9"
            initial={false}
            animate={REDUCED ? {} : { y: [0, -1, 0] }}
            transition={{ duration: 2.6 + (seed % 3) * 0.4, repeat: Infinity, ease: "easeInOut" }}
            data-testid={`tile-character-${ckey}`}
            data-role={role}
            aria-hidden="true"
        >
            <svg viewBox="0 0 40 42" className="h-full w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]">
                {role === "blog" && <BlogGirlScene suit={suit} />}
                {role === "ai" && <AiGuyScene suit={suit} />}
                {role === "media" && <MediaGirlScene suit={suit} />}
                {role === "requests" && <RequestsGuyScene suit={suit} />}
                {role === "reviews" && <ReviewsGuyScene suit={suit} />}
                {role === "security" && <SecurityGirlScene suit={suit} />}
                {role === "settings" && <SettingsGuyScene suit={suit} />}
            </svg>
        </motion.div>
    );
}
