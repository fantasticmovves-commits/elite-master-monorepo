"use client";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSettings } from "@/hooks/useSiteData";

// Owner-approved styles and scripts added by the AI agent. Public pages only:
// the admin panel never runs them, so a bad script cannot lock the owner out.
export default function CustomCode() {
    const settings = useSettings();
    const isAdmin = useLocation().pathname.startsWith("/admin");
    const css = isAdmin ? "" : settings?.custom_code?.css || "";
    const js = isAdmin ? "" : settings?.custom_code?.js || "";

    useEffect(() => {
        if (!css) return undefined;
        const style = document.createElement("style");
        style.id = "em-custom-css";
        style.textContent = css;
        document.head.appendChild(style);
        return () => style.remove();
    }, [css]);

    useEffect(() => {
        if (!js) return;
        try {
            new Function(js)();
        } catch (err) {
            console.error("Custom script failed:", err);
        }
    }, [js]);

    return null;
}
