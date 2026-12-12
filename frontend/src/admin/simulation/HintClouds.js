import { motion } from "framer-motion";
import { useMemo } from "react";

function seeded(i) {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
}

/**
 * Floating hints on elliptical orbits with pulse on active.
 */
export default function HintClouds({ hints = [], title = "", activeId = null }) {
    const layout = useMemo(() => {
        const cx = 50;
        const cy = 48;
        return hints.map((h, i) => {
            const angle = (i / Math.max(hints.length, 1)) * Math.PI * 2;
            const rx = 28 + seeded(i + 3) * 8;
            const ry = 18 + seeded(i + 7) * 6;
            const duration = 12 + seeded(i + 11) * 6;
            return {
                ...h,
                angle,
                rx,
                ry,
                duration,
                delay: seeded(i + 5) * 0.5,
            };
        });
    }, [hints]);

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {title ? (
                <motion.p
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute left-1/2 top-20 z-10 -translate-x-1/2 font-serif text-2xl font-medium tracking-tight text-[#0A44CA]/80"
                >
                    {title}
                </motion.p>
            ) : null}

            {layout.map((h) => {
                const isActive = h.id === activeId;
                return (
                    <motion.div
                        key={h.id}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{
                            opacity: 1,
                            scale: isActive ? [1, 1.08, 1] : 1,
                            x: [
                                Math.cos(h.angle) * h.rx + "%",
                                Math.cos(h.angle + 0.4) * h.rx + "%",
                                Math.cos(h.angle + 0.8) * h.rx + "%",
                                Math.cos(h.angle + 1.2) * h.rx + "%",
                                Math.cos(h.angle) * h.rx + "%",
                            ],
                            y: [
                                Math.sin(h.angle) * h.ry + "%",
                                Math.sin(h.angle + 0.4) * h.ry + "%",
                                Math.sin(h.angle + 0.8) * h.ry + "%",
                                Math.sin(h.angle + 1.2) * h.ry + "%",
                                Math.sin(h.angle) * h.ry + "%",
                            ],
                        }}
                        transition={{
                            opacity: { duration: 0.4, delay: h.delay },
                            scale: isActive
                                ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
                                : { duration: 0.4 },
                            x: { duration: h.duration, repeat: Infinity, ease: "linear" },
                            y: { duration: h.duration, repeat: Infinity, ease: "linear" },
                        }}
                        className="absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2"
                    >
                        <div
                            className={`rounded-full border px-5 py-3 shadow-lg backdrop-blur-md transition-all ${
                                isActive
                                    ? "border-[#0A44CA] bg-[#0A44CA] text-white shadow-[0_0_24px_rgba(10,68,202,0.45)]"
                                    : "border-[#0A44CA]/15 bg-white/90 text-[#0A44CA] shadow-[0_12px_40px_rgba(10,68,202,0.12)]"
                            }`}
                        >
                            <span className="font-serif text-[16px] font-medium tracking-tight">{h.label}</span>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
