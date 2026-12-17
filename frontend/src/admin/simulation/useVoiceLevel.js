import { useEffect, useRef, useState } from "react";

/**
 * Microphone level 0..1 for the voice orb visualizer.
 * Does not do speech recognition — only audio analysis.
 */
export function useVoiceLevel(active) {
    const [level, setLevel] = useState(0);
    const ctxRef = useRef(null);
    const streamRef = useRef(null);
    const rafRef = useRef(0);

    useEffect(() => {
        if (!active) {
            setLevel(0);
            return undefined;
        }

        let cancelled = false;

        (async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: { echoCancellation: true, noiseSuppression: true },
                });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                streamRef.current = stream;
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                ctxRef.current = ctx;
                const source = ctx.createMediaStreamSource(stream);
                const analyser = ctx.createAnalyser();
                analyser.fftSize = 256;
                analyser.smoothingTimeConstant = 0.75;
                source.connect(analyser);
                const data = new Uint8Array(analyser.frequencyBinCount);

                const tick = () => {
                    analyser.getByteFrequencyData(data);
                    let sum = 0;
                    for (let i = 0; i < data.length; i++) sum += data[i];
                    const avg = sum / data.length / 255;
                    // Boost speech band a bit
                    setLevel(Math.min(1, avg * 2.4));
                    rafRef.current = requestAnimationFrame(tick);
                };
                tick();
            } catch {
                setLevel(0);
            }
        })();

        return () => {
            cancelled = true;
            cancelAnimationFrame(rafRef.current);
            streamRef.current?.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
            ctxRef.current?.close().catch(() => {});
            ctxRef.current = null;
        };
    }, [active]);

    return level;
}
