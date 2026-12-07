import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const REDUCED =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

const ROLE_STYLES = {
    blog: {
        mode: "walk-and-write",
        actions: [
            { id: "walk", emotion: "joy" },
            { id: "flip", emotion: "focus" },
            { id: "write", emotion: "surprised" },
        ],
    },
    ai: {
        mode: "sit-and-click",
        actions: [
            { id: "type", emotion: "focus" },
            { id: "click", emotion: "surprised" },
            { id: "generate", emotion: "joy" },
        ],
    },
    media: {
        mode: "groove-walk",
        actions: [
            { id: "walk", emotion: "vibe" },
            { id: "groove", emotion: "joy" },
            { id: "drop", emotion: "surprised" },
        ],
    },
    requests: {
        mode: "pace-and-wipe",
        actions: [
            { id: "walk", emotion: "focus" },
            { id: "wipe", emotion: "tired" },
            { id: "check", emotion: "surprised" },
        ],
    },
    reviews: {
        mode: "scroll-and-cheer",
        actions: [
            { id: "swipe", emotion: "focus" },
            { id: "walk", emotion: "joy" },
            { id: "cheer", emotion: "surprised" },
        ],
    },
    security: {
        mode: "patrol",
        actions: [
            { id: "walk", emotion: "determined" },
            { id: "guard", emotion: "focus" },
            { id: "lock", emotion: "joy" },
        ],
    },
    settings: {
        mode: "tinker",
        actions: [
            { id: "wrench", emotion: "determined" },
            { id: "lever", emotion: "surprised" },
            { id: "walk", emotion: "joy" },
        ],
    },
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
    cxLeft = 28.4,
    cxRight = 35.6,
    cy = 17.5,
    mouthY = 22.4,
}) {
    const isJoy = emotion === "joy";
    const isSurprised = emotion === "surprised";
    const isTired = emotion === "tired";
    const isDetermined = emotion === "determined";
    const isVibe = emotion === "vibe";

    const eyeRy = isSurprised ? 4.1 : isTired ? 2.3 : 3.5;
    const irisR = isSurprised ? 1.65 : 2.1;
    const lookY = isSurprised ? -0.5 : isTired ? 0.7 : 0.3;

    const leftBrow = isDetermined
        ? { x1: cxLeft - 3, y1: cy - 5, x2: cxLeft + 2.8, y2: cy - 3.2 }
        : isSurprised
          ? { x1: cxLeft - 2.9, y1: cy - 5.8, x2: cxLeft + 2.9, y2: cy - 6.2 }
          : isTired
            ? { x1: cxLeft - 2.9, y1: cy - 3.3, x2: cxLeft + 2.9, y2: cy - 4.6 }
            : { x1: cxLeft - 2.9, y1: cy - 4.5, x2: cxLeft + 2.9, y2: cy - 4.5 };

    const rightBrow = isDetermined
        ? { x1: cxRight - 2.8, y1: cy - 3.2, x2: cxRight + 3, y2: cy - 5 }
        : isSurprised
          ? { x1: cxRight - 2.9, y1: cy - 6.2, x2: cxRight + 2.9, y2: cy - 5.8 }
          : isTired
            ? { x1: cxRight - 2.9, y1: cy - 4.6, x2: cxRight + 2.9, y2: cy - 3.3 }
            : { x1: cxRight - 2.9, y1: cy - 4.5, x2: cxRight + 2.9, y2: cy - 4.5 };

    return (
        <g>
            <ellipse cx={cxLeft - 1.9} cy={cy + 2.7} rx="2.2" ry="1.2" fill="#FF758F" opacity={isJoy || isVibe ? 0.85 : 0.55} />
            <ellipse cx={cxRight + 1.9} cy={cy + 2.7} rx="2.2" ry="1.2" fill="#FF758F" opacity={isJoy || isVibe ? 0.85 : 0.55} />
            <path d="M31.6 19.6 L32.2 20.3 L31.5 20.6" stroke="#C68B6B" strokeWidth="0.95" fill="none" strokeLinecap="round" />

            {isVibe ? (
                <>
                    <path d={`M${cxLeft - 2.8} ${cy + 0.4} Q${cxLeft} ${cy - 3.2} ${cxLeft + 2.8} ${cy + 0.4}`} stroke="#1E1B4B" strokeWidth="1.9" fill="none" strokeLinecap="round" />
                    <path d={`M${cxRight - 2.8} ${cy + 0.4} Q${cxRight} ${cy - 3.2} ${cxRight + 2.8} ${cy + 0.4}`} stroke="#1E1B4B" strokeWidth="1.9" fill="none" strokeLinecap="round" />
                </>
            ) : (
                <>
                    <ellipse cx={cxLeft} cy={cy} rx="3" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={REDUCED ? {} : { y: [0, lookY, 0], scaleY: [1, 1, 0.08, 1, 1] }}
                        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.44, 0.48, 0.52, 1], ease: "easeInOut" }}
                        style={{ transformOrigin: `${cxLeft}px ${cy}px` }}
                    >
                        <circle cx={cxLeft} cy={cy + 0.25} r={irisR} fill={`url(#${irisGradId})`} />
                        <circle cx={cxLeft} cy={cy + 0.45} r={irisR * 0.46} fill="#0F172A" />
                        <circle cx={cxLeft - 0.85} cy={cy - 0.85} r="0.95" fill="#FFFFFF" />
                        <circle cx={cxLeft + 0.75} cy={cy + 0.9} r="0.45" fill="#E0F2FE" />
                    </motion.g>

                    <ellipse cx={cxRight} cy={cy} rx="3" ry={eyeRy} fill="#FFFFFF" />
                    <motion.g
                        animate={REDUCED ? {} : { y: [0, lookY, 0], scaleY: [1, 1, 0.08, 1, 1] }}
                        transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.44, 0.48, 0.52, 1], ease: "easeInOut" }}
                        style={{ transformOrigin: `${cxRight}px ${cy}px` }}
                    >
                        <circle cx={cxRight} cy={cy + 0.25} r={irisR} fill={`url(#${irisGradId})`} />
                        <circle cx={cxRight} cy={cy + 0.45} r={irisR * 0.46} fill="#0F172A" />
                        <circle cx={cxRight - 0.85} cy={cy - 0.85} r="0.95" fill="#FFFFFF" />
                        <circle cx={cxRight + 0.75} cy={cy + 0.9} r="0.45" fill="#E0F2FE" />
                    </motion.g>

                    <path d={`M${cxLeft - 3} ${cy - 0.6} Q${cxLeft} ${cy - eyeRy - 1} ${cxLeft + 3} ${cy - 0.5}`} stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                    <path d={`M${cxRight - 3} ${cy - 0.5} Q${cxRight} ${cy - eyeRy - 1} ${cxRight + 3} ${cy - 0.6}`} stroke="#1E293B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </>
            )}

            <line {...leftBrow} stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
            <line {...rightBrow} stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />

            {isJoy || isVibe ? (
                <path d={`M29.2 ${mouthY - 0.4} Q32 ${mouthY + 3.4} 34.8 ${mouthY - 0.4} Z`} fill="#FF758F" stroke="#9A5B3C" strokeWidth="1.1" />
            ) : isSurprised ? (
                <motion.ellipse
                    cx="32"
                    cy={mouthY + 0.6}
                    rx="1.9"
                    ry="2.4"
                    fill="#FF758F"
                    stroke="#9A5B3C"
                    strokeWidth="1.1"
                    animate={REDUCED ? {} : { scale: [0.9, 1.18, 0.9] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    style={{ transformOrigin: `32px ${mouthY + 0.6}px` }}
                />
            ) : isTired ? (
                <path d={`M29.6 ${mouthY + 0.8} Q30.8 ${mouthY - 0.4} 32 ${mouthY + 0.8} Q33.2 ${mouthY + 1.8} 34.4 ${mouthY + 0.6}`} stroke="#8C5230" strokeWidth="1.25" fill="none" strokeLinecap="round" />
            ) : isDetermined ? (
                <path d={`M29.6 ${mouthY + 0.5} Q32 ${mouthY - 0.5} 34.4 ${mouthY + 0.5}`} stroke="#8C5230" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            ) : (
                <path d={`M29.8 ${mouthY} Q32 ${mouthY + 1.5} 34.2 ${mouthY}`} stroke="#9A5B3C" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            )}
        </g>
    );
}

