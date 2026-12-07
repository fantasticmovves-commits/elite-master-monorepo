import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const REDUCED =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const ROLE_ACTIONS = {
    blog: [
        { id: "walk", emotion: "joy" },
        { id: "flip", emotion: "focus" },
        { id: "write", emotion: "surprised" },
    ],
    ai: [
        { id: "walk", emotion: "focus" },
        { id: "type", emotion: "surprised" },
        { id: "generate", emotion: "joy" },
    ],
    media: [
        { id: "walk", emotion: "vibe" },
        { id: "groove", emotion: "joy" },
        { id: "drop", emotion: "surprised" },
    ],
    requests: [
        { id: "walk", emotion: "focus" },
        { id: "wipe", emotion: "tired" },
        { id: "check", emotion: "surprised" },
    ],
    reviews: [
        { id: "walk", emotion: "joy" },
        { id: "swipe", emotion: "focus" },
        { id: "cheer", emotion: "surprised" },
    ],
    security: [
        { id: "walk", emotion: "determined" },
        { id: "guard", emotion: "focus" },
        { id: "lock", emotion: "joy" },
    ],
    settings: [
        { id: "walk", emotion: "determined" },
        { id: "wrench", emotion: "surprised" },
        { id: "lever", emotion: "joy" },
    ],
};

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

