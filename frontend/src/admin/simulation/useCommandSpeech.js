import { useCallback, useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const NOISE = new Set([
    "trail", "tree", "the", "a", "an", "and", "or", "to", "of", "in", "on", "is", "it",
    "you", "i", "null", "undefined", "hmm", "uh", "um", "ah", "oh", "he", "she", "we",
    "thanks", "thank", "bye", "hello", "hi",
]);

function isNoise(text) {
    const t = (text || "").trim().toLowerCase().replace(/[.,!?]/g, "");
    if (!t) return true;
    const parts = t.split(/\s+/).filter(Boolean);
    if (parts.length === 1 && (NOISE.has(parts[0]) || parts[0].length <= 2)) return true;
    if (parts.every((p) => NOISE.has(p))) return true;
    return false;
}

/**
 * Push-to-talk speech recognition.
 * Continuous mode in silence makes Chrome invent words like "trail".
 * Here recognition runs only while user holds/toggles the mic.
 */
export function useCommandSpeech({ lang = "uk-UA", enabled, onFinal }) {
    const recRef = useRef(null);
    const onFinalRef = useRef(onFinal);
    const [interim, setInterim] = useState("");
    const [lastHeard, setLastHeard] = useState("");
    const [listening, setListening] = useState(false);
    const [error, setError] = useState("");
    onFinalRef.current = onFinal;

    const stop = useCallback(() => {
        try {
            recRef.current?.stop();
        } catch (e) {
            /* */
        }
        try {
            recRef.current?.abort();
        } catch (e) {
            /* */
        }
        recRef.current = null;
        setListening(false);
        setInterim("");
    }, []);

    const start = useCallback(() => {
        if (!SR) {
            setError("Голос не підтримується — відкрийте в Google Chrome");
            return;
        }
        if (!enabled) return;

        stop();
        setError("");
        setInterim("");

        const rec = new SR();
        rec.lang = lang;
        rec.continuous = false; // one utterance — less garbage
        rec.interimResults = true;
        rec.maxAlternatives = 3;

        rec.onresult = (e) => {
            let interimText = "";
            let finalText = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const r = e.results[i];
                let piece = (r[0] && r[0].transcript) || "";
                // prefer higher confidence alt when available
                for (let a = 1; a < r.length; a++) {
                    if ((r[a].confidence || 0) > (r[0].confidence || 0)) piece = r[a].transcript || piece;
                }
                if (r.isFinal) finalText += piece;
                else interimText += piece;
            }
            const it = interimText.trim();
            if (it && !isNoise(it)) setInterim(it);

            const ft = finalText.trim();
            if (ft && !isNoise(ft)) {
                setLastHeard(ft);
                setInterim("");
                onFinalRef.current?.(ft);
            }
        };

        rec.onerror = (ev) => {
            if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
                setError("Немає доступу до мікрофона — дозвольте в браузері");
            } else if (ev.error === "network") {
                setError("Немає зв’язку з сервісом розпізнавання (потрібен інтернет)");
            } else if (ev.error === "no-speech") {
                setError("Не чути мови — говоріть після натискання на мікрофон");
            }
            setListening(false);
        };

        rec.onend = () => {
            setListening(false);
            setInterim("");
            recRef.current = null;
        };

        recRef.current = rec;
        try {
            rec.start();
            setListening(true);
        } catch (err) {
            setError("Не вдалося увімкнути мікрофон");
            setListening(false);
        }
    }, [enabled, lang, stop]);

    // Stop when disabled / unmount
    useEffect(() => {
        if (!enabled) stop();
        return () => stop();
    }, [enabled, stop]);

    return {
        supported: Boolean(SR),
        listening,
        interim,
        lastHeard,
        error,
        start,
        stop,
    };
}
