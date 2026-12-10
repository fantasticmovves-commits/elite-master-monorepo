import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const NOISE = new Set([
    "trail", "tree", "the", "a", "an", "and", "or", "to", "of", "in", "on", "is", "it",
    "you", "i", "null", "undefined", "hmm", "uh", "um", "ah", "oh",
]);

function isNoise(text) {
    const t = (text || "").trim().toLowerCase();
    if (!t) return true;
    // only block pure known garbage singles — do NOT block short Ukrainian words
    const parts = t.split(/\s+/).filter(Boolean);
    if (parts.length === 1 && NOISE.has(parts[0])) return true;
    return false;
}

/**
 * Speech recognition tuned for commands.
 * - tries uk-UA first, can pass lang
 * - continuous + interim
 * - exposes lastHeard for debug UI
 */
export function useCommandSpeech({ lang = "uk-UA", enabled, onFinal }) {
    const recRef = useRef(null);
    const wantRef = useRef(false);
    const onFinalRef = useRef(onFinal);
    const [interim, setInterim] = useState("");
    const [lastHeard, setLastHeard] = useState("");
    const [listening, setListening] = useState(false);
    const [error, setError] = useState("");
    onFinalRef.current = onFinal;

    useEffect(() => {
        if (!enabled || !SR) {
            wantRef.current = false;
            try { recRef.current?.abort(); } catch (e) { /* */ }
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
            rec.maxAlternatives = 3;

            rec.onresult = (e) => {
                let interimText = "";
                let finalText = "";
                let bestAlt = "";

                for (let i = e.resultIndex; i < e.results.length; i++) {
                    const r = e.results[i];
                    // take best alternative
                    let piece = "";
                    let conf = -1;
                    for (let a = 0; a < r.length; a++) {
                        if ((r[a].confidence || 0) >= conf) {
                            conf = r[a].confidence || 0;
                            piece = r[a].transcript || "";
                        }
                    }
                    if (!piece && r[0]) piece = r[0].transcript || "";
                    if (r.isFinal) finalText += piece;
                    else interimText += piece;
                    if (piece) bestAlt = piece;
                }

                const interimTrim = interimText.trim();
                if (interimTrim) setInterim(interimTrim);

                const finalTrim = finalText.trim();
                if (finalTrim) {
                    setInterim("");
                    setLastHeard(finalTrim);
                    if (!isNoise(finalTrim)) onFinalRef.current?.(finalTrim);
                } else if (bestAlt) {
                    setLastHeard(bestAlt.trim());
                }
            };

            rec.onerror = (ev) => {
                if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
                    setError("Немає доступу до мікрофона — дозвольте в браузері");
                    wantRef.current = false;
                    setListening(false);
                } else if (ev.error === "network") {
                    setError("Немає зв’язку з сервісом розпізнавання мовлення (потрібен інтернет + Chrome)");
                } else if (ev.error === "language-not-supported") {
                    setError("Мова не підтримується — спробуйте перемкнути UK/RU");
                }
            };

            rec.onend = () => {
                if (wantRef.current && recRef.current === rec) {
                    setTimeout(() => {
                        if (!wantRef.current) {
                            setListening(false);
                            return;
                        }
                        try { begin(); } catch (err) {
                            wantRef.current = false;
                            setListening(false);
                        }
                    }, 120);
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
            try { recRef.current?.abort(); } catch (e) { /* */ }
            recRef.current = null;
            setListening(false);
        };
    }, [enabled, lang]);

    return { supported: Boolean(SR), listening, interim, lastHeard, error };
}