function AnimeFace({
    emotion = "focus",
    irisGradId = "irisBlue",
    cxLeft = 22.2,
    cxRight = 27.8,
    cy = 13.5,
    mouthY = 17.2,
}) {
    const isJoy = emotion === "joy";
    const isSurprised = emotion === "surprised";
    const isTired = emotion === "tired";
    const isDetermined = emotion === "determined";
    const isVibe = emotion === "vibe";

    const eyeRy = isSurprised ? 3.2 : isTired ? 1.8 : 2.8;
    const irisR = isSurprised ? 1.3 : 1.65;
    const lookY = isSurprised ? -0.45 : isTired ? 0.65 : 0.25;

    const leftBrow = isDetermined
        ? { x1: cxLeft - 2.3, y1: cy - 3.9, x2: cxLeft + 2.2, y2: cy - 2.5 }
        : isSurprised
          ? { x1: cxLeft - 2.2, y1: cy - 4.5, x2: cxLeft + 2.2, y2: cy - 4.8 }
          : isTired
            ? { x1: cxLeft - 2.2, y1: cy - 2.6, x2: cxLeft + 2.2, y2: cy - 3.6 }
            : { x1: cxLeft - 2.2, y1: cy - 3.5, x2: cxLeft + 2.2, y2: cy - 3.5 };

    const rightBrow = isDetermined
        ? { x1: cxRight - 2.2, y1: cy - 2.5, x2: cxRight + 2.3, y2: cy - 3.9 }
        : isSurprised
          ? { x1: cxRight - 2.2, y1: cy - 4.8, x2: cxRight + 2.2, y2: cy - 4.5 }
          : isTired
            ? { x1: cxRight - 2.2, y1: cy - 3.6, x2: cxRight + 2.2, y2: cy - 2.6 }
            : { x1: cxRight - 2.2, y1: cy - 3.5, x2: cxRight + 2.2, y2: cy - 3.5 };

    return (
        <g>
            {/* М'який рум'янець у стилі референсу */}
            <ellipse
                cx={cxLeft - 1.5}
                cy={cy + 2.1}
                rx="1.7"
                ry="0.95"
                fill="#FF8FAB"
                opacity={isJoy || isVibe ? 0.85 : 0.55}
            />
            <ellipse
                cx={cxRight + 1.5}
                cy={cy + 2.1}
                rx="1.7"
                ry="0.95"
                fill="#FF8FAB"
                opacity={isJoy || isVibe ? 0.85 : 0.55}
            />

            {/* Очі з відблисками */}
            {isVibe ? (
                <>
                    <path
                        d={`M${cxLeft - 2.2} ${cy + 0.3} Q${cxLeft} ${cy - 2.5} ${cxLeft + 2.2} ${cy + 0.3}`}
                        stroke="#1E1B4B"
                        strokeWidth="1.45"
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path
                        d={`M${cxRight - 2.2} ${cy + 0.3} Q${cxRight} ${cy - 2.5} ${cxRight + 2.2} ${cy + 0.3}`}
                        stroke="#1E1B4B"
                        strokeWidth="1.45"
                        fill="none"
                        strokeLinecap="round"
                    />
                </>
            ) : (
                <>
                    <ellipse cx={cxLeft} cy={cy} rx="2.3" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={
                            REDUCED
                                ? {}
                                : {
                                      y: [0, lookY, 0],
                                      scaleY: [1, 1, 0.08, 1, 1],
                                  }
                        }
                        transition={{
                            duration: 3.4,
                            repeat: Infinity,
                            times: [0, 0.44, 0.48, 0.52, 1],
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: `${cxLeft}px ${cy}px` }}
                    >
                        <circle cx={cxLeft} cy={cy + 0.2} r={irisR} fill={`url(#${irisGradId})`} />
                        <circle cx={cxLeft} cy={cy + 0.35} r={irisR * 0.45} fill="#0F172A" />
                        <circle cx={cxLeft - 0.65} cy={cy - 0.65} r="0.72" fill="#FFFFFF" />
                        <circle cx={cxLeft + 0.55} cy={cy + 0.7} r="0.35" fill="#E0F2FE" />
                    </motion.g>

                    <ellipse cx={cxRight} cy={cy} rx="2.3" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={
                            REDUCED
                                ? {}
                                : {
                                      y: [0, lookY, 0],
                                      scaleY: [1, 1, 0.08, 1, 1],
                                  }
                        }
                        transition={{
                            duration: 3.4,
                            repeat: Infinity,
                            times: [0, 0.44, 0.48, 0.52, 1],
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: `${cxRight}px ${cy}px` }}
                    >
                        <circle cx={cxRight} cy={cy + 0.2} r={irisR} fill={`url(#${irisGradId})`} />
                        <circle cx={cxRight} cy={cy + 0.35} r={irisR * 0.45} fill="#0F172A" />
                        <circle cx={cxRight - 0.65} cy={cy - 0.65} r="0.72" fill="#FFFFFF" />
                        <circle cx={cxRight + 0.55} cy={cy + 0.7} r="0.35" fill="#E0F2FE" />
                    </motion.g>

                    {/* Вії */}
                    <path
                        d={`M${cxLeft - 2.3} ${cy - 0.5} Q${cxLeft} ${cy - eyeRy - 0.8} ${cxLeft + 2.3} ${cy - 0.4}`}
                        stroke="#1E293B"
                        strokeWidth="1.05"
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path
                        d={`M${cxRight - 2.3} ${cy - 0.4} Q${cxRight} ${cy - eyeRy - 0.8} ${cxRight + 2.3} ${cy - 0.5}`}
                        stroke="#1E293B"
                        strokeWidth="1.05"
                        fill="none"
                        strokeLinecap="round"
                    />
                </>
            )}

            {/* Брови */}
            <line {...leftBrow} stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />
            <line {...rightBrow} stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />

            {/* Рот */}
            {isJoy || isVibe ? (
                <path
                    d={`M22.8 ${mouthY - 0.3} Q25 ${mouthY + 2.6} 27.2 ${mouthY - 0.3} Z`}
                    fill="#FF758F"
                    stroke="#9A5B3C"
                    strokeWidth="0.9"
                />
            ) : isSurprised ? (
                <motion.ellipse
                    cx="25"
                    cy={mouthY + 0.5}
                    rx="1.45"
                    ry="1.85"
                    fill="#FF758F"
                    stroke="#9A5B3C"
                    strokeWidth="0.9"
                    animate={REDUCED ? {} : { scale: [0.9, 1.18, 0.9] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    style={{ transformOrigin: `25px ${mouthY + 0.5}px` }}
                />
            ) : isTired ? (
                <path
                    d={`M23.1 ${mouthY + 0.6} Q24.1 ${mouthY - 0.3} 25 ${mouthY + 0.6} Q25.9 ${mouthY + 1.4} 26.9 ${mouthY + 0.5}`}
                    stroke="#8C5230"
                    strokeWidth="1"
                    fill="none"
                    strokeLinecap="round"
                />
            ) : isDetermined ? (
                <path
                    d={`M23.1 ${mouthY + 0.4} Q25 ${mouthY - 0.4} 26.9 ${mouthY + 0.4}`}
                    stroke="#8C5230"
                    strokeWidth="1.05"
                    fill="none"
                    strokeLinecap="round"
                />
            ) : (
                <path
                    d={`M23.3 ${mouthY} Q25 ${mouthY + 1.2} 26.7 ${mouthY}`}
                    stroke="#9A5B3C"
                    strokeWidth="0.95"
                    fill="none"
                    strokeLinecap="round"
                />
            )}
        </g>
    );
}

function FullBodyLegs({ walking, shoeColor = "#1E293B", pantsColor = "#334155" }) {
    return (
        <g>
            {/* Ліва нога */}
            <motion.g
                animate={REDUCED ? {} : walking ? { rotate: [26, -26, 26] } : { rotate: 4 }}
                transition={{ duration: walking ? 0.55 : 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "23px 37px" }}
            >
                <rect x="21.2" y="37" width="3.8" height="12.5" rx="1.9" fill={pantsColor} />
                <rect x="20.6" y="47.5" width="5.2" height="3.2" rx="1.5" fill={shoeColor} />
            </motion.g>
            {/* Права нога */}
            <motion.g
                animate={REDUCED ? {} : walking ? { rotate: [-26, 26, -26] } : { rotate: -4 }}
                transition={{ duration: walking ? 0.55 : 1.5, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "27px 37px" }}
            >
                <rect x="25.2" y="37" width="3.8" height="12.5" rx="1.9" fill={pantsColor} />
                <rect x="24.8" y="47.5" width="5.2" height="3.2" rx="1.5" fill={shoeColor} />
            </motion.g>
        </g>
    );
}

function Sparkles({ color = "#FDE047" }) {
    return (
        <g>
            <motion.path
                d="M9 8 L9.8 10.2 L12 11 L9.8 11.8 L9 14 L8.2 11.8 L6 11 L8.2 10.2 Z"
                fill={color}
                animate={REDUCED ? { opacity: 0.9 } : { scale: [0.6, 1.25, 0.6], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                style={{ transformOrigin: "9px 11px" }}
            />
            <motion.circle
                cx="42"
                cy="9"
                r="1.4"
                fill="#FFFFFF"
                animate={REDUCED ? { opacity: 0.9 } : { y: [-2, 3, -2], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.9, repeat: Infinity }}
            />
        </g>
    );
}

function BlogFullGirl({ suit, action, emotion, walking }) {
    const flipping = action === "flip";
    const writing = action === "write";

    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#4C1D95" shoeColor="#7C3AED" />
            {/* Косички + бантик як на референсі */}
            <motion.path
                d="M18.5 12 Q12.5 18 14.5 29"
                stroke="#5C3A21"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: walking ? [-8, 8, -8] : [-3, 3, -3] }}
                transition={{ duration: walking ? 0.55 : 2, repeat: Infinity }}
                style={{ transformOrigin: "18.5px 12px" }}
            />
            <motion.path
                d="M31.5 12 Q37.5 18 35.5 29"
                stroke="#5C3A21"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: walking ? [8, -8, 8] : [3, -3, 3] }}
                transition={{ duration: walking ? 0.55 : 2, repeat: Infinity }}
                style={{ transformOrigin: "31.5px 12px" }}
            />
            {/* Бантик у волоссі */}
            <path d="M17.5 7 L14 5.2 L14.6 8.8 Z" fill="#60A5FA" />
            <path d="M17.5 7 L14.2 10.2 L16.2 11.2 Z" fill="#93C5FD" />
            <circle cx="17.8" cy="7.3" r="1.3" fill="#2563EB" />

            {/* Сукня / тулуб у повний зріст */}
            <path d="M19 22 L31 22 L33.5 38.5 L16.5 38.5 Z" fill={suit} />

            {/* Голова */}
            <circle cx="25" cy="13.5" r="7.8" fill="#FDE2C8" />
            <AnimeFace emotion={emotion} irisGradId="irisViolet" />
            <path
                d="M17.2 12.6 Q20.5 5.2 25 5.2 Q29.5 5.2 32.8 12.6 Q29.8 9.4 27.2 12.8 Q25 9 22.8 12.8 Q20.2 9.4 17.2 12.6 Z"
                fill="#5C3A21"
            />

            {/* Книга та блокнот у руках */}
            <motion.g
                animate={REDUCED ? {} : flipping ? { rotateY: [0, 25, 0], scaleX: [1, 0.85, 1] } : {}}
                transition={{ duration: 1.1, repeat: Infinity }}
                style={{ transformOrigin: "21px 31px" }}
            >
                <path d="M13 28 L21 26.8 L21 35.5 L13 36.7 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="0.9" />
                <path d="M21 26.8 L29 28 L29 36.7 L21 35.5 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="0.9" />
            </motion.g>
            <rect x="29.5" y="25" width="9.5" height="11" rx="1.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1" />
            <motion.line
                x1="31"
                y1="27.5"
                x2="37.5"
                y2="27.5"
                stroke="#EC4899"
                strokeWidth="1.5"
                strokeLinecap="round"
                animate={REDUCED ? {} : writing ? { y: [0, 2.5, 5, 0] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
            />
            <Sparkles color="#93C5FD" />
        </g>
    );
}

function AiFullGuy({ suit, action, emotion, walking }) {
    const activeLaptop = action === "type" || action === "generate";

    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#1E293B" shoeColor="#0F172A" />
            <path d="M17.5 12 Q17 5 25 4.5 Q33 5 32.5 12 Z" fill="#1E293B" />
            <rect x="18" y="22" width="14" height="16" rx="4.5" fill={suit} />

            <circle cx="25" cy="13.5" r="7.6" fill="#F8DEC4" />
            <AnimeFace emotion={emotion} irisGradId="irisBlue" />
            <path d="M17.8 11.8 Q21.5 6.8 25.5 10.8 Q28.8 7 32.2 11.8 Q28.5 9.8 25 12.2 Q21.5 9.8 17.8 11.8 Z" fill="#1E293B" />

            {/* Окуляри */}
            <rect x="19.3" y="11.2" width="5" height="4" rx="1.2" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="1" />
            <rect x="25.7" y="11.2" width="5" height="4" rx="1.2" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="1" />
            <line x1="24.3" y1="13.2" x2="25.7" y2="13.2" stroke="#0F172A" strokeWidth="1" />

            {/* Ноутбук + рух рук при наборі коду */}
            <path d="M16.5 34.5 L33.5 34.5 L35.5 38.2 L14.5 38.2 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="0.9" />
            <rect x="18.8" y="27.8" width="12.4" height="6.7" rx="1.1" fill="#0F172A" />
            <motion.circle
                cx="20.2"
                cy="32.5"
                r="1.9"
                fill="#F8DEC4"
                animate={REDUCED ? {} : activeLaptop ? { y: [0, -2, 0] } : {}}
                transition={{ duration: 0.35, repeat: Infinity }}
            />
            <motion.circle
                cx="29.8"
                cy="32.5"
                r="1.9"
                fill="#F8DEC4"
                animate={REDUCED ? {} : activeLaptop ? { y: [-2, 0, -2] } : {}}
                transition={{ duration: 0.35, repeat: Infinity }}
            />

            {/* Бульбашки коду та зірочки */}
            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [2, -7.5], opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            >
                <rect x="10.5" y="4.5" width="12" height="6.4" rx="2.6" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="0.85" />
                <text x="16.5" y="9.1" textAnchor="middle" fontSize="4.2" fill="#1D4ED8">{"</>"}</text>
            </motion.g>
            <Sparkles color="#FACC15" />
        </g>
    );
}

