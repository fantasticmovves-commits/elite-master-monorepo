import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const REDUCED =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const ROLE_ACTIONS = {
    blog: [
        { id: "read", emotion: "focus" },
        { id: "write", emotion: "joy" },
        { id: "think", emotion: "surprised" },
    ],
    ai: [
        { id: "type", emotion: "focus" },
        { id: "generate", emotion: "surprised" },
        { id: "spark", emotion: "joy" },
    ],
    media: [
        { id: "groove", emotion: "vibe" },
        { id: "vibe", emotion: "joy" },
        { id: "drop", emotion: "surprised" },
    ],
    requests: [
        { id: "wipe", emotion: "tired" },
        { id: "wait", emotion: "focus" },
        { id: "check", emotion: "surprised" },
    ],
    reviews: [
        { id: "swipe", emotion: "focus" },
        { id: "cheer", emotion: "joy" },
        { id: "rate", emotion: "surprised" },
    ],
    security: [
        { id: "guard", emotion: "determined" },
        { id: "lock", emotion: "focus" },
        { id: "scan", emotion: "joy" },
    ],
    settings: [
        { id: "wrench", emotion: "determined" },
        { id: "lever", emotion: "surprised" },
        { id: "tweak", emotion: "joy" },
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

function AnimeExpression({
    emotion = "focus",
    irisColor = "#3B82F6",
    cxLeft = 17.2,
    cxRight = 22.8,
    cy = 12,
    mouthY = 15.3,
}) {
    const isJoy = emotion === "joy";
    const isSurprised = emotion === "surprised";
    const isTired = emotion === "tired";
    const isDetermined = emotion === "determined";
    const isVibe = emotion === "vibe";

    const eyeRy = isSurprised ? 3.1 : isTired ? 1.7 : 2.6;
    const irisR = isSurprised ? 1.15 : 1.45;
    const lookY = isSurprised ? -0.4 : isTired ? 0.6 : 0.3;

    const leftBrow = isDetermined
        ? { x1: cxLeft - 2.2, y1: cy - 3.6, x2: cxLeft + 2.1, y2: cy - 2.3 }
        : isSurprised
          ? { x1: cxLeft - 2.1, y1: cy - 4.2, x2: cxLeft + 2.1, y2: cy - 4.5 }
          : isTired
            ? { x1: cxLeft - 2.1, y1: cy - 2.4, x2: cxLeft + 2.1, y2: cy - 3.4 }
            : { x1: cxLeft - 2.1, y1: cy - 3.2, x2: cxLeft + 2.1, y2: cy - 3.2 };

    const rightBrow = isDetermined
        ? { x1: cxRight - 2.1, y1: cy - 2.3, x2: cxRight + 2.2, y2: cy - 3.6 }
        : isSurprised
          ? { x1: cxRight - 2.1, y1: cy - 4.5, x2: cxRight + 2.1, y2: cy - 4.2 }
          : isTired
            ? { x1: cxRight - 2.1, y1: cy - 3.4, x2: cxRight + 2.1, y2: cy - 2.4 }
            : { x1: cxRight - 2.1, y1: cy - 3.2, x2: cxRight + 2.1, y2: cy - 3.2 };

    return (
        <g>
            {/* Рум'янець */}
            <ellipse
                cx={cxLeft - 1.4}
                cy={cy + 2}
                rx="1.4"
                ry="0.8"
                fill="#FDA4AF"
                opacity={isJoy || isVibe ? 0.85 : 0.45}
            />
            <ellipse
                cx={cxRight + 1.4}
                cy={cy + 2}
                rx="1.4"
                ry="0.8"
                fill="#FDA4AF"
                opacity={isJoy || isVibe ? 0.85 : 0.45}
            />

            {/* Очі */}
            {isVibe ? (
                <>
                    <path
                        d={`M${cxLeft - 2} ${cy + 0.3} Q${cxLeft} ${cy - 2.2} ${cxLeft + 2} ${cy + 0.3}`}
                        stroke="#1E293B"
                        strokeWidth="1.35"
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path
                        d={`M${cxRight - 2} ${cy + 0.3} Q${cxRight} ${cy - 2.2} ${cxRight + 2} ${cy + 0.3}`}
                        stroke="#1E293B"
                        strokeWidth="1.35"
                        fill="none"
                        strokeLinecap="round"
                    />
                </>
            ) : (
                <>
                    <ellipse cx={cxLeft} cy={cy} rx="2.1" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={
                            REDUCED
                                ? {}
                                : {
                                      y: [0, lookY, 0],
                                      scaleY: [1, 1, 0.1, 1, 1],
                                  }
                        }
                        transition={{
                            duration: 3.6,
                            repeat: Infinity,
                            times: [0, 0.45, 0.48, 0.52, 1],
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: `${cxLeft}px ${cy}px` }}
                    >
                        <circle cx={cxLeft} cy={cy + 0.2} r={irisR} fill={irisColor} />
                        <circle cx={cxLeft} cy={cy + 0.35} r={irisR * 0.48} fill="#0F172A" />
                        <circle cx={cxLeft - 0.55} cy={cy - 0.55} r="0.62" fill="#FFFFFF" />
                    </motion.g>

                    <ellipse cx={cxRight} cy={cy} rx="2.1" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={
                            REDUCED
                                ? {}
                                : {
                                      y: [0, lookY, 0],
                                      scaleY: [1, 1, 0.1, 1, 1],
                                  }
                        }
                        transition={{
                            duration: 3.6,
                            repeat: Infinity,
                            times: [0, 0.45, 0.48, 0.52, 1],
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: `${cxRight}px ${cy}px` }}
                    >
                        <circle cx={cxRight} cy={cy + 0.2} r={irisR} fill={irisColor} />
                        <circle cx={cxRight} cy={cy + 0.35} r={irisR * 0.48} fill="#0F172A" />
                        <circle cx={cxRight - 0.55} cy={cy - 0.55} r="0.62" fill="#FFFFFF" />
                    </motion.g>
                </>
            )}

            {/* Брови */}
            <motion.line
                {...leftBrow}
                stroke="#334155"
                strokeWidth="1.05"
                strokeLinecap="round"
                animate={REDUCED ? {} : isSurprised ? { y: [0, -0.8, 0] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
            />
            <motion.line
                {...rightBrow}
                stroke="#334155"
                strokeWidth="1.05"
                strokeLinecap="round"
                animate={REDUCED ? {} : isSurprised ? { y: [0, -0.8, 0] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
            />

            {/* Рот під емоцію */}
            {isJoy || isVibe ? (
                <path
                    d={`M17.8 ${mouthY - 0.3} Q20 ${mouthY + 2.4} 22.2 ${mouthY - 0.3} Z`}
                    fill="#FB7185"
                    stroke="#9A5B3C"
                    strokeWidth="0.85"
                />
            ) : isSurprised ? (
                <motion.ellipse
                    cx="20"
                    cy={mouthY + 0.4}
                    rx="1.35"
                    ry="1.75"
                    fill="#FB7185"
                    stroke="#9A5B3C"
                    strokeWidth="0.85"
                    animate={REDUCED ? {} : { scale: [0.9, 1.15, 0.9] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    style={{ transformOrigin: `20px ${mouthY + 0.4}px` }}
                />
            ) : isTired ? (
                <path
                    d={`M18.2 ${mouthY + 0.6} Q19.1 ${mouthY - 0.3} 20 ${mouthY + 0.6} Q20.9 ${mouthY + 1.4} 21.8 ${mouthY + 0.5}`}
                    stroke="#8C5230"
                    strokeWidth="0.95"
                    fill="none"
                    strokeLinecap="round"
                />
            ) : isDetermined ? (
                <path
                    d={`M18.2 ${mouthY + 0.4} Q20 ${mouthY - 0.4} 21.8 ${mouthY + 0.4}`}
                    stroke="#8C5230"
                    strokeWidth="1"
                    fill="none"
                    strokeLinecap="round"
                />
            ) : (
                <path
                    d={`M18.4 ${mouthY} Q20 ${mouthY + 1.1} 21.6 ${mouthY}`}
                    stroke="#9A5B3C"
                    strokeWidth="0.9"
                    fill="none"
                    strokeLinecap="round"
                />
            )}
        </g>
    );
}

function BlogAnimeGirl({ suit, action, emotion }) {
    const writing = action === "write";
    const thinking = action === "think";

    return (
        <g>
            <motion.path
                d="M12.5 10.5 Q6.5 15 8.5 24.5"
                stroke="#5C3A21"
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: writing ? [-5, 4, -5] : [-2, 3, -2] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "12.5px 10.5px" }}
            />
            <motion.path
                d="M27.5 10.5 Q33.5 15 31.5 24.5"
                stroke="#5C3A21"
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: writing ? [5, -4, 5] : [2, -3, 2] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "27.5px 10.5px" }}
            />
            <circle cx="8.5" cy="14" r="1.5" fill="#F472B6" />
            <circle cx="31.5" cy="14" r="1.5" fill="#F472B6" />

            <rect x="13" y="19" width="14" height="14" rx="5.5" fill={suit} />

            <motion.g
                animate={
                    REDUCED
                        ? {}
                        : writing
                          ? { rotate: [2, 6, 2] }
                          : thinking
                            ? { rotate: [-4, 2, -4], y: [0, -1.2, 0] }
                            : { rotate: [0, 3, 0] }
                }
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "20px 12px" }}
            >
                <circle cx="20" cy="12" r="7.6" fill="#FDE2C8" />
                <AnimeExpression emotion={emotion} irisColor="#7C3AED" />
                <path
                    d="M12.4 11.2 Q15 4.2 20 4.2 Q25 4.2 27.6 11.2 Q25.2 8.2 22.8 11.4 Q20 7.8 17.2 11.4 Q14.8 8.2 12.4 11.2 Z"
                    fill="#5C3A21"
                />
            </motion.g>

            <path d="M8.5 29 L17.8 27.5 L17.8 36.5 L8.5 38 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="0.9" />
            <path d="M17.8 27.5 L27.1 29 L27.1 38 L17.8 36.5 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="0.9" />

            <rect x="24" y="23.5" width="9.5" height="11.5" rx="1.6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1" />
            <motion.g
                animate={
                    REDUCED
                        ? {}
                        : writing
                          ? { x: [-1.5, 2, -1.5], y: [0, 2.2, 4.2, 0] }
                          : { y: [0, -1.5, 0] }
                }
                transition={{ duration: writing ? 1.2 : 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
                <line x1="25.5" y1="26" x2="31.5" y2="26" stroke="#2563EB" strokeWidth="1.3" strokeLinecap="round" />
                <line x1="29.5" y1="23" x2="27.2" y2="27.5" stroke="#EC4899" strokeWidth="1.6" strokeLinecap="round" />
            </motion.g>
        </g>
    );
}

function AiAnimeGuy({ suit, action, emotion }) {
    const generating = action === "generate" || action === "spark";

    return (
        <g>
            <path d="M12.5 11 Q11.5 4 20 3.5 Q28.5 4 27.5 11 Z" fill="#1E293B" />
            <rect x="12.5" y="19" width="15" height="13.5" rx="5" fill={suit} />

            <motion.g
                animate={REDUCED ? {} : { y: generating ? [0, -1.4, 0] : [0, -0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="20" cy="12" r="7.4" fill="#F8DEC4" />
                <AnimeExpression emotion={emotion} irisColor="#0284C7" />
                <path d="M13 10.5 Q16.5 5.5 20.5 9.5 Q23.5 6 27 10.5 Q23.5 8.5 20 11 Q16.5 8.5 13 10.5 Z" fill="#1E293B" />
                <rect x="14.2" y="9.8" width="4.8" height="3.8" rx="1.2" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="0.95" />
                <rect x="21" y="9.8" width="4.8" height="3.8" rx="1.2" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="0.95" />
                <line x1="19" y1="11.7" x2="21" y2="11.7" stroke="#0F172A" strokeWidth="0.95" />
            </motion.g>

            <path d="M11 31.5 L29 31.5 L31 35.5 L9 35.5 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="0.9" />
            <rect x="13.5" y="24.5" width="13" height="7" rx="1.2" fill="#0F172A" />
            <motion.circle
                cx="14.5"
                cy="29.5"
                r="1.9"
                fill="#F8DEC4"
                animate={REDUCED ? {} : { y: [0, -1.8, 0] }}
                transition={{ duration: 0.35, repeat: Infinity }}
            />
            <motion.circle
                cx="25.5"
                cy="29.5"
                r="1.9"
                fill="#F8DEC4"
                animate={REDUCED ? {} : { y: [-1.8, 0, -1.8] }}
                transition={{ duration: 0.35, repeat: Infinity }}
            />

            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [2.5, -7.5], opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            >
                <rect x="5.5" y="3.5" width="11.5" height="6.2" rx="2.6" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="0.85" />
                <text x="11.2" y="8" textAnchor="middle" fontSize="4.2" fill="#1D4ED8">{"</>"}</text>
            </motion.g>
            <motion.path
                d="M30.5 4.5 L31.5 7 L34 8 L31.5 9 L30.5 11.5 L29.5 9 L27 8 L29.5 7 Z"
                fill="#FACC15"
                animate={REDUCED ? {} : { scale: [0.7, 1.25, 0.7], rotate: [0, 20, 0], opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                style={{ transformOrigin: "30.5px 8px" }}
            />
        </g>
    );
}

function MediaAnimeGirl({ suit, action, emotion }) {
    const fast = action === "drop" || action === "vibe";

    return (
        <g>
            <path d="M12.5 11 Q11 22 12.5 31 L27.5 31 Q29 22 27.5 11 Z" fill="#701A75" />
            <rect x="13" y="19.5" width="14" height="13" rx="5" fill={suit} />

            <motion.g
                animate={
                    REDUCED
                        ? {}
                        : {
                              rotate: fast ? [-8, 8, -8] : [-5, 5, -5],
                              y: fast ? [0, 1.6, 0] : [0, 0.9, 0],
                          }
                }
                transition={{ duration: fast ? 0.75 : 1.15, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "20px 12px" }}
            >
                <circle cx="20" cy="12" r="7.3" fill="#FDE2C8" />
                <AnimeExpression emotion={emotion} irisColor="#DB2777" />
                <path d="M12.8 11 Q16.5 6 20 10 Q23.5 6 27.2 11 Q23.5 8.5 20 11 Q16.5 8.5 12.8 11 Z" fill="#701A75" />
                <path d="M11.8 12 Q11.8 3 20 3 Q28.2 3 28.2 12" stroke="#F472B6" strokeWidth="2.5" fill="none" />
                <rect x="9.6" y="9" width="3.8" height="7" rx="1.9" fill="#EC4899" />
                <rect x="26.6" y="9" width="3.8" height="7" rx="1.9" fill="#EC4899" />
            </motion.g>

            <motion.g
                animate={REDUCED ? { opacity: 1 } : { y: [2, -7], x: [0, -1.5, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: "easeOut" }}
            >
                <circle cx="7" cy="20" r="1.8" fill="#FDE047" />
                <path d="M8.8 20 V14.2 L11.6 15.2" stroke="#FDE047" strokeWidth="1.25" fill="none" />
            </motion.g>
            <motion.polygon
                points="31,15 35.5,17.7 31,20.4"
                fill="#38BDF8"
                animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85], opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 1.1, repeat: Infinity }}
                style={{ transformOrigin: "33px 17.7px" }}
            />
        </g>
    );
}

function RequestsAnimeGuy({ suit, action, emotion }) {
    const wiping = action === "wipe";

    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="4.5" fill={suit} />
            <circle cx="20" cy="12" r="7.3" fill="#F7DBC0" />
            <AnimeExpression emotion={emotion} irisColor="#2563EB" />
            <path d="M12.8 10.5 Q20 4.5 27.2 10.5 Z" fill="#334155" />

            <line x1="27" y1="24" x2="34.5" y2="17.5" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="35" cy="17" r="2.2" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />

            <motion.circle
                cx="14.5"
                cy="11"
                r="2.2"
                fill="#F7DBC0"
                animate={REDUCED ? {} : wiping ? { x: [0, 3.5, 0], y: [0, -1, 0] } : { y: [0, 2, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
            />
            <motion.path
                d="M12.5 8.5 Q14.2 11 12.5 12.8 Q10.8 11 12.5 8.5 Z"
                fill="#7DD3FC"
                animate={REDUCED ? { opacity: 1 } : { y: [0, 6.5], opacity: [1, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeIn" }}
            />

            <motion.g
                animate={REDUCED ? {} : { y: [-2, 3.5, -2], rotate: [-6, 6, -6] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "8px 27px" }}
            >
                <circle cx="8" cy="27" r="4.6" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                <line x1="8" y1="27" x2="8" y2="24.5" stroke="#B45309" strokeWidth="1.15" strokeLinecap="round" />
                <motion.line
                    x1="8"
                    y1="27"
                    x2="10.2"
                    y2="27"
                    stroke="#B45309"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                    animate={REDUCED ? {} : { rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "8px 27px" }}
                />
            </motion.g>
        </g>
    );
}

function ReviewsAnimeGuy({ suit, action, emotion }) {
    const cheering = action === "cheer" || action === "rate";

    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="5" fill={suit} />
            <motion.g
                animate={REDUCED ? {} : cheering ? { y: [0, -1.4, 0] } : { y: [0, -0.5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity }}
            >
                <circle cx="20" cy="12" r="7.3" fill="#F8DEC4" />
                <AnimeExpression emotion={emotion} irisColor="#E11D48" />
                <path d="M13 10.5 Q16.5 5 20.5 9.5 Q24 5.5 27 10.5 Z" fill="#3B2F2F" />
            </motion.g>

            <rect x="14" y="23.5" width="12" height="14.5" rx="1.6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1" />
            <motion.rect
                x="15.6"
                y="25.5"
                width="8.8"
                height="2.2"
                rx="1"
                fill="#38BDF8"
                animate={REDUCED ? {} : { y: [0, 3.8, 7.6, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.path
                d="M8.8 11 C8.8 9.1 11.4 9.1 11.4 11 C11.4 12.8 8.8 14.2 8.8 14.2 C8.8 14.2 6.2 12.8 6.2 11 C6.2 9.1 8.8 9.1 8.8 11 Z"
                fill="#FB7185"
                animate={REDUCED ? { opacity: 1 } : { y: [2.5, -5.5], opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, repeat: Infinity }}
            />
            <motion.path
                d="M31.5 6.5 L32.4 8.5 L34.5 8.8 L33 10.3 L33.4 12.4 L31.5 11.4 L29.6 12.4 L30 10.3 L28.5 8.8 L30.6 8.5 Z"
                fill="#FBBF24"
                animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85] }}
                transition={{ duration: 1.3, repeat: Infinity }}
                style={{ transformOrigin: "31.5px 9.5px" }}
            />
        </g>
    );
}

function SecurityAnimeGirl({ suit, emotion }) {
    return (
        <g>
            <path d="M12.5 11 Q11.5 22 12.5 30.5 L27.5 30.5 Q28.5 22 27.5 11 Z" fill="#312E81" />
            <rect x="13" y="19" width="14" height="14" rx="5" fill={suit} />
            <circle cx="20" cy="11.8" r="7.3" fill="#FDE2C8" />
            <AnimeExpression emotion={emotion} irisColor="#4F46E5" />
            <path d="M12.8 10.5 Q16.5 5 20.5 9.5 Q24 5.5 27.2 10.5 Z" fill="#312E81" />

            <motion.path
                d="M15 24 L25 24 L25 30.5 Q25 35.5 20 38 Q15 35.5 15 30.5 Z"
                fill="#E0E7FF"
                stroke="#4338CA"
                strokeWidth="1.4"
                animate={REDUCED ? {} : { scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ transformOrigin: "20px 31px" }}
            />
            <path d="M18 30 L19.6 31.6 L22.5 28.4" stroke="#16A34A" strokeWidth="1.5" fill="none" strokeLinecap="round" />

            <motion.g
                animate={REDUCED ? {} : { rotate: 360 }}
                transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "20px 23px" }}
            >
                <g transform="translate(6, 12)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <motion.path
                        d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1"
                        stroke="#92400E"
                        strokeWidth="0.85"
                        fill="none"
                        animate={REDUCED ? {} : { y: [0, 0.8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                </g>
                <g transform="translate(34, 24)">
                    <rect x="-2.5" y="-1" width="5" height="4.5" rx="0.9" fill="#FBBF24" stroke="#92400E" strokeWidth="0.7" />
                    <motion.path
                        d="M-1.5 -1 V-2.6 A1.5 1.5 0 0 1 1.5 -2.6 V-1"
                        stroke="#92400E"
                        strokeWidth="0.85"
                        fill="none"
                        animate={REDUCED ? {} : { y: [0, 0.8, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                </g>
            </motion.g>
        </g>
    );
}

function SettingsAnimeGuy({ suit, action, emotion }) {
    const levering = action === "lever";

    return (
        <g>
            <rect x="12.5" y="19" width="15" height="14" rx="4.5" fill={suit} />
            <circle cx="20" cy="12" r="7.3" fill="#F7DBC0" />
            <AnimeExpression emotion={emotion} irisColor="#0D9488" />
            <path d="M12.8 10.5 Q16.5 5 20.5 9.5 Q24 5.5 27.2 10.5 Z" fill="#1E293B" />

            <motion.g
                animate={REDUCED ? {} : { rotate: levering ? [-12, 12, -12] : [-28, 28, -28] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "10px 26px" }}
            >
                <line x1="7" y1="29" x2="13" y2="23" stroke="#E2E8F0" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="13.5" cy="22.5" r="2.3" fill="none" stroke="#F8FAFC" strokeWidth="1.4" />
            </motion.g>

            <rect x="26" y="29" width="9" height="6" rx="1.5" fill="#475569" />
            <motion.g
                animate={REDUCED ? {} : { rotate: levering ? [-34, 34, -34] : [-22, 22, -22] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "30.5px 29px" }}
            >
                <line x1="30.5" y1="29" x2="30.5" y2="19" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="30.5" cy="19" r="2.6" fill="#FCA5A5" />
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
            timer = setTimeout(step, 2400 + ((seed * 370) % 1400));
        };
        timer = setTimeout(step, 1400 + ((seed * 530) % 1200));
        return () => clearTimeout(timer);
    }, [actions, seed]);

    const current = actions[actionIdx] || actions[0];

    return (
        <motion.div
            className="pointer-events-none absolute right-0.5 top-0 h-12 w-11"
            initial={false}
            animate={REDUCED ? {} : { y: [0, -1.2, 0] }}
            transition={{ duration: 2.3 + (seed % 3) * 0.35, repeat: Infinity, ease: "easeInOut" }}
            data-testid={`tile-character-${ckey}`}
            data-role={role}
            data-action={current.id}
            data-emotion={current.emotion}
            aria-hidden="true"
        >
            <svg viewBox="0 0 40 42" className="h-full w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)]">
                {role === "blog" && <BlogAnimeGirl suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "ai" && <AiAnimeGuy suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "media" && <MediaAnimeGirl suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "requests" && <RequestsAnimeGuy suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "reviews" && <ReviewsAnimeGuy suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "security" && <SecurityAnimeGirl suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "settings" && <SettingsAnimeGuy suit={suit} action={current.id} emotion={current.emotion} />}
            </svg>
        </motion.div>
    );
}
