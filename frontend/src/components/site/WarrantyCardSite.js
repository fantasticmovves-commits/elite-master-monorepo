import { useRef, useState } from "react";
import { useLang } from "@/context/LangContext";

export default function WarrantyCardSite({ b = {} }) {
    const { lang } = useLang();
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

    const pick = (val, fallbackUa, fallbackRu) => {
        if (typeof val === "string" && val.trim()) return val;
        if (val && typeof val === "object") {
            return val[lang] || val.ua || val.ru || (lang === "ru" ? fallbackRu : fallbackUa);
        }
        return lang === "ru" ? fallbackRu : fallbackUa;
    };

    const badge = pick(b.badge, "Офіційний сертифікат", "Официальный сертификат");
    const title = pick(b.title, "Гарантія на ремонт техніки", "Гарантия на ремонт техники");
    const term = pick(b.term, "до 12 міс.", "до 12 мес.");
    const parts = pick(
        b.parts,
        "Роботи майстра та встановлені оригінальні запчастини",
        "Работы мастера и установленные оригинальные запчасти"
    );
    const code = (typeof b.code === "string" && b.code.trim()) || "EM-WARRANTY-2026";
    const note = pick(
        b.note,
        "Діє в Києві та передмісті (Бровари, Вишневе)",
        "Действует в Киеве и пригороде (Бровары, Вишнёвое)"
    );

    const handleMove = (e) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setTilt({
            rx: (0.5 - py) * 10,
            ry: (px - 0.5) * 12,
            gx: px * 100,
            gy: py * 100,
            hover: true,
        });
    };

    const handleLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

    return (
        <section className="px-6 py-10 md:px-10">
            <div className="mx-auto w-full max-w-[560px] py-4" style={{ perspective: "1200px" }}>
                <div
                    ref={cardRef}
                    onMouseMove={handleMove}
                    onMouseLeave={handleLeave}
                    className="relative overflow-hidden rounded-3xl border border-white/25 p-7 sm:p-8 shadow-[0_28px_70px_rgba(10,30,90,0.38)] transition-transform duration-200 ease-out"
                    style={{
                        background: "linear-gradient(135deg, #071433 0%, #0A2566 48%, #0E3FA8 100%)",
                        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                        transformStyle: "preserve-3d",
                    }}
                >
                    <div
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                        style={{
                            opacity: tilt.hover ? 0.28 : 0.16,
                            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(120, 210, 255, 0.95) 0%, rgba(168, 130, 255, 0.45) 28%, rgba(255, 255, 255, 0) 62%)`,
                            mixBlendMode: "screen",
                        }}
                    />
                    <div className="relative z-10">
                        <div className="flex items-start justify-between gap-4">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#05102A]/65 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8F1FF]">
                                <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                                {badge}
                            </span>
                            <span className="font-mono text-[12px] font-semibold tracking-wider text-[#CFE0FF]">
                                {code}
                            </span>
                        </div>
                        <h3 className="mt-6 font-serif text-3xl font-semibold leading-tight text-white sm:text-[34px]">
                            {title}
                        </h3>
                        <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-white/20 bg-[#06122E]/70 p-4 sm:grid-cols-2">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8D0FF]">
                                    {lang === "ru" ? "Срок гарантии" : "Термін гарантії"}
                                </p>
                                <p className="mt-1 text-2xl font-extrabold text-white">{term}</p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8D0FF]">
                                    {lang === "ru" ? "Сервисный центр" : "Сервісний центр"}
                                </p>
                                <p className="mt-1 text-[15px] font-bold text-white">Elite Master</p>
                                <p className="text-[12px] font-medium text-[#D8E6FF]">
                                    {lang === "ru" ? "ул. Озерная, 4, Киев" : "вул. Озерна, 4, Київ"}
                                </p>
                            </div>
                        </div>
                        <div className="mt-5">
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8D0FF]">
                                {lang === "ru" ? "Что покрывает гарантия" : "Що покриває гарантія"}
                            </p>
                            <p className="mt-1.5 text-[14px] font-medium leading-relaxed text-[#F1F5FF]">{parts}</p>
                        </div>
                        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/20 pt-4">
                            <p className="text-[12px] font-medium text-[#D8E6FF]">{note}</p>
                            <span className="shrink-0 rounded-full border border-[#38BDF8]/50 bg-[#0A44CA]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                                Verified
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