function MediaFullGirl({ suit, action, emotion, walking }) {
    const dancing = action === "groove" || action === "drop" || walking;

    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#831843" shoeColor="#DB2777" />
            <path d="M17.5 12 Q16 24 17.5 35 L32.5 35 Q34 24 32.5 12 Z" fill="#701A75" />
            <rect x="18" y="22.5" width="14" height="15" rx="5" fill={suit} />

            <motion.g
                animate={REDUCED ? {} : dancing ? { rotate: [-7, 7, -7], y: [0, -1.4, 0] } : { rotate: [-3, 3, -3] }}
                transition={{ duration: dancing ? 0.75 : 1.3, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "25px 13.5px" }}
            >
                <circle cx="25" cy="13.5" r="7.6" fill="#FDE2C8" />
                <AnimeFace emotion={emotion} irisGradId="irisPink" />
                <path d="M17.8 12 Q21.5 7.2 25.5 11.2 Q28.8 7.5 32.2 12 Q28.5 9.8 25 12.2 Q21.5 9.8 17.8 12 Z" fill="#701A75" />
                {/* Великі навушники */}
                <path d="M16.8 13.5 Q16.8 4 25 4 Q33.2 4 33.2 13.5" stroke="#F472B6" strokeWidth="2.6" fill="none" />
                <rect x="14.5" y="10.5" width="4" height="7.2" rx="2" fill="#EC4899" />
                <rect x="31.5" y="10.5" width="4" height="7.2" rx="2" fill="#EC4899" />
            </motion.g>

            {/* Нотки та іконка відтворення */}
            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [2, -7], opacity: [0, 1, 0] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: "easeOut" }}
            >
                <circle cx="12" cy="22" r="1.9" fill="#FDE047" />
                <path d="M13.9 22 V16 L16.8 17" stroke="#FDE047" strokeWidth="1.3" fill="none" />
            </motion.g>
            <motion.polygon
                points="36,16.5 40.8,19.3 36,22.1"
                fill="#38BDF8"
                animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85] }}
                transition={{ duration: 1.1, repeat: Infinity }}
                style={{ transformOrigin: "38px 19.3px" }}
            />
            <Sparkles color="#F9A8D4" />
        </g>
    );
}

