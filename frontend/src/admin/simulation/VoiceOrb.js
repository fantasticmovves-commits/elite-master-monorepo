import { useEffect, useRef } from "react";

/**
 * Matrix-style reactive voice circle.
 * `level` is 0..1 from useVoiceLevel.
 */
export default function VoiceOrb({ level = 0, listening = false, label = "" }) {
    const canvasRef = useRef(null);
    const levelRef = useRef(level);
    const phaseRef = useRef(0);
    levelRef.current = level;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext("2d");
        let raf = 0;
        let running = true;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const size = Math.min(320, Math.floor(window.innerWidth * 0.55));
            canvas.style.width = `${size}px`;
            canvas.style.height = `${size}px`;
            canvas.width = size * dpr;
            canvas.height = size * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        const draw = () => {
            if (!running) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            const cx = w / 2;
            const cy = h / 2;
            const baseR = Math.min(w, h) * 0.28;
            const lv = levelRef.current;
            phaseRef.current += 0.035 + lv * 0.08;

            ctx.clearRect(0, 0, w, h);

            // Soft outer glow
            const glow = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, baseR * 2.2);
            glow.addColorStop(0, `rgba(10, 68, 202, ${0.12 + lv * 0.25})`);
            glow.addColorStop(0.55, `rgba(6, 182, 212, ${0.06 + lv * 0.12})`);
            glow.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            // Deformed ring (reacts to voice)
            const points = 64;
            ctx.beginPath();
            for (let i = 0; i <= points; i++) {
                const a = (i / points) * Math.PI * 2;
                const wave =
                    Math.sin(a * 3 + phaseRef.current) * (4 + lv * 18) +
                    Math.sin(a * 5 - phaseRef.current * 1.4) * (2 + lv * 10) +
                    Math.cos(a * 2 + phaseRef.current * 0.7) * (lv * 8);
                const r = baseR + wave;
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = `rgba(10, 68, 202, ${0.55 + lv * 0.35})`;
            ctx.lineWidth = 2.5 + lv * 2;
            ctx.stroke();

            // Inner filled core
            ctx.beginPath();
            ctx.arc(cx, cy, baseR * (0.55 + lv * 0.15), 0, Math.PI * 2);
            const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.7);
            core.addColorStop(0, `rgba(255,255,255,${0.95})`);
            core.addColorStop(0.6, `rgba(238, 243, 255, ${0.9})`);
            core.addColorStop(1, `rgba(10, 68, 202, ${0.15 + lv * 0.25})`);
            ctx.fillStyle = core;
            ctx.fill();

            // Matrix dots on ring
            for (let i = 0; i < 24; i++) {
                const a = (i / 24) * Math.PI * 2 + phaseRef.current * 0.2;
                const pulse = Math.sin(phaseRef.current * 2 + i) * 0.5 + 0.5;
                const r = baseR + 10 + lv * 16 + pulse * 4;
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                ctx.beginPath();
                ctx.arc(x, y, 1.6 + lv * 2, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(10, 68, 202, ${0.25 + pulse * 0.5})`;
                ctx.fill();
            }

            // Listening pulse ring
            if (listening) {
                const pr = baseR * (1.35 + (Math.sin(phaseRef.current * 2) * 0.5 + 0.5) * 0.15 + lv * 0.2);
                ctx.beginPath();
                ctx.arc(cx, cy, pr, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(10, 68, 202, ${0.15 + lv * 0.2})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            raf = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            running = false;
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
        };
    }, [listening]);

    return (
        <div className="relative flex flex-col items-center justify-center">
            <canvas ref={canvasRef} className="block" aria-hidden="true" />
            {label ? (
                <p className="mt-2 max-w-[280px] text-center text-[13px] font-medium tracking-wide text-[#0A44CA]/label}</p>
            ) : null}
        </div>
    );
}
