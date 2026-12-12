import { useEffect, useState } from "react";
import api from "@/api";
import { useSettings } from "@/hooks/useSiteData";
import {
    applyAdminEditorTheme,
    EDITOR_THEMES,
    getSavedAdminEditorTheme,
    setSavedAdminEditorTheme,
} from "@/context/ThemeManager";

const THEME_ORDER = ["default", "ghost", "notion", "tiptap", "lunas_space"];

export default function AdminThemeSwitcher({ onChange }) {
    const settings = useSettings();
    const [active, setActive] = useState(
        () => getSavedAdminEditorTheme() || settings?.admin_editor_theme || "default"
    );

    useEffect(() => {
        if (!getSavedAdminEditorTheme() && settings?.admin_editor_theme) {
            setActive(settings.admin_editor_theme);
            applyAdminEditorTheme(settings.admin_editor_theme);
        }
    }, [settings?.admin_editor_theme]);

    const selectTheme = async (key) => {
        if (!EDITOR_THEMES[key]) return;
        setActive(key);
        setSavedAdminEditorTheme(key);
        applyAdminEditorTheme(key);
        onChange?.(key);
        try {
            await api.patch("/settings", { admin_editor_theme: key });
        } catch {
            // локально тема вже застосована
        }
    };

    return (
        <div
            className="inline-flex items-center rounded-full border border-border bg-white/90 p-1 shadow-xs"
            role="group"
            aria-label="Тема адмінки"
            data-testid="admin-theme-switcher"
        >
            {THEME_ORDER.map((key) => {
                const t = EDITOR_THEMES[key];
                const isSelected = active === key;
                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => selectTheme(key)}
                        data-testid={`admin-theme-${key}`}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                            isSelected
                                ? key === "lunas_space"
                                    ? "bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.65)]"
                                    : "bg-slate-900 text-white"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {t.label}
                    </button>
                );
            })}
        </div>
    );
}
