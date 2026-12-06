import { useEffect, useRef, useState } from "react";

const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

// Browser dictation. `onText` receives the full transcript of the current dictation.
// Chrome ends a session after a pause or about a minute, so we restart it while the user keeps the mic on
// and carry the text recognised so far over to the new session.
export function useSpeech(lang, onText) {
    const recRef = useRef(null);
    const onTextRef = useRef(onText);
    const langRef = useRef(lang);
    const wantRef = useRef(false);
    const carryRef = useRef("");
    const fullRef = useRef("");
    const [listening, setListening] = useState(false);
    const [error, setError] = useState("");
    onTextRef.current = onText;
    langRef.current = lang;

    useEffect(
        () => () => {
            wantRef.current = false;
            recRef.current?.abort();
        },
        []
    );

    const fail = (msg) => {
        wantRef.current = false;
        setError(msg);
    };

    const begin = () => {
        const rec = new SR();
        rec.lang = langRef.current;
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (e) => {
            const part = Array.from(e.results)
                .map((r) => r[0].transcript)
                .join(" ")
                .trim();
            const full = [carryRef.current, part].filter(Boolean).join(" ");
            fullRef.current = full;
            onTextRef.current(full);
        };
        rec.onerror = (e) => {
            if (e.error === "not-allowed" || e.error === "service-not-allowed") fail("Нет доступа к микрофону — разрешите его в браузере");
            else if (e.error === "network") fail("Нет связи с сервисом распознавания речи — проверьте интернет");
            else if (e.error === "audio-capture") fail("Микрофон не найден — проверьте, что он подключён");
            else if (e.error !== "aborted" && e.error !== "no-speech") fail("Не удалось распознать речь");
        };
        rec.onend = () => {
            if (wantRef.current && recRef.current === rec) {
                carryRef.current = fullRef.current;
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
        rec.start();
    };

    const start = () => {
        if (!SR) return;
        carryRef.current = "";
        fullRef.current = "";
        wantRef.current = true;
        setError("");
        setListening(true);
        try {
            begin();
        } catch (err) {
            fail("Не удалось включить микрофон");
            setListening(false);
        }
    };

    const stop = () => {
        wantRef.current = false;
        recRef.current?.stop();
    };

    return { supported: Boolean(SR), listening, error, start, stop };
}
