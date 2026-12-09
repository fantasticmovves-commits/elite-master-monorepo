import { useEffect } from "react";
import { useSettings } from "@/hooks/useSiteData";

export const SEASONS = {
    spring: { label: "Весна", hex: "#15803D", rgb: "21 128 61", hover: "#166534", soft: "#E7F6EC", bg: "120 20% 97.5%" },
    summer: { label: "Літо", hex: "#0A44CA", rgb: "10 68 202", hover: "#0836A3", soft: "#EEF3FF", bg: "40 25% 98%" },
    autumn: { label: "Осінь", hex: "#C2410C", rgb: "194 65 12", hover: "#9A3412", soft: "#FDF0E7", bg: "30 25% 97.5%" },
    winter: { label: "Зима", hex: "#1D4ED8", rgb: "29 78 216", hover: "#1E40AF", soft: "#E8F0FE", bg: "215 30% 97.5%" },
};

export const EDITOR_THEMES = {
    default: {
        key: "default",
        label: "Класична студія",
        tagline: "Базовий робочий простір адмінки",
        surface: "#F4F5F7",
        panel: "#FFFFFF",
        ink: "#14161A",
        muted: "#64748B",
        border: "rgba(20, 22, 26, 0.08)",
        accent: "#0A44CA",
        accentSoft: "rgba(10, 68, 202, 0.10)",
    },
    ghost: {
        key: "ghost",
        label: "Ghost Editor",
        tagline: "Видавнича тиша · кремовий папір, глибока типографіка та м’які лінії",
        surface: "#F8F6F1",
        panel: "#FFFDF9",
        ink: "#1E1B18",
        muted: "#6E665F",
        border: "rgba(30, 27, 24, 0.10)",
        accent: "#0F766E",
        accentSoft: "rgba(15, 118, 110, 0.10)",
    },
    notion: {
        key: "notion",
        label: "Notion",
        tagline: "Модульне полотно · чітка ієрархія, теплі сірі поверхні й спокійний фокус",
        surface: "#F7F6F3",
        panel: "#FFFFFF",
        ink: "#191918",
        muted: "#6B6A65",
        border: "rgba(55, 53, 47, 0.14)",
        accent: "#2563EB",
        accentSoft: "rgba(37, 99, 235, 0.10)",
    },
    tiptap: {
        key: "tiptap",
        label: "Tiptap",
        tagline: "Інженерний редактор · чисті акценти, тактильні стани та точність інструменту",
        surface: "#F3F5FA",
        panel: "#FFFFFF",
        ink: "#111827",
        muted: "#5B6478",
        border: "rgba(17, 24, 39, 0.10)",
        accent: "#6D28D9",
        accentSoft: "rgba(109, 40, 217, 0.11)",
    },
};

function autoSeason() {
    const m = new Date().getMonth() + 1;
    if (m >= 3 && m <= 5) return "spring";
    if (m <= 8) return "summer";
    if (m <= 11) return "autumn";
    return "winter";
}

export function currentSeasonKey(mode) {
    return mode === "auto" ? autoSeason() : mode || "summer";
}

export function applyAdminEditorTheme(editorThemeKey) {
    if (typeof document === "undefined") return;
    const key = EDITOR_THEMES[editorThemeKey] ? editorThemeKey : "default";
    const meta = EDITOR_THEMES[key];
    const root = document.documentElement;
    root.setAttribute("data-admin-editor-theme", key);
    root.style.setProperty("--em-editor-surface", meta.surface);
    root.style.setProperty("--em-editor-panel", meta.panel);
    root.style.setProperty("--em-editor-ink", meta.ink);
    root.style.setProperty("--em-editor-muted", meta.muted);
    root.style.setProperty("--em-editor-border", meta.border);
    root.style.setProperty("--em-editor-accent", meta.accent);
    root.style.setProperty("--em-editor-accent-soft", meta.accentSoft);
}

export default function ThemeManager() {
    const settings = useSettings();
    useEffect(() => {
        const key = currentSeasonKey(settings?.theme_mode);
        const p = SEASONS[key] || SEASONS.summer;
        const root = document.documentElement.style;
        root.setProperty("--accent", p.hex);
        root.setProperty("--accent-rgb", p.rgb);
        root.setProperty("--accent-hover", p.hover);
        root.setProperty("--accent-soft", p.soft);
        root.setProperty("--background", p.bg);
    }, [settings?.theme_mode]);

    useEffect(() => {
        applyAdminEditorTheme(settings?.admin_editor_theme || "default");
    }, [settings?.admin_editor_theme]);

    return null;
}
