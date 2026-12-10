import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

/**
 * Continuous speech recognition for short voice commands.
 * Fires onFinal(transcript) when a phrase is finalized.
 * Also exposes interim text for UI.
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
            recRef.current?.abort();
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
                    if (r.isFinal) finalText += r[0].transcript;
                    else interimText += r[0].transcript;
                }
                if (interimText) setInterim(interimText.trim());
                if (finalText.trim()) {
                    setInterim("");
                    onFinalRef.current?.(finalText.trim());
                }
            };

            rec.onerror = (ev) => {
                if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
                    setError("Немає доступу до мікрофона — дозвольте в браузері");
                    wantRef.current = false;
                    setListening(false);
                } else if (ev.error === "network") {
                    setError("Немає зв’язку з сервісом розпізнавання");
                } else if (ev.error !== "aborted" && ev.error !== "no-speech") {
                    setError("Не вдалося розпізнати мову");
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
                        } catch {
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
            } catch {
                setError("Не вдалося увімкнути мікрофон");
                setListening(false);
            }
        };

        begin();

        return () => {
            wantRef.current = false;
            try {
                recRef.current?.abort();
            } catch {
                /* ignore */
            }
            recRef.current = null;
            setListening(false);
        };
    }, [enabled, lang]);

    return { supported: Boolean(SR), listening, interim, error };
}
