import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";

/**
 * Chaotically floating hint bubbles on the right side of the voice orb.
 * Remains visible in both half-screen and fullscreen editor modes without overlapping the text area.
 */
export default function EditorFloatingHints({
    hints = [],
    highlightedIds = [],
    isFullscreen = false,
    level = 0,
    onTrigger,
}) {
    if (!hints.length) return null;

    const voiceBoost = Math.min(1, Math.max(0, level || 0));
    const highlightSet = new Set(highlightedIds || []);

    return (
        <div
            className={
                "pointer-events-none fixed right-3 z-50 flex flex-wrap content-start justify-end gap-2 overflow-y-auto p-2 " +
                (isFullscreen
                    ? "bottom-24 top-[6.6rem] w-[21.5rem] max-w-[36vw]"
                    : "bottom-16 top-28 md:left-[62%]")
            }
        >
            {hints.map((hint, idx) => {
                const isHighlighted = highlightSet.has(hint.id);
                const driftX = (((idx % 3) - 1) * 10) * (1 + voiceBoost * 0.4);
                const driftY = ((idx % 2 === 0 ? -1 : 1) * (7 + (idx % 4) * 3)) * (1 + voiceBoost * 0.4);
                const tilt = ((idx % 5) - 2) * 2;
                const duration = 3.5 + (idx % 4) * 0.65;

                return (
                    <motion.button
                        key={hint.id}
                        type="button"
                        onClick={() => onTrigger?.(hint)}
                        initial={{ opacity: 0, x: 32, y: 10, scale: 0.92 }}
                        animate={{
                            opacity: 1,
                            x: isHighlighted ? [0, -5, 0] : [0, driftX, -driftX * 0.6, 0],
                            y: isHighlighted ? [0, -2, 0] : [0, driftY, -driftY * 0.75, 0],
                            rotate: isHighlighted ? 0 : [0, tilt, -tilt * 0.7, 0],
                            scale: isHighlighted ? [1.05, 1.1, 1.05] : [1, 1.025 + voiceBoost * 0.025, 0.985, 1],
                        }}
                        exit={{ opacity: 0, x: 24, scale: 0.9 }}
                        transition={{
                            opacity: { duration: 0.28, delay: Math.min(idx * 0.025, 0.3) },
                            x: { duration: isHighlighted ? 1.4 : duration, repeat: Infinity, ease: "easeInOut", delay: idx * 0.12 },
                            y: { duration: isHighlighted ? 1.4 : duration * 1.15, repeat: Infinity, ease: "easeInOut", delay: idx * 0.18 },
                            rotate: { duration: duration * 1.3, repeat: Infinity, ease: "easeInOut", delay: idx * 0.1 },
                            scale: { duration: isHighlighted ? 1.4 : duration * 0.95, repeat: Infinity, ease: "easeInOut" },
                        }}
                        whileHover={{ scale: 1.07, x: -3 }}
                        className={
                            "pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-left text-[11.5px] font-semibold backdrop-blur-md transition " +
                            (isHighlighted
                                ? "z-20 border-2 border-[#0A44CA] bg-gradient-to-r from-[#0A44CA] to-[#2563EB] text-white shadow-[0_14px_34px_rgba(10,68,202,0.38)] ring-4 ring-[#38BDF8]/35"
                                : "border border-[#0A44CA]/20 bg-white/95 text-[#0A44CA] shadow-[0_10px_24px_rgba(10,68,202,0.12)] hover:border-[#0A44CA]/45 hover:bg-white")
                        }
                    >
                        {isHighlighted ? (
                            <Wand2 className="h-3.5 w-3.5 shrink-0 text-[#FDE047]" />
                        ) : (
                            <Sparkles className="h-3 w-3 shrink-0 text-[#2563EB]" />
                        )}
                        <span>{hint.label}</span>
                        {isHighlighted ? (
                            <span className="ml-0.5 rounded-full bg-white/20 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-white">
                                далі
                            </span>
                        ) : null}
                    </motion.button>
                );
            })}
        </div>
    );
}
