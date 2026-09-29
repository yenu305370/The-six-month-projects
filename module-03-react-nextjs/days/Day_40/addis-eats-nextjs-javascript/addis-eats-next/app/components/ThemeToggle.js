"use client";

import { useState } from "react";

function getInitialTheme() {
  if (typeof window === "undefined") {
    return false;
  }

  const savedTheme =
    localStorage.getItem("theme");

  if (savedTheme === "dark") {
    return true;
  }

  if (savedTheme === "light") {
    return false;
  }

  return window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(
    getInitialTheme
  );

  function toggleTheme() {
    const nextTheme = !dark;

    setDark(nextTheme);

    document.documentElement.classList.toggle(
      "dark",
      nextTheme
    );

    localStorage.setItem(
      "theme",
      nextTheme ? "dark" : "light"
    );
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={
        dark
          ? "Switch to light mode"
          : "Switch to dark mode"
      }
      title={
        dark
          ? "Switch to light mode"
          : "Switch to dark mode"
      }
    >
      <span aria-hidden="true">
        {dark ? "☀" : "☾"}
      </span>

      <span className="theme-toggle-text">
        {dark ? "Light" : "Dark"}
      </span>
    </button>
  );
}