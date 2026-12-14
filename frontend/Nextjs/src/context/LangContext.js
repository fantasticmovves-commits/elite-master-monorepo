"use client";

import { createContext, useContext, useEffect, useState } from "react";

const LangContext = createContext(null);

export function LangProvider({ children }) {
    const [lang, setLangState] = useState(() => localStorage.getItem("lang") || "ua");

    const setLang = (l) => {
        localStorage.setItem("lang", l);
        setLangState(l);
    };

    useEffect(() => {
        document.documentElement.lang = lang === "ua" ? "uk" : "ru";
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
