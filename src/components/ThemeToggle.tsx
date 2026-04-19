"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Read preference on mount
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setIsDark(savedTheme === "dark");
    } else {
      // Default to dark
      setIsDark(true);
      localStorage.setItem("theme", "dark");
    }
  }, []);

  useEffect(() => {
    // Apply class to html
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  if (isDark === null) return null;

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-card border border-border text-muted-foreground hover:text-foreground transition-all flex items-center justify-center hover:bg-muted"
      aria-label="Toggle Theme"
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
