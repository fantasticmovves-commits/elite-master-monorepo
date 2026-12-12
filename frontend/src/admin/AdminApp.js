import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "../context/ThemeManager";

const ADMIN_THEMES = [
  { id: "classic", label: "Classic" },
  { id: "ghost", label: "Ghost" },
  { id: "notion", label: "Notion" },
  { id: "tiptap", label: "Tiptap" },
  { id: "lunas_space", label: "Lunas Space" },
];

const STORAGE_KEY = "em_admin_editor_theme";

export function getSavedAdminEditorTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && ADMIN_THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch (_) {}
  return "classic";
}

export function setSavedAdminEditorTheme(themeId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, themeId);
  } catch (_) {}
}

export function applyAdminEditorTheme(themeId) {
  const validId = ADMIN_THEMES.some((t) => t.id === themeId) ? themeId : "classic";
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.setAttribute("data-admin-editor-theme", validId);
    document.documentElement.setAttribute("data-theme", validId === "lunas_space" ? "dark" : "light");
  }
  setSavedAdminEditorTheme(validId);
  return validId;
}

export function QuickThemeBar({ activeTheme, onSelectTheme, className = "" }) {
  return (
    <div
      className={`em-quick-theme-bar ${className}`.trim()}
      role="group"
      aria-label="Перемикач теми редактора"
      data-active-theme={activeTheme}
    >
      {ADMIN_THEMES.map((theme) => {
        const isActive = activeTheme === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onSelectTheme(theme.id)}
            aria-pressed={isActive}
            data-theme-id={theme.id}
            className={[
              "em-theme-pill",
              isActive ? "is-active" : "",
              theme.id === "lunas_space" ? "is-lunas-space" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className="em-theme-pill-dot" aria-hidden="true" />
            <span>{theme.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Brand({ activeTheme, title = "L.U.N.O.S. SPACE", subtitle = "Admin Control" }) {
  return (
    <div className={`em-brand em-brand--${activeTheme}`}>
      <div className="em-brand-orbit" aria-hidden="true">
        <span className="em-brand-ring" />
        <span className="em-brand-core" />
      </div>
      <div className="em-brand-meta">
        <div className="em-brand-title">{title}</div>
        <div className="em-brand-subtitle">{subtitle}</div>
      </div>
    </div>
  );
}

export function SidebarBackdrop({ activeTheme }) {
  return (
    <div
      className={`em-sidebar-backdrop em-sidebar-backdrop--${activeTheme}`}
      aria-hidden="true"
    >
      <div className="em-orbital-grid" />
      <div className="em-orbital-glow" />
    </div>
  );
}

export function ContentBackdrop({ activeTheme }) {
  return (
    <div
      className={`em-content-backdrop em-content-backdrop--${activeTheme}`}
      aria-hidden="true"
    >
      <div className="em-space-grid" />
      <div className="em-space-nebula" />
    </div>
  );
}

export function UserBlock({ user, activeTheme }) {
  const name = user?.name || user?.email || "Admin";
  const role = user?.role || "Administrator";
  return (
    <div className={`em-user-block em-user-block--${activeTheme}`}>
      <div className="em-user-avatar" aria-hidden="true">
        {String(name).charAt(0).toUpperCase()}
      </div>
      <div className="em-user-info">
        <div className="em-user-name">{name}</div>
        <div className="em-user-role">{role}</div>
      </div>
    </div>
  );
}

export function EditorStyleNav({ items = [], activeKey, onSelect, activeTheme }) {
  return (
    <nav
      className={`em-editor-style-nav em-editor-style-nav--${activeTheme}`}
      aria-label="Навігація адмінпанелі"
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect && onSelect(item.key)}
            className={`em-nav-item ${active ? "is-active" : ""}`.trim()}
            aria-current={active ? "page" : undefined}
          >
            {item.icon ? <span className="em-nav-icon">{item.icon}</span> : null}
            <span className="em-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  items = [],
  activeKey,
  onSelect,
  user,
  activeTheme,
  footer = null,
}) {
  return (
    <aside className={`em-sidebar em-sidebar--${activeTheme}`}>
      <SidebarBackdrop activeTheme={activeTheme} />
      <div className="em-sidebar-inner">
        <Brand activeTheme={activeTheme} />
        <EditorStyleNav
          items={items}
          activeKey={activeKey}
          onSelect={onSelect}
          activeTheme={activeTheme}
        />
        {footer ? <div className="em-sidebar-footer">{footer}</div> : null}
        <UserBlock user={user} activeTheme={activeTheme} />
      </div>
    </aside>
  );
}

export function AdminTopbar({
  title = "Панель керування",
  activeTheme,
  onSelectTheme,
  rightSlot = null,
}) {
  return (
    <header
      className={`em-admin-topbar em-admin-topbar--${activeTheme}`}
      data-testid="admin-content-topbar"
    >
      <div className="em-topbar-left">
        <h1 className="em-topbar-title">{title}</h1>
      </div>
      <div className="em-topbar-right">
        <QuickThemeBar activeTheme={activeTheme} onSelectTheme={onSelectTheme} />
        {rightSlot}
      </div>
    </header>
  );
}

export function AdminShell({
  title = "Панель керування",
  navItems = [],
  activeSection,
  onSelectSection,
  user,
  initialTheme,
  onSyncSettings,
  rightSlot = null,
  children,
}) {
  const themeContext = typeof useTheme === "function" ? useTheme() : null;

  const [activeTheme, setActiveTheme] = useState(() => {
    const startTheme = initialTheme || themeContext?.adminTheme || getSavedAdminEditorTheme();
    return applyAdminEditorTheme(startTheme);
  });

  useEffect(() => {
    const next = initialTheme || themeContext?.adminTheme;
    if (next && next !== activeTheme) {
      const applied = applyAdminEditorTheme(next);
      setActiveTheme(applied);
    }
  }, [initialTheme, themeContext?.adminTheme]);

  useEffect(() => {
    applyAdminEditorTheme(activeTheme);
  }, [activeTheme]);

  const handleSelectTheme = async (themeId) => {
    const applied = applyAdminEditorTheme(themeId);
    setActiveTheme(applied);

    if (typeof themeContext?.setAdminTheme === "function") {
      themeContext.setAdminTheme(applied);
    }

    if (typeof onSyncSettings === "function") {
      try {
        await onSyncSettings({ adminEditorTheme: applied });
      } catch (err) {
        console.error("Failed to sync admin theme with /admin/settings:", err);
      }
    } else {
      try {
        await fetch("/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ adminEditorTheme: applied }),
        });
      } catch (_) {}
    }
  };

  const shellClass = useMemo(
    () => `em-admin-shell em-admin-shell--${activeTheme}`,
    [activeTheme]
  );

  return (
    <div className={shellClass} data-admin-theme={activeTheme}>
      <Sidebar
        items={navItems}
        activeKey={activeSection}
        onSelect={onSelectSection}
        user={user}
        activeTheme={activeTheme}
      />
      <main className="admin-main em-admin-main">
        <ContentBackdrop activeTheme={activeTheme} />
        <AdminTopbar
          title={title}
          activeTheme={activeTheme}
          onSelectTheme={handleSelectTheme}
          rightSlot={rightSlot}
        />
        <div className="em-admin-content">{children}</div>
      </main>
    </div>
  );
}

export default AdminShell;
