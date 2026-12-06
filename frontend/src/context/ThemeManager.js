import { useEffect } from "react";
import { useSettings } from "@/hooks/useSiteData";

export const SEASONS = {
    spring: { label: "Весна", hex: "#15803D", rgb: "21 128 61", hover: "#166534", soft: "#E7F6EC", bg: "120 20% 97.5%" },
    summer: { label: "Літо", hex: "#0A44CA", rgb: "10 68 202", hover: "#0836A3", soft: "#EEF3FF", bg: "40 25% 98%" },
    autumn: { label: "Осінь", hex: "#C2410C", rgb: "194 65 12", hover: "#9A3412", soft: "#FDF0E7", bg: "30 25% 97.5%" },
    winter: { label: "Зима", hex: "#1D4ED8", rgb: "29 78 216", hover: "#1E40AF", soft: "#E8F0FE", bg: "215 30% 97.5%" },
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
    return null;
}
