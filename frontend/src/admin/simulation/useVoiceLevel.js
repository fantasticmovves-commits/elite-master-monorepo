import { useEffect, useRef, useState } from "react";

export function useVoiceLevel(active = true) {
    const [level, setLevel] = useState(0);
    const ctxRef = useRef(null);
    const analyserRef = useRef(null);
    const rafRef = useRef(null);
    const streamRef = useRef(null);

    useEffect(() => {
        if (!active) {
            setLevel(0);
            return undefined;
        }
        let cancelled = false;

        async function init() {
            try {
                if (!navigator?.mediaDevices?.getUserMedia) return;
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                streamRef.current = stream;
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                const audioCtx = new AudioCtx();
                ctxRef.current = audioCtx;
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                analyserRef.current = analyser;
                const src = audioCtx.createMediaStreamSource(stream);
                src.connect(analyser);

                const data = new Uint8Array(analyser.frequencyBinCount);
                const tick = () => {
                    if (cancelled) return;
                    analyser.getByteFrequencyData(data);
                    let sum = 0;
                    for (let i = 0; i < data.length; i += 1) sum += data[i];
                    const avg = sum / data.length / 255;
                    setLevel(Math.min(1, avg * 2.2));
                    rafRef.current = requestAnimationFrame(tick);
                };
                rafRef.current = requestAnimationFrame(tick);
            } catch {
                // Якщо доступ до мікрофона не надано або заблоковано — залишаємо level = 0
            }
        }

        init();

        return () => {
            cancelled = true;
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
            }
            if (ctxRef.current) {
                ctxRef.current.close().catch(() => {});
            }
        };
    }, [active]);

    return { level };
}

export default useVoiceLevel;