/* Живий корпус, який рухається під час ходьби та дій */
function BodyRig({ walking, seated, action, children }) {
    const animatePose = REDUCED
        ? {}
        : walking
          ? {
                rotate: [-5, 5, -5],
                x: [-1.4, 1.4, -1.4],
            }
          : seated
            ? {
                  rotate: [1.5, 4.5, 1.5],
                  x: [-0.8, 0.8, -0.8],
              }
            : {
                  rotate: action === "lever" || action === "wrench" ? [-4, 4, -4] : [-2.5, 2.5, -2.5],
                  x: [-0.9, 0.9, -0.9],
              };

    return (
        <motion.g
            animate={animatePose}
            transition={{
                duration: walking ? 0.64 : 1.5,
                repeat: Infinity,
                ease: "easeInOut",
            }}
            style={{ transformOrigin: "32px 45px" }}
        >
            {children}
        </motion.g>
    );
}

function ArticulatedLeg({
    hipX,
    hipY = 46.5,
    phase = 0,
    walking = false,
    pantsColor = "#334155",
    shoeColor = "#1E293B",
}) {
    const hipSwing = walking
        ? phase === 0
            ? [38, -38, 38]
            : [-38, 38, -38]
        : phase === 0
          ? [3, 6, 3]
          : [-3, -6, -3];

    const kneeBend = walking
        ? phase === 0
            ? [14, 48, 14]
            : [48, 14, 48]
        : [2, 6, 2];

    return (
        <motion.g
            animate={REDUCED ? {} : { rotate: hipSwing }}
            transition={{ duration: walking ? 0.64 : 1.8, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: `${hipX}px ${hipY}px` }}
        >
            <rect x={hipX - 2.3} y={hipY} width="4.6" height="8.2" rx="2.3" fill={pantsColor} />
            <motion.g
                animate={REDUCED ? {} : { rotate: kneeBend }}
                transition={{ duration: walking ? 0.64 : 1.8, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: `${hipX}px ${hipY + 7.8}px` }}
            >
                <rect x={hipX - 2.1} y={hipY + 7.4} width="4.2" height="8" rx="2.1" fill={pantsColor} />
                <line x1={hipX} y1={hipY + 8.5} x2={hipX} y2={hipY + 14.5} stroke="rgba(255,255,255,0.16)" strokeWidth="0.85" />
                <rect x={hipX - 2.5} y={hipY + 14.2} width="6.4" height="3.6" rx="1.6" fill={shoeColor} />
            </motion.g>
        </motion.g>
    );
}

