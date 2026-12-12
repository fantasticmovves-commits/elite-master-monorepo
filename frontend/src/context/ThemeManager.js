import React, { createContext, useContext, useEffect, useState } from "react";
import { applyAdminEditorTheme, getSavedAdminEditorTheme } from "../admin/AdminApp";

const ThemeContext = createContext({
  adminTheme: "classic",
  setAdminTheme: () => {},
});

export function ThemeProvider({ children, initialAdminTheme }) {
  const [adminTheme, setAdminThemeState] = useState(() => {
    const start = initialAdminTheme || getSavedAdminEditorTheme();
    return applyAdminEditorTheme(start);
  });

  useEffect(() => {
    const applied = applyAdminEditorTheme(adminTheme);
    if (applied !== adminTheme) {
      setAdminThemeState(applied);
    }
  }, [adminTheme]);

  const setAdminTheme = (nextTheme) => {
    const applied = applyAdminEditorTheme(nextTheme);
    setAdminThemeState(applied);
  };

  return (
    <ThemeContext.Provider value={{ adminTheme, setAdminTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export default ThemeContext;
