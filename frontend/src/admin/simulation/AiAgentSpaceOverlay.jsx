import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    Bot,
    Check,
    CheckCircle2,
    Cpu,
    FileCode2,
    Loader2,
    RefreshCw,
    Send,
    Sparkles,
    Trash2,
    X,
    XCircle,
} from "lucide-react";

const DANCE_STYLES = [
    { id: "moonwalk", label: "Moonwalk Glide" },
    { id: "robot_wave", label: "Cyber Wave" },
    { id: "house_groove", label: "L.U.N.O.S. Groove" },
    { id: "zero_g", label: "Zero-G Spin" },
];

const CODE_TOKENS = [
    "010110",
    "101001",
    "0x7FA9",
    "NEURAL",
    "SYNAPSE",
    "LUNOS",
    "CLAUDE",
    "001101",
    "PATCH",
    "ASYNC",
    "110010",
    "DOM",
    "SEO",
    "API",
    "011100",
    "FLOW",
];

function CodeStreamHumanoid({ phase, danceStyle, level = 0 }) {
    const canvasRef = useRef(null);

    // Live matrix/digital-code + neural particle canvas rendered inside the humanoid silhouette
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let rafId = null;
        const width = 260;
        const height = 430;
        canvas.width = width;
        canvas.height = height;

        const cols = 22;
        const colW = width / cols;
        const drops = Array.from({ length: cols }, (_, i) => ({
            y: (i * 37) % height,
            speed: 1.1 + (i % 5) * 0.35,
            tokenOffset: i * 3,
        }));

        const particles = Array.from({ length: 46 }, (_, i) => ({
            x: (i * 53) % width,
            y: (i * 89) % height,
            r: 0.9 + (i % 3) * 0.65,
            vx: ((i % 7) - 3) * 0.14,
            vy: -0.25 - (i % 4) * 0.12,
            alpha: 0.35 + (i % 5) * 0.12,
        }));

        let tick = 0;
        const render = () => {
            tick += 1;
            ctx.clearRect(0, 0, width, height);

            // Deep translucent neural aura base
            const bodyGrad = ctx.createLinearGradient(0, 15, 0, height);
            bodyGrad.addColorStop(0, "rgba(14, 165, 233, 0.36)");
            bodyGrad.addColorStop(0.25, "rgba(10, 68, 202, 0.32)");
            bodyGrad.addColorStop(0.7, "rgba(37, 99, 235, 0.28)");
            bodyGrad.addColorStop(1, "rgba(6, 182, 212, 0.22)");
            ctx.fillStyle = bodyGrad;
            ctx.fillRect(0, 0, width, height);

            // Flowing digital code & words across body silhouette
            ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.textAlign = "center";

            const speedBoost = phase === "thinking" ? 1.85 : phase === "confirming" ? 1.4 : 1.0;

            for (let i = 0; i < cols; i++) {
                const d = drops[i];
                const x = i * colW + colW * 0.5;
                const token = CODE_TOKENS[(d.tokenOffset + Math.floor(d.y / 28)) % CODE_TOKENS.length];

                // Draw vertical trail of digits/words
                for (let k = 0; k < 4; k++) {
                    const yy = (d.y - k * 24 + height) % height;
                    const charOrWord = k === 0 ? token : k % 2 === 1 ? "01" : "10";
                    ctx.fillStyle =
                        k === 0
                            ? "rgba(186, 230, 253, 0.96)"
                            : `rgba(56, 189, 248, ${Math.max(0.18, 0.72 - k * 0.18)})`;
                    ctx.fillText(charOrWord, x, yy);
                }

                d.y += d.speed * speedBoost;
                if (d.y > height + 24) {
                    d.y = -12;
                    d.tokenOffset += 1;
                }
            }

            // Floating synaptic star-dust particles inside the silhouette (inspired by reference image)
            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy * speedBoost;
                if (p.y < 0) p.y = height;
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
                ctx.fill();
            }

            // Luminous brain core inside the head (center ~ x:130, y:46)
            const pulse = 1 + Math.sin(tick * 0.09) * 0.16 + level * 0.25;
            const brainGlow = ctx.createRadialGradient(130, 44, 2, 130, 44, 34 * pulse);
            brainGlow.addColorStop(0, "rgba(255, 255, 255, 0.98)");
            brainGlow.addColorStop(0.28, "rgba(56, 189, 248, 0.92)");
            brainGlow.addColorStop(0.65, "rgba(10, 68, 202, 0.45)");
            brainGlow.addColorStop(1, "rgba(10, 68, 202, 0)");
            ctx.fillStyle = brainGlow;
            ctx.beginPath();
            ctx.arc(130, 44, 34 * pulse, 0, Math.PI * 2);
            ctx.fill();

            // Chest neural core
            const chestGlow = ctx.createRadialGradient(130, 148, 2, 130, 148, 26 * pulse);
            chestGlow.addColorStop(0, "rgba(186, 230, 253, 0.85)");
            chestGlow.addColorStop(0.5, "rgba(14, 165, 233, 0.32)");
            chestGlow.addColorStop(1, "rgba(14, 165, 233, 0)");
            ctx.fillStyle = chestGlow;
            ctx.beginPath();
            ctx.arc(130, 148, 26 * pulse, 0, Math.PI * 2);
            ctx.fill();

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [phase, level]);

    // Kinematic joint animations per phase & dance style
    const isThinking = phase === "thinking";
    const isConfirming = phase === "confirming";
    const isEntering = phase === "entering";

    const leftArmAnim = useMemo(() => {
        if (isThinking) {
            // Hand raised near chin in thoughtful pose
            return { rotate: [26, 32, 26] };
        }
        if (isConfirming) {
            // Open welcoming/presenting gesture toward diff card
            return { rotate: [42, 54, 42] };
        }
        if (danceStyle === "robot_wave") {
            return { rotate: [-18, 48, -12, 36, -18] };
        }
        if (danceStyle === "zero_g") {
            return { rotate: [-28, 34, -28] };
        }
        return { rotate: [-16, 22, -16] };
    }, [isThinking, isConfirming, danceStyle]);

    const rightArmAnim = useMemo(() => {
        if (isThinking) {
            return { rotate: [-10, 12, -10] };
        }
        if (isConfirming) {
            return { rotate: [-48, -62, -48] };
        }
        if (danceStyle === "robot_wave") {
            return { rotate: [36, -24, 46, -14, 36] };
        }
        if (danceStyle === "zero_g") {
            return { rotate: [28, -34, 28] };
        }
        return { rotate: [20, -18, 20] };
    }, [isThinking, isConfirming, danceStyle]);

    const leftLegAnim = useMemo(() => {
        if (isConfirming) return { rotate: [-3, -5, -3] };
        if (danceStyle === "moonwalk" || isEntering || isThinking) {
            return { rotate: [-18, 20, -18] };
        }
        if (danceStyle === "house_groove") {
            return { rotate: [-12, 14, -12] };
        }
        return { rotate: [-8, 10, -8] };
    }, [isConfirming, danceStyle, isEntering, isThinking]);

    const rightLegAnim = useMemo(() => {
        if (isConfirming) return { rotate: [3, 5, 3] };
        if (danceStyle === "moonwalk" || isEntering || isThinking) {
            return { rotate: [20, -18, 20] };
        }
        if (danceStyle === "house_groove") {
            return { rotate: [14, -12, 14] };
        }
        return { rotate: [10, -8, 10] };
    }, [isConfirming, danceStyle, isEntering, isThinking]);

    return (
        <div className="relative h-[430px] w-[260px] select-none">
            {/* Radiating synaptic rays around the head (matching reference artwork) */}
            <svg
                viewBox="0 0 260 430"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
                <defs>
                    <clipPath id="lunos-humanoid-clip">
                        {/* Head & neck */}
                        <ellipse cx="130" cy="44" rx="25" ry="30" />
                        <path d="M119 70 L141 70 L144 92 L116 92 Z" />
                        {/* Shoulders & Torso */}
                        <path d="M88 104 Q130 86 172 104 L164 218 Q130 226 96 218 Z" />
                        {/* Left Arm */}
                        <path d="M86 106 Q72 152 66 206 Q65 216 74 217 Q82 217 85 206 L96 124 Z" />
                        {/* Right Arm */}
                        <path d="M174 106 Q188 152 194 206 Q195 216 186 217 Q178 217 175 206 L164 124 Z" />
                        {/* Left Leg */}
                        <path d="M99 216 L124 216 L120 398 Q114 408 103 406 Q95 404 97 394 Z" />
                        {/* Right Leg */}
                        <path d="M136 216 L161 216 L163 394 Q165 404 157 406 Q146 408 140 398 Z" />
                    </clipPath>

                    <filter id="lunos-neon-glow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="3.2" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Synaptic rays shooting out from the head like in the photo */}
                <g stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.1">
                    <line x1="130" y1="14" x2="130" y2="-6" />
                    <line x1="112" y1="18" x2="96" y2="1" />
                    <line x1="148" y1="18" x2="164" y2="1" />
                    <line x1="102" y1="32" x2="80" y2="23" />
                    <line x1="158" y1="32" x2="180" y2="23" />
                    <line x1="103" y1="48" x2="82" y2="52" />
                    <line x1="157" y1="48" x2="178" y2="52" />
                </g>
                <g fill="#7DD3FC">
                    <circle cx="130" cy="-6" r="2.2" />
                    <circle cx="96" cy="1" r="2" />
                    <circle cx="164" cy="1" r="2" />
                    <circle cx="80" cy="23" r="1.9" />
                    <circle cx="180" cy="23" r="1.9" />
                    <circle cx="82" cy="52" r="1.7" />
                    <circle cx="178" cy="52" r="1.7" />
                </g>

                {/* Holographic energy contour outline (no solid skin/clothes, pure energy shell) */}
                <g
                    fill="none"
                    stroke="#38BDF8"
                    strokeOpacity="0.72"
                    strokeWidth="1.45"
                    filter="url(#lunos-neon-glow)"
                >
                    <ellipse cx="130" cy="44" rx="25" ry="30" />
                    <path d="M88 104 Q130 86 172 104 L164 218 Q130 226 96 218 Z" />
                    <motion.path
                        d="M86 106 Q72 152 66 206 Q65 216 74 217 Q82 217 85 206 L96 124 Z"
                        style={{ transformOrigin: "88px 108px" }}
                        animate={leftArmAnim}
                        transition={{ duration: isThinking ? 1.8 : 0.95, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.path
                        d="M174 106 Q188 152 194 206 Q195 216 186 217 Q178 217 175 206 L164 124 Z"
                        style={{ transformOrigin: "172px 108px" }}
                        animate={rightArmAnim}
                        transition={{ duration: isThinking ? 1.8 : 0.95, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.path
                        d="M99 216 L124 216 L120 398 Q114 408 103 406 Q95 404 97 394 Z"
                        style={{ transformOrigin: "111px 216px" }}
                        animate={leftLegAnim}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <motion.path
                        d="M136 216 L161 216 L163 394 Q165 404 157 406 Q146 408 140 398 Z"
                        style={{ transformOrigin: "149px 216px" }}
                        animate={rightLegAnim}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                    />
                </g>

                {/* Confirmation holographic aura rings around agent */}
                {isConfirming ? (
                    <g fill="none" stroke="#0EA5E9" strokeOpacity="0.65" strokeDasharray="5 5">
                        <motion.ellipse
                            cx="130"
                            cy="215"
                            rx="96"
                            ry="22"
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                            style={{ transformOrigin: "130px 215px" }}
                        />
                        <motion.ellipse
                            cx="130"
                            cy="412"
                            rx="74"
                            ry="14"
                            animate={{ scale: [0.95, 1.08, 0.95] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                            style={{ transformOrigin: "130px 412px" }}
                        />
                    </g>
                ) : null}
            </svg>

            {/* Clipped Live Code & Neural Particle Body */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: "url(#lunos-humanoid-clip)" }}
            >
                <canvas ref={canvasRef} className="h-full w-full" />
            </div>

            {/* Ground holographic shadow */}
            <motion.div
                animate={{
                    scaleX: isThinking ? [0.85, 1.15, 0.85] : [0.92, 1.06, 0.92],
                    opacity: [0.35, 0.58, 0.35],
                }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute bottom-1 left-1/2 h-4 w-36 -translate-x-1/2 rounded-full bg-[#0A44CA]/30 blur-md"
            />
        </div>
    );
}

export default function AiAgentSpaceOverlay({
    open,
    phase = "idle", // "entering" | "idle" | "thinking" | "confirming" | "applied"
    promptText = "",
    onPromptChange,
    onSendPrompt,
    onConfirmChanges,
    onRejectChanges,
    onClose,
    thoughtClouds = [],
    agentResponseText = "",
    proposedChanges = [],
    applyingChanges = false,
    danceStyleIndex = 0,
    onCycleDanceStyle,
    voiceLevel = 0,
    listening = false,
}) {
    const [danceIdx, setDanceIdx] = useState(danceStyleIndex);
    const activeDance = DANCE_STYLES[danceIdx % DANCE_STYLES.length];

    useEffect(() => {
        setDanceIdx(danceStyleIndex);
    }, [danceStyleIndex]);

    // Auto-switch dance styles periodically while entering or grooving
    useEffect(() => {
        if (!open) return;
        if (phase !== "entering" && phase !== "idle") return;
        const timer = setInterval(() => {
            setDanceIdx((prev) => (prev + 1) % DANCE_STYLES.length);
        }, 3600);
        return () => clearInterval(timer);
    }, [open, phase]);

    if (!open) return null;

    // Position & movement of the humanoid agent from right side toward the center orb (stopping before it)
    const agentXAnimation =
        phase === "thinking"
            ? [0, -34, 24, -18, 0] // Pacing back and forth while thinking
            : phase === "confirming"
              ? -12
              : 0;

    const agentYAnimation =
        phase === "confirming"
            ? [-4, -14, -4] // Dramatic levitating confirmation hover
            : activeDance.id === "zero_g"
              ? [-6, -18, -6]
              : [0, -7, 0];

    const agentRotateAnimation =
        phase === "thinking"
            ? [-2, 3, -3, 2, -2]
            : phase === "confirming"
              ? [0, -2, 2, 0]
              : activeDance.id === "house_groove"
                ? [-4, 4, -4]
                : [-2, 2, -2];

    return (
        <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden">
            {/* 1. Screen-wide Neural Thought Clouds (distinct design from navigation clouds) */}
            <AnimatePresence>
                {phase === "thinking" &&
                    thoughtClouds.map((cloud, idx) => (
                        <motion.div
                            key={cloud.id || idx}
                            initial={{ opacity: 0, scale: 0.72, y: 18 }}
                            animate={{
                                opacity: [0.85, 1, 0.88],
                                scale: [0.96, 1.03, 0.98],
                                x: [0, idx % 2 === 0 ? 16 : -16, 0],
                                y: [0, idx % 3 === 0 ? -14 : 12, 0],
                            }}
                            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.35 } }}
                            transition={{
                                opacity: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                                scale: { duration: 2.6, repeat: Infinity, ease: "easeInOut" },
                                x: { duration: 4.4 + idx * 0.4, repeat: Infinity, ease: "easeInOut" },
                                y: { duration: 3.8 + idx * 0.35, repeat: Infinity, ease: "easeInOut" },
                            }}
                            style={{
                                left: cloud.left,
                                top: cloud.top,
                            }}
                            className="pointer-events-none fixed z-[125] max-w-[270px] rounded-2xl border border-cyan-400/45 bg-[#061539]/90 px-3.5 py-2.5 text-cyan-100 shadow-[0_12px_34px_rgba(6,182,212,0.28)] backdrop-blur-md"
                        >
                            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                                <Cpu className="h-3 w-3 animate-pulse text-cyan-400" />
                                <span>{cloud.tag || "NEURAL THOUGHT"}</span>
                            </div>
                            <p className="font-mono text-[11.5px] leading-snug text-sky-100/95">
                                {cloud.text}
                            </p>
                        </motion.div>
                    ))}
            </AnimatePresence>

            {/* 2. Floating L.U.N.O.S. SPACE Chat Window (non-static, drifts gently like HintClouds) */}
            <motion.div
                initial={{ opacity: 0, x: -45, y: 16, scale: 0.94 }}
                animate={{
                    opacity: 1,
                    x: [0, 7, -5, 4, 0],
                    y: [0, -9, 5, -6, 0],
                    scale: 1,
                }}
                exit={{ opacity: 0, x: -30, scale: 0.95 }}
                transition={{
                    opacity: { duration: 0.45 },
                    scale: { duration: 0.45 },
                    x: { duration: 7.5, repeat: Infinity, ease: "easeInOut" },
                    y: { duration: 6.2, repeat: Infinity, ease: "easeInOut" },
                }}
                className="pointer-events-auto fixed left-4 top-28 z-[135] w-[min(390px,calc(100vw-32px))] rounded-[26px] border border-[#0A44CA]/20 bg-white/92 p-4 text-[#0A44CA] shadow-[0_18px_48px_rgba(10,68,202,0.16)] backdrop-blur-xl md:left-7"
            >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#0A44CA] to-cyan-500 text-white shadow-sm">
                            <Bot className="h-4 w-4" />
                        </span>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[12.5px] font-extrabold tracking-wide text-[#0A44CA]">
                                    CLAUDE · NEURAL AGENT
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-700">
                                    {phase === "thinking"
                                        ? "Думаю…"
                                        : phase === "confirming"
                                          ? "Чекаю підтвердження"
                                          : listening
                                            ? "Слухаю голос"
                                            : "Готовий"}
                                </span>
                            </div>
                            <p className="text-[10.5px] text-[#0A44CA]/55">
                                Диктуйте завдання голосом або введіть текстом
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-1.5 text-[#0A44CA]/60 transition hover:bg-[#0A44CA]/10 hover:text-[#0A44CA]"
                        title="Закрити агента"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Voice-dictated prompt box */}
                <div className="relative">
                    <textarea
                        rows={3}
                        value={promptText}
                        onChange={(e) => onPromptChange?.(e.target.value)}
                        placeholder="Скажіть завдання для агента (наприклад: «створи статтю про ремонт пральних машин» або «зміни телефон на +380...»), потім скажіть «відіслати повідомлення»…"
                        className="w-full resize-none rounded-2xl border border-[#0A44CA]/15 bg-[#F6F9FF]/90 p-3 text-[12.5px] leading-relaxed text-[#0A44CA] placeholder-[#0A44CA]/40 outline-none transition focus:border-[#0A44CA] focus:bg-white"
                    />
                    {listening ? (
                        <span className="pointer-events-none absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-red-500" />
                            Запис голосу
                        </span>
                    ) : null}
                </div>

                {/* Action buttons */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => onPromptChange?.("")}
                            disabled={!promptText || phase === "thinking"}
                            className="inline-flex items-center gap-1 rounded-full border border-[#0A44CA]/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0A44CA]/75 hover:bg-[#0A44CA]/5 disabled:opacity-40"
                        >
                            <Trash2 className="h-3 w-3" />
                            Очистити
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setDanceIdx((prev) => (prev + 1) % DANCE_STYLES.length);
                                onCycleDanceStyle?.();
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-800 hover:bg-cyan-100/80"
                            title="Змінити стиль танцю агента"
                        >
                            <Sparkles className="h-3 w-3 text-cyan-600" />
                            {activeDance.label}
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => onSendPrompt?.()}
                        disabled={!String(promptText || "").trim() || phase === "thinking"}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0A44CA] to-[#2563EB] px-4 py-1.5 text-[12px] font-semibold text-white shadow-md shadow-[#0A44CA]/25 transition hover:opacity-95 disabled:opacity-45"
                    >
                        {phase === "thinking" ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Аналізую…
                            </>
                        ) : (
                            <>
                                <Send className="h-3.5 w-3.5" />
                                Відіслати
                            </>
                        )}
                    </button>
                </div>

                {/* Voice hints strip */}
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#0A44CA]/10 pt-2 text-[10.5px] text-[#0A44CA]/60">
                    <span className="rounded-md bg-[#0A44CA]/5 px-1.5 py-0.5">«відіслати повідомлення»</span>
                    <span className="rounded-md bg-[#0A44CA]/5 px-1.5 py-0.5">«підтвердити»</span>
                    <span className="rounded-md bg-[#0A44CA]/5 px-1.5 py-0.5">«відхилити»</span>
                </div>
            </motion.div>

            {/* 3. Confirmation & Proposed Changes Floating Card (appears when agent finishes thinking & asks confirmation) */}
            <AnimatePresence>
                {(phase === "confirming" || phase === "applied") && (
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.94 }}
                        animate={{
                            opacity: 1,
                            y: [0, -6, 0],
                            x: [0, -5, 5, 0],
                            scale: 1,
                        }}
                        exit={{ opacity: 0, y: 18, scale: 0.94 }}
                        transition={{
                            opacity: { duration: 0.35 },
                            scale: { duration: 0.35 },
                            y: { duration: 5.4, repeat: Infinity, ease: "easeInOut" },
                            x: { duration: 6.8, repeat: Infinity, ease: "easeInOut" },
                        }}
                        className="pointer-events-auto fixed bottom-20 left-4 z-[138] w-[min(440px,calc(100vw-32px))] rounded-[24px] border border-cyan-400/45 bg-[#071942]/94 p-4 text-white shadow-[0_20px_54px_rgba(10,68,202,0.38)] backdrop-blur-xl md:left-7"
                    >
                        <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <FileCode2 className="h-4 w-4 text-cyan-400" />
                                <span className="text-[12px] font-bold uppercase tracking-wider text-cyan-300">
                                    {phase === "applied"
                                        ? "Зміни успішно застосовано"
                                        : "Підтвердження дії та змін"}
                                </span>
                            </div>
                            {phase === "applied" ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : null}
                        </div>

                        {agentResponseText ? (
                            <p className="mb-2.5 text-[12.5px] leading-relaxed text-sky-100">
                                {agentResponseText}
                            </p>
                        ) : null}

                        {Array.isArray(proposedChanges) && proposedChanges.length > 0 ? (
                            <div className="mb-3 max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-cyan-400/20 bg-black/30 p-2.5 font-mono text-[11px]">
                                {proposedChanges.map((chg, idx) => (
                                    <div
                                        key={idx}
                                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
                                    >
                                        <div className="flex items-center justify-between gap-2 text-cyan-300">
                                            <span className="font-bold">{chg.target}</span>
                                            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9.5px] uppercase text-cyan-200">
                                                {chg.op || "UPDATE"}
                                            </span>
                                        </div>
                                        {chg.before ? (
                                            <p className="mt-0.5 truncate text-rose-300/90">- {chg.before}</p>
                                        ) : null}
                                        {chg.after ? (
                                            <p className="mt-0.5 line-clamp-2 text-emerald-300">+ {chg.after}</p>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        ) : null}

                        {phase === "confirming" ? (
                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => onRejectChanges?.()}
                                    disabled={applyingChanges}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11.5px] font-semibold text-sky-100 hover:bg-white/20 disabled:opacity-50"
                                >
                                    <XCircle className="h-3.5 w-3.5 text-rose-300" />
                                    Відхилити
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onConfirmChanges?.()}
                                    disabled={applyingChanges}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-1.5 text-[12px] font-bold text-slate-950 shadow-lg shadow-cyan-500/30 hover:brightness-105 disabled:opacity-50"
                                >
                                    {applyingChanges ? (
                                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <Check className="h-3.5 w-3.5" />
                                    )}
                                    {applyingChanges ? "Виконую…" : "Підтвердити зміни"}
                                </button>
                            </div>
                        ) : null}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 4. Humanoid Code-Stream Agent walking in from the right & stopping before the center VoiceOrb */}
            <motion.div
                initial={{ x: "52vw", opacity: 0 }}
                animate={{
                    x: agentXAnimation,
                    y: agentYAnimation,
                    rotate: agentRotateAnimation,
                    opacity: 1,
                }}
                exit={{ x: "52vw", opacity: 0, transition: { duration: 0.55 } }}
                transition={{
                    x:
                        phase === "thinking"
                            ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                            : { type: "spring", stiffness: 52, damping: 14, mass: 1.1 },
                    y: { duration: phase === "confirming" ? 2.1 : 1.15, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
                    opacity: { duration: 0.45 },
                }}
                style={{
                    // Positioned on the right side of the viewport, stopping right before the central VoiceOrb!
                    right: "clamp(16px, 11vw, 190px)",
                    top: "50%",
                    marginTop: "-215px",
                }}
                className="pointer-events-auto fixed z-[130] flex flex-col items-center"
            >
                {/* Floating status badge above the agent's neural head */}
                <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-1 flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-[#061539]/90 px-3 py-1 text-[10.5px] font-bold tracking-wide text-cyan-200 shadow-lg backdrop-blur-md"
                >
                    <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                    <span>
                        {phase === "thinking"
                            ? "NEURAL THINKING…"
                            : phase === "confirming"
                              ? "AWAITING CONFIRMATION"
                              : phase === "applied"
                                ? "SYNC COMPLETE"
                                : `CLAUDE · ${activeDance.label.toUpperCase()}`}
                    </span>
                </motion.div>

                <div
                    onClick={() => {
                        setDanceIdx((prev) => (prev + 1) % DANCE_STYLES.length);
                        onCycleDanceStyle?.();
                    }}
                    className="cursor-pointer"
                    title="Клікніть або скажіть «новий танець»"
                >
                    <CodeStreamHumanoid
                        phase={phase}
                        danceStyle={activeDance.id}
                        level={voiceLevel}
                    />
                </div>
            </motion.div>
        </div>
    );
}
