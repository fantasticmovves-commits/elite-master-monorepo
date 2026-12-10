import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Cinematic "hand with quill" writing desk.
 * Text appears as if dictated; hand animates while `busy` (voice activity / typing).
 */
export default function WritingDesk({ text = "", busy = false, onClose }) {
    const [nudge, setNudge] = useState(0);

    useEffect(() => {
        if (!busy) return undefined;
        const id = setInterval(() => setNudge((n) => n + 1), 180);
        return () => clearInterval(id);
    }, [busy]);

    const handX = 40 + (nudge % 7) * 6 + (text.length % 5) * 4;
    const handY = 20 + Math.sin(nudge / 2) * 4;

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="absolute inset-x-4 bottom-6 top-[18%] z-20 mx-auto flex max-w-3xl flex-col rounded-3xl border border-[#0A44CA]/10 bg-[#FFFEF8] shadow-[0_24px_80px_rgba(10,68,202,0.14)] md:inset-x-auto"
        >
            <div className="flex items-center justify-between border-b border-[#0A44CA]/08 px-6 py-4">
                <p className="font-serif text-xl text-[#0A44CA]">Рукопис під диктовку</p>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#0A44CA]/20 px-4 py-1.5 text-[13px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                >
                    Закрити
                </button>
            </div>

            <div className="relative flex-1 overflow-hidden px-6 py-5">
                {/* Paper lines */}
                <div
                    className="absolute inset-0 opacity-40"
                    style={{
                        backgroundImage: "repeating-linear-gradient(transparent, transparent 31px, rgba(10,68,202,0.08) 31px, rgba(10,68,202,0.08) 32px)",
                        backgroundPosition: "0 12px",
                    }}
                />

                <p
                    className="relative z-[1] min-h-[200px] whitespace-pre-wrap font-serif text-[22px] leading-8 tracking-wide text-[#1a1a1a]"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                    {text || <span className="text-[#0A44CA]/40">Почніть говорити…</span>}
                    {busy ? <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#0A44CA]" /> : null}
                </p>

                {/* Ink pot */}
                <div className="absolute bottom-6 left-8 z-[2]">
                    <div className="h-14 w-10 rounded-b-xl rounded-t-md bg-gradient-to-b from-[#1e293b] to-[#0f172a] shadow-lg">
                        <div className="mx-auto mt-1 h-2 w-6 rounded-full bg-[#334155]" />
                        <div className="mx-auto mt-2 h-6 w-5 rounded-sm bg-[#0A44CA]/80" />
                    </div>
                    <p className="mt-1 text-center text-[10px] uppercase tracking-wider text-[#0A44CA]/50">чорнило</p>
                </div>

                {/* Hand + quill */}
                <motion.div
                    className="pointer-events-none absolute z-[3]"
                    animate={{
                        left: `calc(18% + ${handX}px)`,
                        top: `calc(30% + ${handY}px)`,
                        rotate: busy ? [-8, -12, -6, -10] : -10,
                    }}
                    transition={{ duration: busy ? 0.35 : 0.8, ease: "easeInOut" }}
                    style={{ width: 120, height: 120 }}
                >
                    <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
                        {/* Quill */}
                        <path d="M72 18 L88 8 L92 22 L78 28 Z" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1" />
                        <path d="M78 28 L48 78" stroke="#78716c" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M48 78 L44 86" stroke="#0A44CA" strokeWidth="2" strokeLinecap="round" />
                        {/* Hand simplified */}
                        <ellipse cx="38" cy="92" rx="16" ry="12" fill="#f5d0b5" />
                        <path d="M28 88 Q22 78 30 72 Q38 70 40 78" fill="#f5d0b5" stroke="#e8b896" strokeWidth="1" />
                        <path d="M42 78 Q48 68 54 74 Q52 84 44 86" fill="#f5d0b5" stroke="#e8b896" strokeWidth="1" />
                    </svg>
                </motion.div>
            </div>

            <div className="border-t border-[#0A44CA]/08 px-6 py-3 text-[12.5px] text-[#0A44CA]/70">
                Команди: «стерти слово» · «стерти речення» · «очистити все» · «готово» · «назад»
            </div>
        </motion.div>
    );
}