function SeatedLegs({ pantsColor = "#1E293B", shoeColor = "#0F172A" }) {
    return (
        <g>
            <rect x="21" y="46" width="22" height="3.2" rx="1.4" fill="#475569" />
            <line x1="24" y1="49.2" x2="22.5" y2="62.5" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="40" y1="49.2" x2="41.5" y2="62.5" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M26 45.5 L35 45.5 L36.5 60.5" stroke={pantsColor} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="35" y="59.8" width="6.2" height="3.4" rx="1.5" fill={shoeColor} />
            <motion.path
                d="M27 45.5 L34 45.5 L32 59.5"
                stroke={pantsColor}
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                animate={REDUCED ? {} : { rotate: [-4, 6, -4] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{ transformOrigin: "30px 45.5px" }}
            />
        </g>
    );
}

function Sparkles({ color = "#FDE047" }) {
    return (
        <g>
            <motion.path
                d="M11.5 10 L12.5 12.8 L15.3 13.8 L12.5 14.8 L11.5 17.6 L10.5 14.8 L7.7 13.8 L10.5 12.8 Z"
                fill={color}
                animate={REDUCED ? { opacity: 0.9 } : { scale: [0.65, 1.25, 0.65], opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                style={{ transformOrigin: "11.5px 13.8px" }}
            />
            <motion.circle
                cx="53.5"
                cy="11.5"
                r="1.8"
                fill="#FFFFFF"
                animate={REDUCED ? { opacity: 0.9 } : { y: [-2.5, 3, -2.5], opacity: [0.4, 1, 0.4] }}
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
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#4C1D95" shoeColor="#7C3AED" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#4C1D95" shoeColor="#7C3AED" />

            <BodyRig walking={walking} seated={false} action={action}>
                <motion.path
                    d="M23.5 15.5 Q15.5 23 18 37"
                    stroke="url(#hairWarm)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    fill="none"
                    animate={REDUCED ? {} : { rotate: walking ? [-12, 12, -12] : [-3, 3, -3] }}
                    transition={{ duration: walking ? 0.64 : 2, repeat: Infinity }}
                    style={{ transformOrigin: "23.5px 15.5px" }}
                />
                <motion.path
                    d="M40.5 15.5 Q48.5 23 46 37"
                    stroke="url(#hairWarm)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    fill="none"
                    animate={REDUCED ? {} : { rotate: walking ? [12, -12, 12] : [3, -3, 3] }}
                    transition={{ duration: walking ? 0.64 : 2, repeat: Infinity }}
                    style={{ transformOrigin: "40.5px 15.5px" }}
                />
                <path d="M22.2 9.2 L17.5 6.8 L18.4 11.5 Z" fill="#60A5FA" />
                <path d="M22.2 9.2 L18 13.4 L20.6 14.6 Z" fill="#93C5FD" />
                <circle cx="22.6" cy="9.6" r="1.7" fill="#2563EB" />

                <path d="M24 28 L40 28 L43.5 48.5 L20.5 48.5 Z" fill={suit} />
                <path d="M28 29 L26.5 48 M32 29 L32 48.5 M36 29 L37.5 48" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

                <motion.g
                    animate={REDUCED ? {} : writing ? { rotate: [2, 6, 2] } : { rotate: [-3, 3, -3] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    style={{ transformOrigin: "32px 17.5px" }}
                >
                    <circle cx="32" cy="17.5" r="9.8" fill="url(#skinAnime)" />
                    <AnimeFace emotion={emotion} irisGradId="irisViolet" />
                    <path d="M22.2 16.3 Q26.4 6.8 32 6.8 Q37.6 6.8 41.8 16.3 Q38 12.2 34.8 16.5 Q32 11.8 29.2 16.5 Q26 12.2 22.2 16.3 Z" fill="url(#hairWarm)" />
                    <path d="M26.5 10.5 Q32 8.8 37.5 10.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </motion.g>

                <motion.g
                    animate={REDUCED ? {} : flipping ? { scaleX: [1, 0.78, 1], rotate: [-3, 3, -3] } : { rotate: [-2, 2, -2] }}
                    transition={{ duration: flipping ? 0.95 : 2.2, repeat: Infinity }}
                    style={{ transformOrigin: "26.5px 40px" }}
                >
                    <path d="M16.5 35.5 L26.8 34 L26.8 45 L16.5 46.5 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.1" />
                    <path d="M26.8 34 L37.1 35.5 L37.1 46.5 L26.8 45 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.1" />
                </motion.g>

                <rect x="38" y="31.5" width="12" height="14" rx="1.9" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.2" />
                <motion.g
                    animate={REDUCED ? {} : writing ? { x: [-1.5, 2, -1.5], y: [0, 3, 6, 0] } : { y: [0, -1.2, 0] }}
                    transition={{ duration: writing ? 1.15 : 2, repeat: Infinity }}
                >
                    <line x1="40" y1="34.8" x2="48" y2="34.8" stroke="#EC4899" strokeWidth="1.8" strokeLinecap="round" />
                </motion.g>
                <Sparkles color="#93C5FD" />
            </BodyRig>
        </g>
    );
}

function AiFullGuy({ suit, action, emotion }) {
    const clicking = action === "click" || action === "generate";

    return (
        <g>
            <SeatedLegs pantsColor="#1E293B" shoeColor="#0F172A" />
            <BodyRig walking={false} seated={true} action={action}>
                <path d="M22.2 15.5 Q21.5 6.5 32 6 Q42.5 6.5 41.8 15.5 Z" fill="url(#hairDark)" />
                <rect x="23" y="28" width="18" height="18.5" rx="5.5" fill={suit} />
                <rect x="26" y="31" width="12" height="2" rx="1" fill="rgba(255,255,255,0.25)" />

                <motion.g
                    animate={REDUCED ? {} : clicking ? { rotate: [-2.5, 3.5, -2.5] } : { rotate: [-1.5, 2, -1.5] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    style={{ transformOrigin: "32px 17.5px" }}
                >
                    <circle cx="32" cy="17.5" r="9.6" fill="url(#skinAnime)" />
                    <AnimeFace emotion={emotion} irisGradId="irisBlue" />
                    <path d="M22.5 15.2 Q27.2 8.8 32.5 13.8 Q36.8 9.2 41.2 15.2 Q36.5 12.6 32 15.6 Q27.5 12.6 22.5 15.2 Z" fill="url(#hairDark)" />
                    <rect x="24.5" y="14.5" width="6.4" height="5.2" rx="1.5" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="1.2" />
                    <rect x="33.1" y="14.5" width="6.4" height="5.2" rx="1.5" fill="#E0F2FE" fillOpacity="0.35" stroke="#0F172A" strokeWidth="1.2" />
                    <line x1="30.9" y1="17.1" x2="33.1" y2="17.1" stroke="#0F172A" strokeWidth="1.2" />
                </motion.g>

                <rect x="13" y="43.5" width="38" height="2.6" rx="1.3" fill="#64748B" />
                <path d="M18.5 43.5 L36.5 43.5 L38.5 45.8 L16.5 45.8 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1" />
                <rect x="21" y="35.5" width="14.5" height="8" rx="1.3" fill="#0F172A" />
                <rect x="22.3" y="36.7" width="11.9" height="5.4" rx="0.8" fill="#1E3A8A" opacity="0.7" />

                <motion.circle
                    cx="23.5"
                    cy="41.5"
                    r="2.2"
                    fill="#F8DEC4"
                    animate={REDUCED ? {} : { y: [0, -2.6, 0], x: [0, 1.4, 0] }}
                    transition={{ duration: 0.32, repeat: Infinity }}
                />
                <motion.g
                    animate={REDUCED ? {} : { y: [0, -2, 0], x: [0, 1.6, 0] }}
                    transition={{ duration: 0.45, repeat: Infinity }}
                >
                    <rect x="41.5" y="40.5" width="5.2" height="3.2" rx="1.5" fill="#E2E8F0" stroke="#475569" strokeWidth="0.9" />
                    <circle cx="42" cy="41.8" r="1.9" fill="#F8DEC4" />
                </motion.g>

                <motion.g
                    animate={REDUCED ? { opacity: 1 } : { y: [2.5, -8.5], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: "easeOut" }}
                >
                    <rect x="13" y="5.5" width="15" height="8" rx="3.2" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.1" />
                    <text x="20.5" y="11.2" textAnchor="middle" fontSize="5.2" fontWeight="600" fill="#1D4ED8">{"</>"}</text>
                </motion.g>
                <Sparkles color="#FACC15" />
            </BodyRig>
        </g>
    );
}

function MediaFullGirl({ suit, action, emotion, walking }) {
    const dancing = action === "groove" || action === "drop" || walking;

    return (
        <g>
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#831843" shoeColor="#DB2777" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#831843" shoeColor="#DB2777" />

            <BodyRig walking={walking} seated={false} action={action}>
                <path d="M22.2 15.5 Q20 30 22.2 44 L41.8 44 Q44 30 41.8 15.5 Z" fill="url(#hairBerry)" />
                <rect x="23" y="28.5" width="18" height="19" rx="6" fill={suit} />
                <path d="M27 30 L26 46.5 M37 30 L38 46.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

                <motion.g
                    animate={REDUCED ? {} : dancing ? { rotate: [-9, 9, -9] } : { rotate: [-3, 3, -3] }}
                    transition={{ duration: dancing ? 0.64 : 1.3, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "32px 17.5px" }}
                >
                    <circle cx="32" cy="17.5" r="9.6" fill="url(#skinAnime)" />
                    <AnimeFace emotion={emotion} irisGradId="irisPink" />
                    <path d="M22.5 15.5 Q27.2 9.2 32.5 14.2 Q36.8 9.5 41.2 15.5 Q36.5 12.6 32 15.6 Q27.5 12.6 22.5 15.5 Z" fill="url(#hairBerry)" />
                    <path d="M21.2 17.5 Q21.2 5.2 32 5.2 Q42.8 5.2 42.8 17.5" stroke="#F472B6" strokeWidth="3.2" fill="none" />
                    <rect x="18.2" y="13.5" width="5" height="9.2" rx="2.5" fill="#EC4899" />
                    <rect x="40.8" y="13.5" width="5" height="9.2" rx="2.5" fill="#EC4899" />
                </motion.g>

                <motion.circle
                    cx="19.5"
                    cy="33"
                    r="2.4"
                    fill="#FDE2C8"
                    animate={REDUCED ? {} : { y: [0, -6.5, 0], rotate: [-12, 12, -12] }}
                    transition={{ duration: 0.64, repeat: Infinity }}
                />
                <motion.circle
                    cx="44.5"
                    cy="33"
                    r="2.4"
                    fill="#FDE2C8"
                    animate={REDUCED ? {} : { y: [-6.5, 0, -6.5], rotate: [12, -12, 12] }}
                    transition={{ duration: 0.64, repeat: Infinity }}
                />

                <motion.g
                    animate={REDUCED ? { opacity: 1 } : { y: [2.5, -8], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.7, repeat: Infinity, ease: "easeOut" }}
                >
                    <circle cx="15" cy="28" r="2.4" fill="#FDE047" />
                    <path d="M17.4 28 V20.5 L21 21.8" stroke="#FDE047" strokeWidth="1.6" fill="none" />
                </motion.g>
                <motion.polygon
                    points="46,21 52,24.6 46,28.2"
                    fill="#38BDF8"
                    animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    style={{ transformOrigin: "48.5px 24.6px" }}
                />
                <Sparkles color="#F9A8D4" />
            </BodyRig>
        </g>
    );
}

function RequestsFullGuy({ suit, action, emotion, walking }) {
    const wiping = action === "wipe";

    return (
        <g>
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#1E3A8A" shoeColor="#1E293B" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#1E3A8A" shoeColor="#1E293B" />

            <BodyRig walking={walking} seated={false} action={action}>
                <rect x="23" y="28" width="18" height="19.5" rx="5.5" fill={suit} />
                <circle cx="32" cy="17.5" r="9.5" fill="url(#skinAnime)" />
                <AnimeFace emotion={emotion} irisGradId="irisBlue" />
                <path d="M22.5 15.2 Q32 7.2 41.5 15.2 Z" fill="url(#hairDark)" />

                <motion.g
                    animate={REDUCED ? {} : { rotate: walking ? [-18, 18, -18] : [-12, 12, -12] }}
                    transition={{ duration: walking ? 0.64 : 1.6, repeat: Infinity }}
                    style={{ transformOrigin: "41px 34px" }}
                >
                    <line x1="41" y1="34" x2="50.5" y2="25" stroke="#E2E8F0" strokeWidth="2.9" strokeLinecap="round" />
                    <circle cx="51.2" cy="24.3" r="2.8" fill="none" stroke="#F8FAFC" strokeWidth="1.7" />
                </motion.g>

                <motion.circle
                    cx="24.8"
                    cy="16"
                    r="2.8"
                    fill="#F7DBC0"
                    animate={REDUCED ? {} : wiping ? { x: [0, 4.8, 0], y: [0, -1.2, 0] } : { y: [-2, 3, -2] }}
                    transition={{ duration: wiping ? 1.2 : 0.64, repeat: Infinity }}
                />
                <motion.path
                    d="M21.8 12.2 Q23.8 15.4 21.8 17.6 Q19.8 15.4 21.8 12.2 Z"
                    fill="#7DD3FC"
                    animate={REDUCED ? { opacity: 1 } : { y: [0, 8], opacity: [1, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeIn" }}
                />

                <motion.g
                    animate={REDUCED ? {} : { y: [-2, 3, -2], rotate: [-6, 6, -6] }}
                    transition={{ duration: 2.1, repeat: Infinity }}
                    style={{ transformOrigin: "15.5px 38px" }}
                >
                    <circle cx="15.5" cy="38" r="5.8" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
                    <line x1="15.5" y1="38" x2="15.5" y2="34.8" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
                    <motion.line
                        x1="15.5"
                        y1="38"
                        x2="18.3"
                        y2="38"
                        stroke="#B45309"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        animate={REDUCED ? {} : { rotate: 360 }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        style={{ transformOrigin: "15.5px 38px" }}
                    />
                </motion.g>
            </BodyRig>
        </g>
    );
}

function ReviewsFullGuy({ suit, action, emotion, walking }) {
    const swiping = action === "swipe";

    return (
        <g>
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#312E81" shoeColor="#1E293B" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#312E81" shoeColor="#1E293B" />

            <BodyRig walking={walking} seated={false} action={action}>
                <rect x="23" y="28" width="18" height="19.5" rx="6" fill={suit} />
                <circle cx="32" cy="17.5" r="9.5" fill="url(#skinAnime)" />
                <AnimeFace emotion={emotion} irisGradId="irisRose" />
                <path d="M22.8 15.2 Q27.2 8.2 32.5 13.8 Q37 8.8 41.2 15.2 Z" fill="url(#hairWarm)" />

                <rect x="24.2" y="33.5" width="15.6" height="17" rx="2.1" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.3" />
                <motion.rect
                    x="26.2"
                    y="36"
                    width="11.6"
                    height="2.8"
                    rx="1.2"
                    fill="#38BDF8"
                    animate={REDUCED ? {} : { y: [0, 4.2, 8.4, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.circle
                    cx="36"
                    cy="42"
                    r="2.2"
                    fill="#F8DEC4"
                    animate={REDUCED ? {} : swiping ? { y: [4, -4, 4] } : { y: [-2, 2, -2] }}
                    transition={{ duration: swiping ? 1.1 : 0.64, repeat: Infinity }}
                />

                <motion.path
                    d="M17 16 C17 13.6 20.3 13.6 20.3 16 C20.3 18.3 17 20.1 17 20.1 C17 20.1 13.7 18.3 13.7 16 C13.7 13.6 17 13.6 17 16 Z"
                    fill="#FB7185"
                    animate={REDUCED ? { opacity: 1 } : { y: [3, -7], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                />
                <motion.path
                    d="M46.5 10 L47.6 12.6 L50.4 13 L48.4 14.9 L48.9 17.6 L46.5 16.3 L44.1 17.6 L44.6 14.9 L42.6 13 L45.4 12.6 Z"
                    fill="#FBBF24"
                    animate={REDUCED ? {} : { scale: [0.85, 1.2, 0.85] }}
                    transition={{ duration: 1.3, repeat: Infinity }}
                    style={{ transformOrigin: "46.5px 13.8px" }}
                />
            </BodyRig>
        </g>
    );
}

function SecurityFullGirl({ suit, action, emotion, walking }) {
    return (
        <g>
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#1E1B4B" shoeColor="#4338CA" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#1E1B4B" shoeColor="#4338CA" />

            <BodyRig walking={walking} seated={false} action={action}>
                <path d="M22.2 15.5 Q21 30 22.2 43.5 L41.8 43.5 Q43 30 41.8 15.5 Z" fill="url(#hairBerry)" />
                <rect x="23" y="28" width="18" height="19.5" rx="6" fill={suit} />
                <circle cx="32" cy="17.5" r="9.5" fill="url(#skinAnime)" />
                <AnimeFace emotion={emotion} irisGradId="irisViolet" />
                <path d="M22.5 15.2 Q27.2 8.2 32.5 13.8 Q37 8.8 41.2 15.2 Z" fill="url(#hairBerry)" />

                <motion.path
                    d="M25.5 34 L38.5 34 L38.5 42.5 Q38.5 48.8 32 52 Q25.5 48.8 25.5 42.5 Z"
                    fill="#E0E7FF"
                    stroke="#4338CA"
                    strokeWidth="1.7"
                    animate={REDUCED ? {} : { rotate: [-6, 6, -6] }}
                    transition={{ duration: walking ? 0.64 : 1.8, repeat: Infinity }}
                    style={{ transformOrigin: "32px 42px" }}
                />
                <path d="M29.2 41.8 L31.3 43.9 L35 39.8" stroke="#16A34A" strokeWidth="1.9" fill="none" strokeLinecap="round" />

                <motion.g
                    animate={REDUCED ? {} : { rotate: 360 }}
                    transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
                    style={{ transformOrigin: "32px 33px" }}
                >
                    <g transform="translate(14, 17.5)">
                        <rect x="-3.2" y="-1.3" width="6.4" height="5.8" rx="1.2" fill="#FBBF24" stroke="#92400E" strokeWidth="0.9" />
                        <path d="M-1.9 -1.3 V-3.4 A1.9 1.9 0 0 1 1.9 -3.4 V-1.3" stroke="#92400E" strokeWidth="1.1" fill="none" />
                    </g>
                    <g transform="translate(50, 34)">
                        <rect x="-3.2" y="-1.3" width="6.4" height="5.8" rx="1.2" fill="#FBBF24" stroke="#92400E" strokeWidth="0.9" />
                        <path d="M-1.9 -1.3 V-3.4 A1.9 1.9 0 0 1 1.9 -3.4 V-1.3" stroke="#92400E" strokeWidth="1.1" fill="none" />
                    </g>
                </motion.g>
            </BodyRig>
        </g>
    );
}

function SettingsFullGuy({ suit, action, emotion, walking }) {
    const levering = action === "lever";

    return (
        <g>
            <ArticulatedLeg hipX={29.5} phase={0} walking={walking} pantsColor="#0F172A" shoeColor="#334155" />
            <ArticulatedLeg hipX={34.5} phase={1} walking={walking} pantsColor="#0F172A" shoeColor="#334155" />

            <BodyRig walking={walking} seated={false} action={action}>
                <rect x="23" y="28" width="18" height="19.5" rx="5.5" fill={suit} />
                <circle cx="32" cy="17.5" r="9.5" fill="url(#skinAnime)" />
                <AnimeFace emotion={emotion} irisGradId="irisBlue" />
                <path d="M22.5 15.2 Q27.2 8.2 32.5 13.8 Q37 8.8 41.2 15.2 Z" fill="url(#hairDark)" />

                <motion.g
                    animate={REDUCED ? {} : { rotate: levering ? [-14, 14, -14] : [-28, 28, -28] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "18.5px 37px" }}
                >
                    <line x1="14.5" y1="41" x2="22.5" y2="33" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="23.2" cy="32.3" r="3" fill="none" stroke="#F8FAFC" strokeWidth="1.8" />
                </motion.g>

                <rect x="39.5" y="40.5" width="11.5" height="7.5" rx="2" fill="#475569" />
                <line x1="41.5" y1="42.5" x2="49" y2="42.5" stroke="#94A3B8" strokeWidth="1" />
                <motion.g
                    animate={REDUCED ? {} : { rotate: levering ? [-34, 34, -34] : [-22, 22, -22] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "45.2px 40.5px" }}
                >
                    <line x1="45.2" y1="40.5" x2="45.2" y2="27.5" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="45.2" cy="27.5" r="3.3" fill="#FCA5A5" />
                </motion.g>
            </BodyRig>
        </g>
    );
}

export default function TileCharacter({ ckey, seed = 0, suit = "#0078D7" }) {
    const role = useMemo(() => resolveRole(ckey), [ckey]);
    const styleCfg = useMemo(() => ROLE_STYLES[role] || ROLE_STYLES.ai, [role]);
    const actions = styleCfg.actions;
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
    const seated = styleCfg.mode === "sit-and-click";

    return (
        <motion.div
            className="pointer-events-none absolute bottom-0 right-1 h-20 w-16"
            initial={false}
            animate={
                REDUCED
                    ? {}
                    : walking && !seated
                      ? { x: [0, -24, 0] }
                      : { x: 0 }
            }
            transition={
                walking && !seated
                    ? { x: { duration: 3.4, repeat: Infinity, ease: "easeInOut" } }
                    : { duration: 0.4 }
            }
            data-testid={`tile-character-${ckey}`}
            data-role={role}
            data-mode={styleCfg.mode}
            data-action={current.id}
            data-emotion={current.emotion}
            aria-hidden="true"
        >
            <svg viewBox="0 0 64 68" className="h-full w-full drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
                <defs>
                    <linearGradient id="skinAnime" x1="0" y1="0" x2="0.2" y2="1">
                        <stop offset="0%" stopColor="#FFF0E2" />
                        <stop offset="65%" stopColor="#F8D5B8" />
                        <stop offset="100%" stopColor="#E6B896" />
                    </linearGradient>
                    <linearGradient id="hairWarm" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#7C4A27" />
                        <stop offset="55%" stopColor="#543018" />
                        <stop offset="100%" stopColor="#351C0C" />
                    </linearGradient>
                    <linearGradient id="hairDark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#0F172A" />
                    </linearGradient>
                    <linearGradient id="hairBerry" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#9D174D" />
                        <stop offset="100%" stopColor="#4C0519" />
                    </linearGradient>
                    <linearGradient id="irisBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7DD3FC" />
                        <stop offset="55%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#1E3A8A" />
                    </linearGradient>
                    <linearGradient id="irisViolet" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E9D5FF" />
                        <stop offset="55%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#4C1D95" />
                    </linearGradient>
                    <linearGradient id="irisPink" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FBCFE8" />
                        <stop offset="55%" stopColor="#EC4899" />
                        <stop offset="100%" stopColor="#9D174D" />
                    </linearGradient>
                    <linearGradient id="irisRose" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FECDD3" />
                        <stop offset="55%" stopColor="#F43F5E" />
                        <stop offset="100%" stopColor="#9F1239" />
                    </linearGradient>
                    <pattern id="animeGrain" width="4" height="4" patternUnits="userSpaceOnUse">
                        <circle cx="1" cy="1" r="0.45" fill="#FFFFFF" opacity="0.06" />
                        <circle cx="3" cy="2.5" r="0.4" fill="#000000" opacity="0.05" />
                    </pattern>
                </defs>

                {role === "blog" && <BlogFullGirl suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "ai" && <AiFullGuy suit={suit} action={current.id} emotion={current.emotion} />}
                {role === "media" && <MediaFullGirl suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "requests" && <RequestsFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "reviews" && <ReviewsFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "security" && <SecurityFullGirl suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}
                {role === "settings" && <SettingsFullGuy suit={suit} action={current.id} emotion={current.emotion} walking={walking} />}

                <rect x="0" y="0" width="64" height="68" fill="url(#animeGrain)" pointerEvents="none" />
            </svg>
        </motion.div>
    );
}
