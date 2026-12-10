import { motion } from "framer-motion";
import { useMemo } from "react";

function seeded(i) {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

/**
 * Floating hint "clouds" with chaotic drift.
 */
export default function HintClouds({ hints = [], title = "" }) {
    const layout = useMemo(() => {
        return hints.map((h, i) => {
            const r1 = seeded(i + 1);
            const r2 = seeded(i + 17);
            const r3 = seeded(i + 33);
            // Keep away from center orb (~middle of screen)
            const side = i % 2 === 0 ? -1 : 1;
            const left = 8 + r1 * 28 + (side > 0 ? 52 : 0);
            const top = 12 + r2 * 68;
            return {
                ...h,
                left: `${Math.min(Math.max(left, 4), 78)}%`,
                top: `${Math.min(Math.max(top, 8), 82)}%`,
                duration: 7 + r3 * 6,
                delay: r1 * 0.4,
                rotate: (r2 - 0.5) * 8,
            };
        });
    }, [hints]);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {title ? (
                <motion.p
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute left-1/2 top-8 z-10 -translate-x-1/2 font-serif text-2xl font-medium tracking-tight text-[#0A44CA]/title}"
                >
                    {title}
                </motion.p>
            ) : null}

            {layout.map((h) => (
                <motion.div
                    key={h.id}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                        x: [0, 18, -12, 8, 0],
                        y: [0, -14, 10, -6, 0],
                        rotate: [h.rotate, h.rotate + 3, h.rotate - 2, h.rotate],
                    }}
                    transition={{
                        opacity: { duration: 0.5, delay: h.delay },
                        scale: { duration: 0.55, delay: h.delay },
                        x: { duration: h.duration, repeat: Infinity, ease: "easeInOut" },
                        y: { duration: h.duration * 1.1, repeat: Infinity, ease: "easeInOut" },
                        rotate: { duration: h.duration * 1.3, repeat: Infinity, ease: "easeInOut" },
                    }}
                    className="absolute z-[5]"
                    style={{ left: h.left, top: h.top }}
                >
                    <div className="rounded-full border border-[#0A44CA]/12 bg-white/90 px-5 py-3 shadow-[0_12px_40px_rgba(10,68,202,0.12)] backdrop-blur-md">
                        <span className="font-serif text-[17px] font-medium tracking-tight text-[#0A44CA]">{h.label}</span>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
