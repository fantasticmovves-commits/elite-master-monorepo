import { useCallback, useEffect, useRef, useState } from "react";

export function useCommandSpeech({ mode = "free", onCommand } = {}) {
    const [listening, setListening] = useState(false);
    const [error, setError] = useState("");
    const recRef = useRef(null);
    const shouldRestartRef = useRef(false);
    const modeRef = useRef(mode);
    const onCommandRef = useRef(onCommand);

    modeRef.current = mode;
    onCommandRef.current = onCommand;

    const SpeechRecognition =
        typeof window !== "undefined"
            ? window.SpeechRecognition || window.webkitSpeechRecognition
            : null;
    const supported = Boolean(SpeechRecognition);

    const stop = useCallback(() => {
        shouldRestartRef.current = false;
        setListening(false);
        try {
            recRef.current?.stop();
        } catch {
            // ігноруємо помилки зупинки
        }
    }, []);

    const start = useCallback(() => {
        if (!SpeechRecognition) {
            setError("Браузер не підтримує розпізнавання мови");
            return;
        }
        setError("");
        shouldRestartRef.current = modeRef.current === "free";

        try {
            recRef.current?.abort();
        } catch {
            // ігноруємо
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "uk-UA";
        recognition.interimResults = false;
        recognition.continuous = modeRef.current === "free";

        recognition.onstart = () => {
            setListening(true);
        };

        recognition.onresult = (event) => {
            const lastIdx = event.results.length - 1;
            const transcript = event.results?.[lastIdx]?.[0]?.transcript || "";
            if (transcript.trim()) {
                onCommandRef.current?.(transcript.trim());
            }
        };

        recognition.onerror = (event) => {
            if (event?.error !== "no-speech" && event?.error !== "aborted") {
                setError(event?.error || "Помилка розпізнавання мови");
            }
        };

        recognition.onend = () => {
            if (shouldRestartRef.current && modeRef.current === "free") {
                try {
                    recognition.start();
                } catch {
                    setListening(false);
                }
            } else {
                setListening(false);
            }
        };

        recRef.current = recognition;
        try {
            recognition.start();
        } catch {
            setListening(false);
        }
    }, [SpeechRecognition]);

    useEffect(() => {
        if (!listening) {
            shouldRestartRef.current = false;
            return;
        }
        shouldRestartRef.current = mode === "free";
    }, [mode, listening]);

    useEffect(() => {
        return () => {
            shouldRestartRef.current = false;
            try {
                recRef.current?.stop();
            } catch {
                // ігноруємо
            }
        };
    }, []);

    return { listening, start, stop, supported, error };
}

export default useCommandSpeech;
