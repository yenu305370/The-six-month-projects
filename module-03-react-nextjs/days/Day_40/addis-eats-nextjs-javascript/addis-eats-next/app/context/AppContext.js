"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // 1. Lazy state initialization avoids cascading renders in useEffect
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("addis_theme");
      if (savedTheme) {
        return savedTheme;
      }
      if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
    }
    return "light";
  });

  const [toast, setToast] = useState(null);

  // 2. Synchronize theme with DOM using .dataset to satisfy SonarQube
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prevTheme) => {
      const nextTheme = prevTheme === "light" ? "dark" : "light";
      localStorage.setItem("addis_theme", nextTheme);
      return nextTheme;
    });
  }, []);

  const notify = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      notify,
    }),
    [theme, toggleTheme, notify]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`toast-container toast-${toast.type}`}>
          <div className="toast-content">
            <span className="toast-icon">
              {toast.type === "success" && "✓"}
              {toast.type === "info" && "ℹ"}
              {toast.type === "error" && "✕"}
            </span>
            <span className="toast-message">{toast.message}</span>
          </div>
          <button
            type="button"
            className="toast-close-btn"
            onClick={dismissToast}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return ctx;
}