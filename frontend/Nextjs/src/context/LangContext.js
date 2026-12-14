"use client";

import { createContext, useContext, useEffect, useState } from "react";

const LangContext = createContext(null);

function readLang() {
    if (typeof window === "undefined") return "ua";
    try {
        return localStorage.getItem("lang") || "ua";
    } catch {
        return "ua";
    }
}

export function LangProvider({ children }) {
    const [lang, setLangState] = useState("ua");

    useEffect(() => {
        setLangState(readLang());
    }, []);

    const setLang = (l) => {
        try {
            if (typeof window !== "undefined") localStorage.setItem("lang", l);
        } catch {
            /* ignore */
        }
        setLangState(l);
    };

    useEffect(() => {
        if (typeof document !== "undefined") {
            document.documentElement.lang = lang === "ua" ? "uk" : "ru";
        }
    }, [lang]);

    const pick = (obj) => {
        if (obj == null) return "";
        if (typeof obj === "string") return obj;
        return obj[lang] ?? obj.ua ?? "";
    };

    return (
        <LangContext.Provider value={{ lang, setLang, pick }}>
            {children}
        </LangContext.Provider>
    );
}

export const useLang = () => useContext(LangContext);
