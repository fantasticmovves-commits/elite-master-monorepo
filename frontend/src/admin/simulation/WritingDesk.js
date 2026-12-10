import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Cinematic "hand with quill" writing desk.
 * Supports 3 dictation stages:
 *   1. "slug"  -> dictating & live-generating SEO slug (command: «закрити слаг»)
 *   2. "title" -> dictating article title (command: «закінчити заголовок»)
 *   3. "body"  -> dictating article body
 */
export default function WritingDesk({
    step = "slug",
    slug = "",
    postTitle = "",
    text = "",
    busy = false,
    onStepChange,
    onClose,
}) {
    const [nudge, setNudge] = useState(0);

    useEffect(() => {
        if (!busy) return undefined;
        const id = setInterval(() => setNudge((n) => n + 1), 180);
        return () => clearInterval(id);
    }, [busy]);

    const activeLen = step === "slug" ? slug.length : step === "title" ? postTitle.length : text.length;
    const handX = 40 + (nudge % 7) * 6 + (activeLen % 5) * 4;
    const handY = 20 + Math.sin(nudge / 2) * 4;

    const stepBadge =
        step === "slug"
            ? "Крок 1/3 · URL (slug)"
            : step === "title"
              ? "Крок 2/3 · Назва статті"
              : "Крок 3/3 · Текст статті";

    const footerHint =
        step === "slug"
            ? "Скажіть тему для URL, далі команду: «закрити слаг» · або «очистити все»"
            : step === "title"
              ? "Скажіть заголовок статті, далі команду: «закінчити заголовок» · або «стерти слово»"
              : "Команди: «стерти слово» · «стерти речення» · «очистити все» · «готово» · «назад»";

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="absolute inset-x-4 bottom-6 top-[20%] z-20 mx-auto flex max-w-3xl flex-col rounded-3xl border border-[#0A44CA]/10 bg-[#FFFEF8] shadow-[0_24px_80px_rgba(10,68,202,0.14)] md:inset-x-auto"
        >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#0A44CA]/08 px-6 py-4">
                <div className="flex items-center gap-3">
                    <p className="font-serif text-xl text-[#0A44CA]">Рукопис під диктовку</p>
                    <span className="rounded-full bg-[#0A44CA]/10 px-3 py-1 text-[11.5px] font-semibold text-[#0A44CA]">
                        {stepBadge}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#0A44CA]/20 px-4 py-1.5 text-[13px] font-semibold text-[#0A44CA] hover:bg-[#0A44CA]/5"
                >
                    Закрити
                </button>
            </div>

            {/* Slug & Title progress strip (like admin "Новий рукопис" modal) */}
            <div className="grid gap-2.5 border-b border-[#0A44CA]/08 bg-[#F6F8FF]/80 px-6 py-3.5 sm:grid-cols-2">
                <button
                    type="button"
                    onClick={() => onStepChange?.("slug")}
                    className={
                        "flex flex-col rounded-2xl border px-3.5 py-2 text-left transition " +
                        (step === "slug"
                            ? "border-[#0A44CA] bg-white shadow-sm ring-2 ring-[#0A44CA]/15"
                            : "border-[#0A44CA]/12 bg-white/70 hover:bg-white")
                    }
                >
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        1. URI (slug) {step === "slug" ? "· активний" : slug ? "✓" : ""}
                    </span>
                    <span className="mt-0.5 truncate font-mono text-[13px] text-[#0A44CA]">
                        {slug || <span className="font-sans text-[#0A44CA]/35">Надиктуйте адресу (напр. ремонт пральної машини)…</span>}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => onStepChange?.("title")}
                    className={
                        "flex flex-col rounded-2xl border px-3.5 py-2 text-left transition " +
                        (step === "title"
                            ? "border-[#0A44CA] bg-white shadow-sm ring-2 ring-[#0A44CA]/15"
                            : "border-[#0A44CA]/12 bg-white/70 hover:bg-white")
                    }
                >
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                        2. Назва статті {step === "title" ? "· активна" : postTitle ? "✓" : ""}
                    </span>
                    <span className="mt-0.5 truncate text-[13.5px] font-medium text-[#1a1a1a]">
                        {postTitle || <span className="font-normal text-[#0A44CA]/35">Після «закрити слаг» назвіть заголовок…</span>}
                    </span>
                </button>
            </div>

            {/* Writing sheet */}
            <div className="relative flex-1 overflow-y-auto px-6 py-5">
                {/* Paper lines */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                        backgroundImage:
                            "repeating-linear-gradient(transparent, transparent 31px, rgba(10,68,202,0.08) 31px, rgba(10,68,202,0.08) 32px)",
                        backgroundPosition: "0 12px",
                    }}
                />

                {step === "slug" ? (
                    <div className="relative z-[1] space-y-2">
                        <p className="text-[12px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                            Диктуйте слова для SEO-посилання (англійський slug згенерується автоматично):
                        </p>
                        <div className="rounded-2xl border border-[#0A44CA]/15 bg-white/90 px-4 py-3 font-mono text-[18px] text-[#0A44CA] shadow-sm">
                            /{slug || <span className="font-sans text-[15px] text-[#0A44CA]/35">очікую голос для slug…</span>}
                            {busy ? <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#0A44CA]" /> : null}
                        </div>
                        <p className="text-[12.5px] text-[#0A44CA]/65">
                            Коли слаг готовий — скажіть <strong>«закрити слаг»</strong>, щоб перейти до назви статті.
                        </p>
                    </div>
                ) : null}

                {step === "title" ? (
                    <div className="relative z-[1] space-y-2">
                        <p className="text-[12px] font-semibold uppercase tracking-wider text-[#0A44CA]/60">
                            Диктуйте заголовок статті:
                        </p>
                        <div
                            className="rounded-2xl border border-[#0A44CA]/15 bg-white/90 px-4 py-3 font-serif text-[24px] font-medium text-[#1a1a1a] shadow-sm"
                            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                        >
                            {postTitle || <span className="text-[#0A44CA]/35">очікую назву статті…</span>}
                            {busy ? <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#0A44CA]" /> : null}
                        </div>
                        <p className="text-[12.5px] text-[#0A44CA]/65">
                            Коли заголовок готовий — скажіть <strong>«закінчити заголовок»</strong>, щоб перейти до тексту статті.
                        </p>
                    </div>
                ) : null}

                {step === "body" ? (
                    <div className="relative z-[1]">
                        {postTitle ? (
                            <h3
                                className="mb-3 border-b border-[#0A44CA]/10 pb-2 font-serif text-[26px] font-semibold leading-tight text-[#0A44CA]"
                                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                            >
                                {postTitle}
                            </h3>
                        ) : null}
                        <p
                            className="min-h-[180px] whitespace-pre-wrap font-serif text-[22px] leading-8 tracking-wide text-[#1a1a1a]"
                            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                        >
                            {text || <span className="text-[#0A44CA]/40">Почніть диктувати текст статті…</span>}
                            {busy ? <span className="ml-0.5 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#0A44CA]" /> : null}
                        </p>
                    </div>
                ) : null}

                {/* Ink pot */}
                <div className="pointer-events-none absolute bottom-4 left-6 z-[2]">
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
                        top: `calc(34% + ${handY}px)`,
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

            {/* Footer commands */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0A44CA]/08 px-6 py-3 text-[12.5px] text-[#0A44CA]/70">
                <span>{footerHint}</span>
                {step !== "body" ? (
                    <button
                        type="button"
                        onClick={() => onStepChange?.(step === "slug" ? "title" : "body")}
                        className="rounded-full bg-[#0A44CA] px-3.5 py-1 text-[12px] font-semibold text-white shadow-sm hover:bg-[#0A44CA]/90"
                    >
                        {step === "slug" ? "Закрити слаг →" : "Закінчити заголовок →"}
                    </button>
                ) : null}
            </div>
        </motion.div>
    );
}
