import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/** Words Chrome often invents from silence / noise — ignore them. */
const NOISE = new Set([
    "trail", "tree", "the", "a", "an", "and", "or", "to", "of", "in", "on", "is", "it",
    "you", "i", "he", "she", "we", "they", "this", "that", "null", "undefined",
    "hmm", "uh", "um", "ah", "oh", "okay", "ok", "yes", "no", "yeah",
    "шур", "е", "и", "а", "о", "м", "мм", "ем",
]);

function isNoise(text) {
    const t = (text || "").trim().toLowerCase();
    if (!t) return true;
    if (t.length < 3) return true;
    const parts = t.split(/\s+/).filter(Boolean);
    if (parts.length === 1 && NOISE.has(parts[0])) return true;
    if (parts.every((p) => NOISE.has(p) || p.length < 2)) return true;
    return false;
}

/**
 * Continuous speech recognition for short voice commands.
 * Ignores common Chrome noise transcripts like "trail".
 */
export function useCommandSpeech({ lang = "uk-UA", enabled, onFinal }) {
    const recRef = useRef(null);
    const wantRef = useRef(false);
    const onFinalRef = useRef(onFinal);
    const [interim, setInterim] = useState("");
    const [listening, setListening] = useState(false);
    const [error, setError] = useState("");
    onFinalRef.current = onFinal;

    useEffect(() => {
        if (!enabled || !SR) {
            wantRef.current = false;
            try {
                recRef.current?.abort();
            } catch (e) {
                /* ignore */
            }
            setListening(false);
            return undefined;
        }

        wantRef.current = true;
        setError("");

        const begin = () => {
            const rec = new SR();
            rec.lang = lang;
            rec.continuous = true;
            rec.interimResults = true;
            rec.maxAlternatives = 1;

            rec.onresult = (e) => {
                let interimText = "";
                let finalText = "";
                for (let i = e.resultIndex; i < e.results.length; i++) {
                    const r = e.results[i];
                    const piece = (r[0] && r[0].transcript) || "";
                    if (r.isFinal) finalText += piece;
                    else interimText += piece;
                }
                const interimTrim = interimText.trim();
                if (interimTrim && !isNoise(interimTrim)) setInterim(interimTrim);
                else if (!interimTrim) setInterim("");

                const finalTrim = finalText.trim();
                if (finalTrim) {
                    setInterim("");
                    if (!isNoise(finalTrim)) {
                        onFinalRef.current?.(finalTrim);
                    }
                }
            };

            rec.onerror = (ev) => {
                if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
                    setError("Немає доступу до мікрофона — дозвольте в браузері");
                    wantRef.current = false;
                    setListening(false);
                } else if (ev.error === "network") {
                    setError("Немає зв’язку з сервісом розпізнавання");
                }
            };

            rec.onend = () => {
                if (wantRef.current && recRef.current === rec) {
                    setTimeout(() => {
                        if (!wantRef.current) {
                            setListening(false);
                            return;
                        }
                        try {
                            begin();
                        } catch (err) {
                            wantRef.current = false;
                            setListening(false);
                        }
                    }, 150);
                    return;
                }
                setListening(false);
            };

            recRef.current = rec;
            try {
                rec.start();
                setListening(true);
            } catch (err) {
                setError("Не вдалося увімкнути мікрофон");
                setListening(false);
            }
        };

        begin();

        return () => {
            wantRef.current = false;
            try {
                recRef.current?.abort();
            } catch (e) {
                /* ignore */
            }
            recRef.current = null;
            setListening(false);
        };
    }, [enabled, lang]);

    return { supported: Boolean(SR), listening, interim, error };
}
