"use client";

import React, { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export default function ThemeToggle({ className }: { className: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    // The inline script in the layout has already applied any saved choice.
    if (document.documentElement.dataset.theme === "light") setTheme("light");
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = `${next === "light" ? "Light" : "Dark"} theme`;
  const Icon = next === "light" ? Sun : Moon;

  const toggle = () => {
    const apply = () => {
      document.documentElement.dataset.theme = next;
      flushSync(() => setTheme(next));
    };
    // Crossfade the whole page, canvas included, where the browser can.
    const page = document as Document & { startViewTransition?: (update: () => void) => unknown };
    if (page.startViewTransition) page.startViewTransition(apply);
    else apply();
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private browsing can refuse storage; the theme still applies to this page.
    }
  };

  return (
    <button type="button" onClick={toggle} title={label} aria-label={label} className={className}>
      <Icon className="h-4 w-4" />
    </button>
  );
}
