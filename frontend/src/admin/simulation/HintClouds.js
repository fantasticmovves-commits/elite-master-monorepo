import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function seeded(i) {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

const ORGANIC_RADII = [
    "46% 54% 62% 38% / 44% 39% 61% 56%",
    "58% 42% 37% 63% / 52% 61% 39% 48%",
    "41% 59% 54% 46% / 60% 42% 58% 40%",
    "64% 36% 48% 52% / 38% 57% 43% 62%",
    "49% 51% 40% 60% / 56% 44% 55% 45%",
    "55% 45% 61% 39% / 42% 59% 41% 58%",
];

const ORGANIC_RADII_ALT = [
    "54% 46% 43% 57% / 58% 45% 55% 42%",
    "44% 56% 59% 41% / 43% 52% 48% 57%",
    "61% 39% 45% 55% / 47% 62% 38% 53%",
    "47% 53% 63% 37% / 55% 41% 59% 45%",
    "59% 41% 52% 48% / 44% 58% 42% 56%",
    "42% 58% 49% 51% / 60% 46% 54% 40%",
];

function computeSpeechMatchScore(hint, liveText) {
    const cleanLive = String(liveText || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[^a-zа-яіїєґ0-9\s-]/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

    if (!cleanLive || cleanLive.length < 2) return 0;

    const candidates = [hint.label, ...(hint.phrases || [])]
        .map((p) =>
            String(p || "")
                .toLowerCase()
                .replace(/ё/g, "е")
                .replace(/[^a-zа-яіїєґ0-9\s-]/gi, " ")
                .replace(/\s+/g, " ")
                .trim()
        )
        .filter(Boolean);

    let best = 0;
    for (const cand of candidates) {
        if (cand === cleanLive || cleanLive.includes(cand)) {
            return 1;
        }
        if (cand.startsWith(cleanLive) && cleanLive.length >= 3) {
            best = Math.max(best, Math.min(0.92, cleanLive.length / cand.length + 0.35));
        }
        const liveTokens = cleanLive.split(" ").filter((t) => t.length >= 2);
        const candTokens = cand.split(" ").filter((t) => t.length >= 2);
        if (liveTokens.length && candTokens.length) {
            let hits = 0;
            for (const lt of liveTokens) {
                if (candTokens.some((ct) => ct.startsWith(lt) || lt.startsWith(ct))) {
                    hits += 1;
                }
            }
            if (hits > 0) {
                best = Math.max(best, Math.min(0.88, hits / candTokens.length));
            }
        }
    }
    return best;
}

/**
 * Floating "L.U.N.O.S. SPACE" organic glass hint clouds with voice reactivity,
 * magnetic hover, speech anticipation glow, and smooth selection pulse.
 */
export default function HintClouds({
    hints = [],
    title = "",
    level = 0,
    interimText = "",
    lastHeard = "",
    highlightedIds = [],
    leftOnlyLayout = false,
    onSelectHint,
}) {
    const [hoveredId, setHoveredId] = useState(null);
    const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
    const [activeBurstId, setActiveBurstId] = useState(null);
    const containerRef = useRef(null);

    const activeSpeechProbe = useMemo(() => {
        const iText = String(interimText || "").trim();
        if (iText.length >= 2) return iText;
        return "";
    }, [interimText]);

    const layout = useMemo(() => {
        const count = hints.length;
        return hints.map((h, i) => {
            const r1 = seeded(i + 1);
            const r2 = seeded(i + 17);
            const r3 = seeded(i + 33);
            const r4 = seeded(i + 51);

            const isPrimary =
                ["blog", "pages", "media", "leads", "visitors", "devtools", "ai_agent", "settings"].includes(h.id) ||
                i < 2;

            if (leftOnlyLayout) {
                const col = i % 2; // 0 = far-left column, 1 = inner-left column
                const totalRows = Math.max(1, Math.ceil(count / 2));
                const rowIdx = Math.floor(i / 2);
                const rowRatio = totalRows > 1 ? rowIdx / (totalRows - 1) : 0.5;
                const left = col === 0 ? 3 + r1 * 6 : 16 + r1 * 7;
                const top = 19 + rowRatio * 52 + (r2 - 0.5) * 3.5;

                const radiusA = ORGANIC_RADII[i % ORGANIC_RADII.length];
                const radiusB = ORGANIC_RADII_ALT[i % ORGANIC_RADII_ALT.length];

                return {
                    ...h,
                    isPrimary,
                    left: `${Math.min(Math.max(left, 2.5), 26)}%`,
                    top: `${Math.min(Math.max(top, 18), 72)}%`,
                    duration: 7.5 + r3 * 5.5,
                    morphDuration: 6.5 + r4 * 4.5,
                    delay: Math.min(i * 0.06, 0.45),
                    rotate: (r2 - 0.5) * 5,
                    driftX: 8 + r3 * 8,
                    driftY: 9 + r4 * 7,
                    radiusA,
                    radiusB,
                };
            }

            // Balanced left & right orbital distribution keeping center orb & top bar clear
            const side = i % 2 === 0 ? -1 : 1;
            const rowSpan = count > 1 ? Math.floor(i / 2) / Math.max(1, Math.ceil(count / 2) - 1) : 0.5;
            const left =
                side < 0
                    ? 6 + r1 * 22
                    : 64 + r1 * 20;
            const top = 23 + rowSpan * 48 + (r2 - 0.5) * 8;

            const radiusA = ORGANIC_RADII[i % ORGANIC_RADII.length];
            const radiusB = ORGANIC_RADII_ALT[i % ORGANIC_RADII_ALT.length];

            return {
                ...h,
                isPrimary,
                left: `${Math.min(Math.max(left, 4), 76)}%`,
                top: `${Math.min(Math.max(top, 21), 74)}%`,
                duration: 7.5 + r3 * 5.5,
                morphDuration: 6.5 + r4 * 4.5,
                delay: Math.min(i * 0.06, 0.45),
                rotate: (r2 - 0.5) * 6,
                driftX: (side < 0 ? 1 : -1) * (10 + r3 * 12),
                driftY: 11 + r4 * 10,
                radiusA,
                radiusB,
            };
        });
    }, [hints, leftOnlyLayout]);

    const handleMouseMove = useCallback((e) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
        setPointerOffset({ x: nx, y: ny });
    }, []);

    const handleHintClick = useCallback(
        (hint) => {
            setActiveBurstId(hint.id);
            window.setTimeout(() => {
                setActiveBurstId((prev) => (prev === hint.id ? null : prev));
            }, 520);
            if (typeof onSelectHint === "function") {
                onSelectHint(hint);
            }
        },
        [onSelectHint]
    );

    useEffect(() => {
        if (!lastHeard) return;
        const matched = hints.find((h) => computeSpeechMatchScore(h, lastHeard) >= 0.85);
        if (matched) {
            setActiveBurstId(matched.id);
            const timer = window.setTimeout(() => {
                setActiveBurstId((prev) => (prev === matched.id ? null : prev));
            }, 600);
            return () => window.clearTimeout(timer);
        }
    }, [lastHeard, hints]);

    const voiceSpread = Math.min(Math.max(Number(level) || 0, 0), 1) * 14;

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="pointer-events-none absolute inset-0 overflow-hidden"
        >
            {/* Subtle radial ambient glow behind floating clouds */}
            <div
                className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl transition-transform duration-300"
                style={{
                    background:
                        "radial-gradient(circle, rgba(37,99,235,0.16) 0%, rgba(10,68,202,0.06) 52%, transparent 75%)",
                    transform: `translate(calc(-50% + ${pointerOffset.x * 16}px), calc(-50% + ${pointerOffset.y * 16}px)) scale(${1 + voiceSpread * 0.012})`,
                }}
            />

            {title ? (
                <motion.div
                    initial={{ opacity: 0, y: -14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute left-1/2 top-24 z-10 -translate-x-1/2"
                >
                    <div className="relative overflow-hidden rounded-full border border-[#0A44CA]/15 bg-white/80 px-6 py-2 shadow-[0_10px_32px_rgba(10,68,202,0.12)] backdrop-blur-xl">
                        <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
                        <p className="font-serif text-xl font-medium tracking-tight text-[#0A44CA]/90 md:text-2xl">
                            {title}
                        </p>
                    </div>
                </motion.div>
            ) : null}

            {layout.map((h, idx) => {
                const isHovered = hoveredId === h.id;
                const isBurst = activeBurstId === h.id;
                const isHighlighted = highlightedIds.includes(h.id);
                const speechScore = computeSpeechMatchScore(h, activeSpeechProbe);
                const isListeningMatch = speechScore >= 0.35;

                const sideSign = idx % 2 === 0 ? -1 : 1;
                const voicePushX = sideSign * voiceSpread * 0.65;
                const voicePushY = (idx % 3 === 0 ? -1 : 1) * voiceSpread * 0.35;
                const magnetX = isHovered ? pointerOffset.x * 10 : pointerOffset.x * 3.5;
                const magnetY = isHovered ? pointerOffset.y * 10 : pointerOffset.y * 3.5;

                const targetScale = isBurst
                    ? 1.14
                    : isListeningMatch
                      ? 1.06 + speechScore * 0.06
                      : isHovered
                        ? 1.05
                        : 1;

                return (
                    <motion.div
                        key={h.id}
                        initial={{ opacity: 0, scale: 0.72, y: 14 }}
                        animate={{
                            opacity: 1,
                            scale: targetScale,
                            x: [
                                voicePushX + magnetX,
                                h.driftX + voicePushX + magnetX,
                                -h.driftX * 0.7 + voicePushX + magnetX,
                                h.driftX * 0.45 + voicePushX + magnetX,
                                voicePushX + magnetX,
                            ],
                            y: [
                                voicePushY + magnetY,
                                -h.driftY + voicePushY + magnetY,
                                h.driftY * 0.75 + voicePushY + magnetY,
                                -h.driftY * 0.4 + voicePushY + magnetY,
                                voicePushY + magnetY,
                            ],
                            rotate: [h.rotate, h.rotate + 2.5, h.rotate - 2, h.rotate],
                        }}
                        transition={{
                            opacity: { duration: 0.45, delay: h.delay },
                            scale: { type: "spring", stiffness: 320, damping: 22 },
                            x: { duration: h.duration, repeat: Infinity, ease: "easeInOut" },
                            y: { duration: h.duration * 1.12, repeat: Infinity, ease: "easeInOut" },
                            rotate: { duration: h.duration * 1.35, repeat: Infinity, ease: "easeInOut" },
                        }}
                        className="pointer-events-auto absolute z-[5]"
                        style={{ left: h.left, top: h.top }}
                        onMouseEnter={() => setHoveredId(h.id)}
                        onMouseLeave={() => setHoveredId(null)}
                    >
                        <motion.button
                            type="button"
                            onClick={() => handleHintClick(h)}
                            animate={{
                                borderRadius: [h.radiusA, h.radiusB, h.radiusA],
                            }}
                            transition={{
                                borderRadius: {
                                    duration: h.morphDuration,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                },
                            }}
                            style={{
                                borderRadius: h.radiusA,
                            }}
                            className={
                                "group relative overflow-hidden border text-left transition-all duration-300 backdrop-blur-xl " +
                                (h.isPrimary ? "px-6 py-3.5" : "px-5 py-2.5") +
                                " " +
                                (isBurst
                                    ? "border-[#2563EB] bg-gradient-to-br from-[#0A44CA] to-[#2563EB] text-white shadow-[0_18px_48px_rgba(37,99,235,0.42)]"
                                    : isListeningMatch
                                      ? "border-[#2563EB]/60 bg-white/95 text-[#0A44CA] shadow-[0_16px_46px_rgba(37,99,235,0.28)] ring-2 ring-[#2563EB]/30"
                                      : isHighlighted
                                        ? "border-[#2563EB]/45 bg-white/95 text-[#0A44CA] shadow-[0_14px_40px_rgba(10,68,202,0.2)] ring-1 ring-[#2563EB]/25"
                                        : isHovered
                                          ? "border-[#0A44CA]/30 bg-white/95 text-[#0A44CA] shadow-[0_16px_44px_rgba(10,68,202,0.2)]"
                                          : "border-[#0A44CA]/15 bg-white/82 text-[#0A44CA] shadow-[0_12px_36px_rgba(10,68,202,0.11)]")
                            }
                        >
                            {/* Nordic glass top highlight */}
                            <span
                                className={
                                    "pointer-events-none absolute inset-x-3 top-0 h-[1.5px] rounded-full transition-opacity " +
                                    (isBurst
                                        ? "bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-100"
                                        : "bg-gradient-to-r from-transparent via-white to-transparent opacity-80 group-hover:opacity-100")
                                }
                            />

                            {/* Soft aura shimmer on hover or voice anticipation */}
                            <span
                                className={
                                    "pointer-events-none absolute -inset-2 -z-10 rounded-full bg-gradient-to-tr from-[#2563EB]/15 via-[#60A5FA]/10 to-transparent blur-xl transition-opacity duration-300 " +
                                    (isHovered || isListeningMatch || isBurst ? "opacity-100" : "opacity-0")
                                }
                            />

                            <span className="relative flex items-center gap-2.5">
                                <span
                                    className={
                                        "h-2 w-2 shrink-0 rounded-full transition-transform duration-300 " +
                                        (isBurst
                                            ? "scale-125 bg-white shadow-[0_0_10px_#fff]"
                                            : isListeningMatch
                                              ? "scale-125 bg-[#2563EB] shadow-[0_0_12px_rgba(37,99,235,0.85)]"
                                              : isHighlighted
                                                ? "bg-[#2563EB]"
                                                : "bg-[#0A44CA]/45 group-hover:scale-110 group-hover:bg-[#2563EB]")
                                    }
                                />
                                <span
                                    className={
                                        "font-serif tracking-tight transition-colors " +
                                        (h.isPrimary ? "text-[17.5px]" : "text-[15.5px]") +
                                        " " +
                                        (isBurst ? "font-semibold text-white" : "font-medium text-[#0A44CA]")
                                    }
                                >
                                    {h.label}
                                </span>
                            </span>
                        </motion.button>
                    </motion.div>
                );
            })}
        </div>
    );
}