function RequestsFullGuy({ suit, action, emotion, walking }) {
    const wiping = action === "wipe";

    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#1E3A8A" shoeColor="#1E293B" />
            <rect x="18" y="22" width="14" height="16" rx="4.5" fill={suit} />
            <circle cx="25" cy="13.5" r="7.5" fill="#F7DBC0" />
            <AnimeFace emotion={emotion} irisGradId="irisBlue" />
            <path d="M17.8 11.8 Q25 5.5 32.2 11.8 Z" fill="#334155" />

            {/* Викрутка / ключ */}
            <line x1="32" y1="27" x2="39.5" y2="20" stroke="#E2E8F0" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="40" cy="19.5" r="2.2" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />

            {/* Рука витирає піт + крапля */}
            <motion.circle
                cx="19.5"
                cy="12.5"
                r="2.2"
                fill="#F7DBC0"
                animate={REDUCED ? {} : wiping ? { x: [0, 3.8, 0], y: [0, -1, 0] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
            />
            <motion.path
                d="M17.2 9.5 Q18.8 12 17.2 13.8 Q15.6 12 17.2 9.5 Z"
                fill="#7DD3FC"
                animate={REDUCED ? { opacity: 1 } : { y: [0, 6.5], opacity: [1, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeIn" }}
            />

            {/* Годинник */}
            <motion.g
                animate={REDUCED ? {} : { y: [-2, 3, -2], rotate: [-6, 6, -6] }}
                transition={{ duration: 2.1, repeat: Infinity }}
                style={{ transformOrigin: "12.5px 30px" }}
            >
                <circle cx="12.5" cy="30" r="4.6" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                <line x1="12.5" y1="30" x2="12.5" y2="27.5" stroke="#B45309" strokeWidth="1.15" strokeLinecap="round" />
                <motion.line
                    x1="12.5"
                    y1="30"
                    x2="14.7"
                    y2="30"
                    stroke="#B45309"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    animate={REDUCED ? {} : { rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "12.5px 30px" }}
                />
            </motion.g>
        </g>
    );
}

function ReviewsFullGuy({ suit, emotion, walking }) {
    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#312E81" shoeColor="#1E293B" />
            <rect x="18" y="22" width="14" height="16" rx="5" fill={suit} />
            <circle cx="25" cy="13.5" r="7.5" fill="#F8DEC4" />
            <AnimeFace emotion={emotion} irisGradId="irisRose" />
            <path d="M18 11.8 Q21.5 6.2 25.5 10.8 Q29 6.8 32 11.8 Z" fill="#3B2F2F" />

            {/* Планшет */}
            <rect x="19" y="26.5" width="12" height="14" rx="1.6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1" />
            <motion.rect
                x="20.6"
                y="28.5"
                width="8.8"
                height="2.2"
                rx="1"
                fill="#38BDF8"
                animate={REDUCED ? {} : { y: [0, 3.6, 7.2, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Сердечки та зірочки */}
            <motion.path
                d="M13.5 12.5 C13.5 10.6 16.1 10.6 16.1 12.5 C16.1 14.3 13.5 15.7 13.5 15.7 C13.5 15.7 10.9 14.3 10.9 12.5 C10.9 10.6 13.5 10.6 13.5 12.5 Z"
                fill="#FB7185"
                animate={REDUCED ? { opacity: 1 } : { y: [2.5, -5.5], opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
            />
            <motion.path
                d="M36.5 8 L37.4 10 L39.5 10.3 L38 11.8 L38.4 13.9 L36.5 12.9 L34.6 13.9 L35 11.8 L33.5 10.3 L35.6 10 Z"
                fill="#FBBF24"
                animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85] }}
                transition={{ duration: 1.3, repeat: Infinity }}
                style={{ transformOrigin: "36.5px 11px" }}
            />
        </g>
    );
}

function SecurityFullGirl({ suit, emotion, walking }) {
    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#1E1B4B" shoeColor="#4338CA" />
            <path d="M17.5 12 Q16.5 23.5 17.5 34.5 L32.5 34.5 Q33.5 23.5 32.5 12 Z" fill="#312E81" />
            <rect x="18" y="22" width="14" height="16" rx="5" fill={suit} />
            <circle cx="25" cy="13.5" r="7.5" fill="#FDE2C8" />
            <AnimeFace emotion={emotion} irisGradId="irisViolet" />
            <path d="M17.8 11.8 Q21.5 6.2 25.5 10.8 Q29 6.8 32.2 11.8 Z" fill="#312E81" />

            {/* Щит */}
            <motion.path
                d="M20 27 L30 27 L30 33.5 Q30 38.5 25 41 Q20 38.5 20 33.5 Z"
                fill="#E0E7FF"
                stroke="#4338CA"
                strokeWidth="1.4"
                animate={REDUCED ? {} : { scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ transformOrigin: "25px 34px" }}
            />
            <path d="M23 33 L24.6 34.6 L27.5 31.4" stroke="#16A34A" strokeWidth="1.5" fill="none" strokeLinecap="round" />

            {/* Замки, що крутяться */}
            <motion.g
                animate={REDUCED ? {} : { rotate: 360 }}
                transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "25px 26px" }}
            >
                <g transform="translate(11, 14)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <path d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1" stroke="#92400E" strokeWidth="0.85" fill="none" />
                </g>
                <g transform="translate(39, 27)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <path d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1" stroke="#92400E" strokeWidth="0.85" fill="none" />
                </g>
            </motion.g>
        </g>
    );
}

function SettingsFullGuy({ suit, action, emotion, walking }) {
    const levering = action === "lever";

    return (
        <g>
            <FullBodyLegs walking={walking} pantsColor="#0F172A" shoeColor="#334155" />
            <rect x="18" y="22" width="14" height="16" rx="4.5" fill={suit} />
            <circle cx="25" cy="13.5" r="7.5" fill="#F7DBC0" />
            <AnimeFace emotion={emotion} irisGradId="irisBlue" />
            <path d="M17.8 11.8 Q21.5 6.2 25.5 10.8 Q29 6.8 32.2 11.8 Z" fill="#1E293B" />

            {/* Гайковий ключ */}
            <motion.g
                animate={REDUCED ? {} : { rotate: levering ? [-12, 12, -12] : [-28, 28, -28] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "14.5px 29px" }}
            >
                <line x1="11.5" y1="32" x2="17.5" y2="26" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="18" cy="25.5" r="2.3" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />
            </motion.g>

            {/* Важіль */}
            <rect x="31" y="32" width="9" height="6" rx="1.5" fill="#475569" />
            <motion.g
                animate={REDUCED ? {} : { rotate: levering ? [-34, 34, -34] : [-22, 22, -22] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "35.5px 32px" }}
            >
                <line x1="35.5" y1="32" x2="35.5" y2="22" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="35.5" cy="22" r="2.6" fill="#FCA5A5" />
            </motion.g>
        </g>
    );
}

export default function TileCharacter({ ckey, seed = 0, suit = "#0078D7" }) {
    const role = useMemo(() => resolveRole(ckey), [ckey]);
    const actions = useMemo(() => ROLE_ACTIONS[role] || ROLE_ACTIONS.ai, [role]);
    const [actionIdx, setActionIdx] = useState(seed % actions.length);

    useEffect(() => {
        setActionIdx(seed % actions.length);
        if (REDUCED) return undefined;

        let timer;
        const step = () => {
            setActionIdx((prev) => (prev + 1) % actions.length);
            timer = setTimeout(step, 2500 + ((seed * 370) % 1400));
        };
        timer = setTimeout(step, 1500 + ((seed * 530) % 1200));
        return () => clearTimeout(timer);
    }, [actions, seed]);

    const current = actions[actionIdx] || actions[0];
    const walking = current.id === "walk";

    return (
        <motion.div
            className="pointer-events-none absolute bottom-0 right-1 h-14 w-12"
            initial={false}
            animate={
                REDUCED
                    ? {}
                    : walking
                      ? { x: [0, -26, 0], y: [0, -1.8, 0] }
                      : { x: 0, y: [0, -1, 0] }
            }
            transition={
                walking
                    ? {
                          x: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                          y: { duration: 0.55, repeat: Infinity, ease: "easeInOut" },
                      }
                    : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
            }
            data-testid={`tile-character-${ckey}`}
            data-role={role}
            data-action={current.id}
            data-emotion={current.emotion}
            aria-hidden="true"
        >
            <svg viewBox="0 0 50 54" className="h-full w-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
                <defs>
                    <linearGradient id="irisBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60A5FA" />
                        <stop offset="100%" stopColor="#1D4ED8" />
                    </linearGradient>
                    <linearGradient id="irisViolet" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C084FC" />
                        <stop offset="100%" stopColor="#6D28D9" />
                    </linearGradient>
                    <linearGradient id="irisPink" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F472B6" />
                        <stop offset="100%" stopColor="#BE185D" />
                    </linearGradient>
                    <linearGradient id="irisRose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FB7185" />
                        <stop offset="100%" stopColor="#BE123C" />
                    </linearGradient>
                </defs>

                {role === "blog" && <BlogFullGirl suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "ai" && <AiFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "media" && <MediaFullGirl suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "requests" && <RequestsFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "reviews" && <ReviewsFullGuy suit={suit} emotion={current.emotion} walking={walking} />}
                {role === "security" && <SecurityFullGirl suit={suit} emotion={current.emotion} walking={walking} />}
                {role === "settings" && <SettingsFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
            </svg>
        </motion.div>
    );
}
