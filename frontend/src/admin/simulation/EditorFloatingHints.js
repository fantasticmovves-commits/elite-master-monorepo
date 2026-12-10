import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

/**
 * Floating editing hint bubbles on the right side of the simulation screen.
 */
export default function EditorFloatingHints({ hints = [], onTrigger }) {
    if (!hints.length) return null;

    return (
        <div className="pointer-events-none fixed right-5 top-28 z-30 flex max-h-[74vh] max-w-[250px] flex-col items-end gap-2 overflow-y-auto pr-1">
            {hints.map((hint, idx) => (
                <motion.button
                    key={hint.id}
                    type="button"
                    onClick={() => onTrigger?.(hint)}
                    initial={{ opacity: 0, x: 32, y: -8, scale: 0.92 }}
                    animate={{
                        opacity: 1,
                        x: 0,
                        y: [0, idx % 2 === 0 ? -4 : 4, 0],
                        scale: 1,
                    }}
                    exit={{ opacity: 0, x: 24, scale: 0.92 }}
                    transition={{
                        opacity: { duration: 0.28, delay: Math.min(idx * 0.035, 0.4) },
                        x: { duration: 0.34, delay: Math.min(idx * 0.035, 0.4), ease: [0.22, 1, 0.36, 1] },
                        y: {
                            duration: 3.2 + (idx % 3) * 0.45,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: idx * 0.15,
                        },
                    }}
                    whileHover={{ scale: 1.03, x: -3 }}
                    className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#0A44CA]/20 bg-white/92 px-3.5 py-2 text-left text-[12px] font-semibold text-[#0A44CA] shadow-[0_10px_28px_rgba(10,68,202,0.12)] backdrop-blur-md transition hover:border-[#0A44CA]/45 hover:bg-white"
                >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                    <span>{hint.label}</span>
                </motion.button>
            ))}
        </div>
    );
}
