
import { motion } from "framer-motion";

const REDUCED =
    typeof window !== "undefined" &&
    Boolean(
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

const CHARACTERS = {
    blog: {
        name: "blogger",
        action: "reading-and-writing",
        color: "#C084FC",
    },
    agent: {
        name: "ai-developer",
        action: "generating-code",
        color: "#22D3EE",
    },
    media: {
        name: "media-girl",
        action: "listening-to-music",
        color: "#F472B6",
    },
    leads: {
        name: "master",
        action: "waiting-for-task",
        color: "#F59E0B",
    },
    reviews: {
        name: "reviewer",
        action: "checking-reviews",
        color: "#FBBF24",
    },
    security: {
        name: "guardian",
        action: "protecting",
        color: "#34D399",
    },
    settings: {
        name: "engineer",
        action: "adjusting-settings",
        color: "#94A3B8",
    },
    default: {
        name: "assistant",
        action: "working",
        color: "#60A5FA",
    },
};

function getCharacter(key = "") {
    const value = String(key).toLowerCase();

    if (/blog|article|post|editor|content/.test(value)) {
        return CHARACTERS.blog;
    }

    if (/agent|ai|robot|assistant/.test(value)) {
        return CHARACTERS.agent;
    }

    if (/media|photo|video|image|gallery/.test(value)) {
        return CHARACTERS.media;
    }

    if (/lead|request|call|application|order/.test(value)) {
        return CHARACTERS.leads;
    }

    if (/review|feedback|rating|visitor/.test(value)) {
        return CHARACTERS.reviews;
    }

    if (/security|safe|protect/.test(value)) {
        return CHARACTERS.security;
    }

    if (/setting|config|option/.test(value)) {
        return CHARACTERS.settings;
    }

    return CHARACTERS.default;
}

const floatTransition = (duration = 2) => ({
    duration,
    repeat: Infinity,
    ease: "easeInOut",
});

function Sparkle({ x, y, delay = 0, color = "#FDE68A" }) {
    return (
        <motion.g
            initial={{ opacity: 0.3, scale: 0.6 }}
            animate={
                REDUCED
                    ? {}
                    : {
                          opacity: [0.3, 1, 0.3],
                          scale: [0.6, 1.2, 0.6],
                          rotate: [0, 90, 180],
                      }
            }
            transition={{
                duration: 2,
                repeat: Infinity,
                delay,
            }}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <path
                d={`M${x} ${y - 4} L${x + 1.3} ${y - 1.3} L${x + 4} ${y} L${x + 1.3} ${y + 1.3} L${x} ${y + 4} L${x - 1.3} ${y + 1.3} L${x - 4} ${y} L${x - 1.3} ${y - 1.3} Z`}
                fill={color}
            />
        </motion.g>
    );
}

export default function TileCharacter({
    ckey,
    seed = 0,
    suit = "#0078D7",
}) {
    const character = getCharacter(ckey);
    const type = character.name;
    const accent = character.color;

    const female = type === "blogger" || type === "media-girl" || type === "guardian";

    return (
        <motion.div
            className="pointer-events-none absolute right-0.5 top-0 z-10 h-14 w-12 sm:h-16 sm:w-14"
            initial={false}
            animate={
                REDUCED
                    ? {}
                    : {
                          y: [0, -2, 0],
                          rotate: [-1, 1, -1],
                      }
            }
            transition={floatTransition(3)}
            data-testid={`tile-character-${ckey}`}
            data-action={character.action}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 100 112"
                className="h-full w-full overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            >
                <defs>
                    <linearGradient id={`skin-${seed}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFE3CB" />
                        <stop offset="100%" stopColor="#EAB58F" />
                    </linearGradient>

                    <linearGradient id={`cloth-${seed}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={accent} />
                        <stop offset="100%" stopColor={suit} />
                    </linearGradient>

                    <linearGradient id={`hair-${seed}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#60402F" />
                        <stop offset="100%" stopColor="#211B24" />
                    </linearGradient>
                </defs>

                {/* Ground shadow */}
                <ellipse cx="50" cy="105" rx="25" ry="4" fill="#000" opacity="0.2" />

                {/* Floating effects: BLOG */}
                {type === "blogger" && (
                    <>
                        <motion.g
                            animate={REDUCED ? {} : { y: [0, -5, 0], rotate: [-4, 4, -4] }}
                            transition={floatTransition(2.5)}
                        >
                            <rect x="5" y="40" width="22" height="27" rx="3" fill="#F8FAFC" stroke="#C084FC" strokeWidth="2" />
                            <path d="M10 47 H22 M10 52 H21 M10 57 H19" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
                            <path d="M7 40 L25 40" stroke="#7C3AED" strokeWidth="2" />
                        </motion.g>
                        <Sparkle x={15} y={31} delay={0.2} color="#FDE68A" />
                    </>
                )}

                {/* Floating effects: AI */}
                {type === "ai-developer" && (
                    <>
                        <motion.g
                            animate={REDUCED ? {} : { y: [0, -8, 0], opacity: [0.6, 1, 0.6] }}
                            transition={floatTransition(2)}
                        >
                            <rect x="4" y="29" width="27" height="18" rx="5" fill="#083344" stroke="#67E8F9" strokeWidth="1.5" />
                            <path d="M10 35 L14 38 L10 41 M17 41 H24" fill="none" stroke="#67E8F9" strokeWidth="1.6" strokeLinecap="round" />
                        </motion.g>
                        <motion.g
                            animate={REDUCED ? {} : { y: [0, -10, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ ...floatTransition(2.3), delay: 0.5 }}
                        >
                            <circle cx="79" cy="35" r="10" fill="#164E63" stroke="#22D3EE" strokeWidth="1.5" />
                            <path d="M74 35 L78 39 L84 31" fill="none" stroke="#A5F3FC" strokeWidth="1.7" strokeLinecap="round" />
                        </motion.g>
                        <Sparkle x={88} y={22} color="#67E8F9" />
                    </>
                )}

                {/* Floating effects: MEDIA */}
                {type === "media-girl" && (
                    <>
                        {[0, 1, 2].map((i) => (
                            <motion.g
                                key={i}
                                animate={REDUCED ? {} : { y: [0, -13, -19], opacity: [0, 1, 0], x: [0, i * 3, i * 5] }}
                                transition={{ duration: 2, repeat: Infinity, delay: i * 0.65 }}
                            >
                                <text x={8 + i * 17} y={43} fontSize="13" fill="#FBCFE8">
                                    {i === 1 ? "♪" : "♫"}
                                </text>
                            </motion.g>
                        ))}
                        <Sparkle x={88} y={34} color="#F9A8D4" />
                    </>
                )}

                {/* Floating effects: LEADS */}
                {type === "master" && (
                    <>
                        <motion.g
                            animate={REDUCED ? {} : { y: [0, 5, 0], rotate: [0, 12, 0] }}
                            transition={floatTransition(2.2)}
                        >
                            <circle cx="83" cy="40" r="10" fill="#78350F" stroke="#FCD34D" strokeWidth="2" />
                            <circle cx="83" cy="40" r="6.5" fill="none" stroke="#FDE68A" strokeWidth="1.5" />
                            <path d="M83 35 V40 L87 43" fill="none" stroke="#FEF3C7" strokeWidth="1.5" strokeLinecap="round" />
                        </motion.g>
                        <motion.path
                            d="M70 27 Q73 21 75 27"
                            stroke="#67E8F9"
                            strokeWidth="2"
                            fill="none"
                            animate={REDUCED ? {} : { opacity: [0, 1, 0], y: [0, -5, -9] }}
                            transition={floatTransition(2)}
                        />
                    </>
                )}

                {/* Floating effects: REVIEWS */}
                {type === "reviewer" && (
                    <>
                        {[0, 1, 2].map((i) => (
                            <motion.g
                                key={i}
                                animate={REDUCED ? {} : { y: [0, -12, -18], opacity: [0, 1, 0] }}
                                transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                            >
                                <path
                                    d={`M${13 + i * 22} 35 l2 4 4 .5 -3 3 .7 4 -3.7 -2 -3.7 2 .7 -4 -3 -3 4 -.5 Z`}
                                    fill="#FDE047"
                                />
                            </motion.g>
                        ))}
                    </>
                )}

                {/* Floating effects: SECURITY */}
                {type === "guardian" && (
                    <>
                        {[0, 1].map((i) => (
                            <motion.g
                                key={i}
                                animate={REDUCED ? {} : { rotate: [0, 15, -15, 0], scale: [1, 1.08, 1] }}
                                transition={{ duration: 3, repeat: Infinity, delay: i * 0.8 }}
                                style={{ transformOrigin: `${12 + i * 76}px 43px` }}
                            >
                                <rect x={5 + i * 76} y="35" width="13" height="11" rx="2" fill="#064E3B" stroke="#6EE7B7" strokeWidth="1.5" />
                                <path d={`M${8 + i * 76} 35 V31 Q${11 + i * 76} 25 ${15 + i * 76} 31 V35`} fill="none" stroke="#A7F3D0" strokeWidth="2" />
                            </motion.g>
                        ))}
                    </>
                )}

                {/* Floating effects: SETTINGS */}
                {type === "engineer" && (
                    <>
                        <motion.g
                            animate={REDUCED ? {} : { rotate: [0, 90, 180, 270, 360] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                            style={{ transformOrigin: "16px 39px" }}
                        >
                            <circle cx="16" cy="39" r="9" fill="#334155" stroke="#CBD5E1" strokeWidth="2" />
                            <circle cx="16" cy="39" r="3" fill="#CBD5E1" />
                            <path d="M16 27 V31 M16 47 V51 M4 39 H8 M24 39 H28" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
                        </motion.g>
                        <Sparkle x={85} y={29} color="#E2E8F0" />
                    </>
                )}

                {/* Legs */}
                <motion.g
                    animate={
                        REDUCED
                            ? {}
                            : type === "master"
                              ? { rotate: [0, 2, 0] }
                              : { y: [0, 1, 0] }
                    }
                    transition={floatTransition(0.8)}
                    style={{ transformOrigin: "50px 85px" }}
                >
                    <path d="M39 80 L37 99 Q37 103 42 103 H48 L48 83 Z" fill="#273449" stroke="#172033" strokeWidth="1" />
                    <path d="M52 83 L52 99 Q52 103 57 103 H64 Q67 101 62 98 L61 80 Z" fill="#34445B" stroke="#172033" strokeWidth="1" />
                    <path d="M35 101 Q41 98 49 102 L49 106 H34 Q31 104 35 101 Z" fill="#172033" />
                    <path d="M53 102 Q60 98 66 102 L69 106 H52 Z" fill="#172033" />
                </motion.g>

                {/* Body */}
                <motion.g
                    animate={
                        REDUCED
                            ? {}
                            : {
                                  y: [0, -1, 0],
                                  rotate: [-1, 1, -1],
                              }
                    }
                    transition={floatTransition(2.5)}
                    style={{ transformOrigin: "50px 70px" }}
                >
                    <path
                        d="M34 57 Q36 50 43 50 H57 Q65 50 67 58 L71 82 Q51 91 29 82 Z"
                        fill={`url(#cloth-${seed})`}
                        stroke="#FFFFFF"
                        strokeOpacity="0.2"
                        strokeWidth="1.5"
                    />
                    <path d="M43 54 L50 61 L57 54" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" />
                    <circle cx="50" cy="69" r="3" fill="#FFFFFF" opacity="0.65" />
                    <path d="M37 80 Q50 84 64 80" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
                </motion.g>

                {/* Left arm */}
                <motion.g
                    animate={
                        REDUCED
                            ? {}
                            : type === "blogger"
                              ? { rotate: [-5, 8, -5] }
                              : type === "media-girl"
                                ? { rotate: [-8, 8, -8] }
                                : type === "master"
                                  ? { rotate: [-12, 12, -12] }
                                  : { rotate: [-4, 4, -4] }
                    }
                    transition={floatTransition(1.3)}
                    style={{ transformOrigin: "37px 58px" }}
                >
                    <path d="M37 57 Q29 60 27 73 L30 77 Q35 78 39 65 L43 61 Z" fill={`url(#cloth-${seed})`} stroke="#FFFFFF" strokeOpacity="0.15" />
                    <circle cx="29" cy="76" r="4" fill={`url(#skin-${seed})`} />
                </motion.g>

                {/* Right arm */}
                <motion.g
                    animate={
                        REDUCED
                            ? {}
                            : type === "blogger"
                              ? { rotate: [0, -7, 0] }
                              : type === "ai-developer"
                                ? { rotate: [-10, 8, -10] }
                                : type === "master"
                                  ? { rotate: [0, -16, 0] }
                                  : type === "engineer"
                                    ? { rotate: [-15, 15, -15] }
                                    : { rotate: [0, 5, 0] }
                    }
                    transition={floatTransition(1.5)}
                    style={{ transformOrigin: "64px 58px" }}
                >
                    <path d="M64 57 Q73 60 75 72 L71 78 Q66 78 63 66 L59 61 Z" fill={`url(#cloth-${seed})`} stroke="#FFFFFF" strokeOpacity="0.15" />
                    <circle cx="73" cy="76" r="4" fill={`url(#skin-${seed})`} />
                </motion.g>

                {/* Special props: BLOG BOOK AND PEN */}
                {type === "blogger" && (
                    <motion.g
                        animate={REDUCED ? {} : { rotate: [-3, 3, -3] }}
                        transition={floatTransition(1.2)}
                        style={{ transformOrigin: "31px 70px" }}
                    >
                        <rect x="15" y="66" width="20" height="15" rx="2" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="1.5" />
                        <path d="M25 66 V81" stroke="#DDD6FE" strokeWidth="1" />
                        <path d="M18 70 H23 M27 70 H32 M18 74 H23" stroke="#EDE9FE" strokeWidth="1" />
                        <path d="M72 67 L79 60" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M78 60 L80 58" stroke="#FFFFFF" strokeWidth="2" />
                    </motion.g>
                )}

                {/* Special props: AI LAPTOP */}
                {type === "ai-developer" && (
                    <motion.g
                        animate={REDUCED ? {} : { y: [0, -1, 0] }}
                        transition={floatTransition(0.7)}
                    >
                        <rect x="26" y="69" width="48" height="24" rx="3" fill="#0F172A" stroke="#67E8F9" strokeWidth="2" />
                        <rect x="30" y="73" width="40" height="16" rx="1.5" fill="#082F49" />
                        <path d="M34 78 L38 81 L34 84 M41 84 H51 M55 78 H64" stroke="#67E8F9" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                        <path d="M22 94 H78 L83 98 H17 Z" fill="#94A3B8" stroke="#CBD5E1" strokeWidth="1" />
                        <path d="M43 95 H57" stroke="#475569" strokeWidth="1.5" />
                    </motion.g>
                )}

                {/* Special props: MEDIA HEADPHONES */}
                {type === "media-girl" && (
                    <>
                        <path d="M32 29 Q29 4 50 5 Q72 5 69 29" fill="none" stroke="#BE185D" strokeWidth="5" strokeLinecap="round" />
                        <rect x="27" y="22" width="10" height="18" rx="4" fill="#F472B6" stroke="#831843" strokeWidth="2" />
                        <rect x="63" y="22" width="10" height="18" rx="4" fill="#F472B6" stroke="#831843" strokeWidth="2" />
                        <motion.g
                            animate={REDUCED ? {} : { rotate: [-5, 5, -5] }}
                            transition={floatTransition(0.65)}
                            style={{ transformOrigin: "50px 32px" }}
                        >
                            <path d="M38 17 Q50 23 62 17" fill="none" stroke="#FBCFE8" strokeWidth="1.5" />
                        </motion.g>
                    </>
                )}

                {/* Special props: MASTER TOOLS */}
                {type === "master" && (
                    <motion.g
                        animate={REDUCED ? {} : { rotate: [-10, 10, -10] }}
                        transition={floatTransition(1.2)}
                        style={{ transformOrigin: "75px 73px" }}
                    >
                        <path d="M72 68 L84 82" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
                        <path d="M68 64 Q75 58 81 64 L77 69 L73 68 L70 73 L65 69 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
                    </motion.g>
                )}

                {/* Special props: REVIEW TABLET */}
                {type === "reviewer" && (
                    <motion.g
                        animate={REDUCED ? {} : { rotate: [-2, 2, -2] }}
                        transition={floatTransition(1.5)}
                        style={{ transformOrigin: "72px 75px" }}
                    >
                        <rect x="65" y="64" width="24" height="30" rx="3" fill="#1E293B" stroke="#FDE68A" strokeWidth="2" />
                        <rect x="68" y="68" width="18" height="21" rx="1.5" fill="#FEF3C7" />
                        <path d="M72 74 L74 77 L78 72 M72 82 H82" stroke="#D97706" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                    </motion.g>
                )}

                {/* Special props: SECURITY SHIELD */}
                {type === "guardian" && (
                    <motion.g
                        animate={REDUCED ? {} : { y: [0, -2, 0], rotate: [-3, 3, -3] }}
                        transition={floatTransition(2)}
                        style={{ transformOrigin: "76px 75px" }}
                    >
                        <path d="M73 61 L89 66 V78 Q87 89 80 94 Q73 89 71 78 Z" fill="#065F46" stroke="#6EE7B7" strokeWidth="2" />
                        <path d="M76 77 L79 81 L85 73" fill="none" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" />
                    </motion.g>
                )}

                {/* Special props: SETTINGS WRENCH */}
                {type === "engineer" && (
                    <motion.g
                        animate={REDUCED ? {} : { rotate: [0, 25, -15, 0] }}
                        transition={floatTransition(2)}
                        style={{ transformOrigin: "76px 74px" }}
                    >
                        <path d="M72 66 L84 80" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
                        <path d="M68 61 Q73 55 79 61 L75 66 L71 66 L68 70 L63 65 Z" fill="#64748B" stroke="#E2E8F0" strokeWidth="1.5" />
                    </motion.g>
                )}

                {/* Head and neck */}
                <rect x="44" y="46" width="12" height="10" rx="4" fill={`url(#skin-${seed})`} />

                <motion.g
                    animate={
                        REDUCED
                            ? {}
                            : type === "media-girl"
                              ? { rotate: [-4, 4, -4] }
                              : { rotate: [-1, 1, -1] }
                    }
                    transition={floatTransition(type === "media-girl" ? 0.65 : 3)}
                    style={{ transformOrigin: "50px 35px" }}
                >
                    {/* Hair behind head */}
                    {female && (
                        <path
                            d="M31 28 Q25 7 50 7 Q75 7 69 29 L67 47 Q61 53 60 40 L40 40 Q39 54 33 47 Z"
                            fill={`url(#hair-${seed})`}
                        />
                    )}

                    {/* Head */}
                    <ellipse cx="50" cy="32" rx="18" ry="21" fill={`url(#skin-${seed})`} stroke="#C98E6C" strokeWidth="0.8" />

                    {/* Hair */}
                    <path
                        d={
                            female
                                ? "M32 29 Q28 6 50 8 Q73 5 68 29 Q61 20 57 18 Q46 27 33 25 Z"
                                : "M32 25 Q29 8 49 9 Q69 7 68 26 Q57 16 48 18 Q39 16 32 25 Z"
                        }
                        fill={`url(#hair-${seed})`}
                    />

                    {/* Braids */}
                    {type === "blogger" && (
                        <>
                            <path d="M33 28 Q24 34 30 47 Q24 53 31 58" stroke="#39271F" strokeWidth="5" fill="none" strokeLinecap="round" />
                            <path d="M67 28 Q76 34 70 47 Q76 53 69 58" stroke="#39271F" strokeWidth="5" fill="none" strokeLinecap="round" />
                            <circle cx="30" cy="59" r="3" fill="#C084FC" />
                            <circle cx="70" cy="59" r="3" fill="#C084FC" />
                        </>
                    )}

                    {/* Eyes */}
                    <ellipse cx="43" cy="33" rx="2" ry="2.8" fill="#33251F" />
                    <ellipse cx="57" cy="33" rx="2" ry="2.8" fill="#33251F" />
                    <circle cx="43.7" cy="32.2" r="0.7" fill="#FFFFFF" />
                    <circle cx="57.7" cy="32.2" r="0.7" fill="#FFFFFF" />

                    {/* Glasses for AI */}
                    {type === "ai-developer" && (
                        <>
                            <circle cx="43" cy="33" r="7" fill="none" stroke="#0F172A" strokeWidth="2" />
                            <circle cx="57" cy="33" r="7" fill="none" stroke="#0F172A" strokeWidth="2" />
                            <path d="M50 32 H50" stroke="#0F172A" strokeWidth="2" />
                            <path d="M36 31 L31 29 M64 31 L69 29" stroke="#0F172A" strokeWidth="1.5" />
                        </>
                    )}

                    {/* Eyebrows */}
                    <path d="M39 28 L46 27 M54 27 L61 28" stroke="#69432F" strokeWidth="1.3" strokeLinecap="round" />

                    {/* Nose */}
                    <path d="M49 35 L48 39 L51 39" stroke="#C98E6C" strokeWidth="1" fill="none" strokeLinecap="round" />

                    {/* Smile */}
                    <path d="M44 43 Q50 48 56 43" stroke="#985C4A" strokeWidth="1.5" fill="none" strokeLinecap="round" />

                    {/* Blush */}
                    <ellipse cx="37" cy="40" rx="3" ry="1.5" fill="#FCA5A5" opacity="0.35" />
                    <ellipse cx="63" cy="40" rx="3" ry="1.5" fill="#FCA5A5" opacity="0.35" />
                </motion.g>

                {/* Hair accessory */}
                {type === "blogger" && (
                    <path d="M38 12 Q43 6 47 12 Q43 17 38 12" fill="#C084FC" stroke="#7E22CE" strokeWidth="1" />
                )}

                {/* Small animated details */}
                <Sparkle x={91} y={88} delay={0.8} color={accent} />
            </svg>
        </motion.div>
    );
}
