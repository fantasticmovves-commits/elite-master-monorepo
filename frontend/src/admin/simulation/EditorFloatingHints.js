import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

/**
 * Chaotically floating hint bubbles on the right side of the voice orb.
 * Reacts subtly to voice level (`level`).
 */
export default function EditorFloatingHints({ hints = [], level = 0, onTrigger }) {
    if (!hints.length) return null;

    const voiceBoost = Math.min(1, Math.max(0, level || 0));

    return (
        <div className="pointer-events-none fixed bottom-16 right-4 top-28 z-30 flex flex-wrap content-center justify-end gap-2.5 overflow-hidden p-2 md:left-[62%]">
            {hints.map((hint, idx) => {
                const driftX = (((idx % 3) - 1) * 14) * (1 + voiceBoost * 0.45);
                const driftY = ((idx % 2 === 0 ? -1 : 1) * (10 + (idx % 4) * 4)) * (1 + voiceBoost * 0.45);
                const tilt = ((idx % 5) - 2) * 2.5;
                const duration = 3.4 + (idx % 4) * 0.65;

                return (
                    <motion.button
                        key={hint.id}
                        type="button"
                        onClick={() => onTrigger?.(hint)}
                        initial={{ opacity: 0, x: 36, y: 12, scale: 0.9 }}
                        animate={{
                            opacity: 1,
                            x: [0, driftX, -driftX * 0.6, 0],
                            y: [0, driftY, -driftY * 0.75, 0],
                            rotate: [0, tilt, -tilt * 0.7, 0],
                            scale: [1, 1.03 + voiceBoost * 0.03, 0.985, 1],
                        }}
                        exit={{ opacity: 0, x: 24, scale: 0.9 }}
                        transition={{
                            opacity: { duration: 0.3, delay: Math.min(idx * 0.03, 0.35) },
                            x: { duration, repeat: Infinity, ease: "easeInOut", delay: idx * 0.14 },
                            y: { duration: duration * 1.15, repeat: Infinity, ease: "easeInOut", delay: idx * 0.2 },
                            rotate: { duration: duration * 1.3, repeat: Infinity, ease: "easeInOut", delay: idx * 0.1 },
                            scale: { duration: duration * 0.95, repeat: Infinity, ease: "easeInOut" },
                        }}
                        whileHover={{ scale: 1.06, x: -4 }}
                        className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#0A44CA]/20 bg-white/95 px-3.5 py-2 text-left text-[12px] font-semibold text-[#0A44CA] shadow-[0_12px_28px_rgba(10,68,202,0.13)] backdrop-blur-md transition hover:border-[#0A44CA]/45 hover:bg-white"
                    >
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                        <span>{hint.label}</span>
                    </motion.button>
                );
            })}
        </div>
    );
}
