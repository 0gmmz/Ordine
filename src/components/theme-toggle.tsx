"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const value = document.documentElement.getAttribute("data-theme");
  return value === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("ordine-theme", next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-full border px-3 py-1.5 text-sm"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
      aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      <span className="sm:hidden">{theme === "dark" ? "Claro" : "Oscuro"}</span>
      <span className="hidden sm:inline">
        {theme === "dark" ? "Modo claro" : theme === "light" ? "Modo oscuro" : "Tema"}
      </span>
    </button>
  );
}
