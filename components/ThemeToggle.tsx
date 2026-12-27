"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export default function ThemeToggle({
  className,
  labelClassName,
}: {
  className: string;
  labelClassName?: string;
}) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    // The sidebar and the phone drawer each hold a toggle; follow the document.
    const root = document.documentElement;
    const sync = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    sync();
    return () => observer.disconnect();
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = `${next === "light" ? "Light" : "Dark"} theme`;
  const Icon = next === "light" ? Sun : Moon;

  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private browsing can refuse storage; the theme still applies to this page.
    }
  };

  return (
    <button type="button" onClick={toggle} title={label} className={`${className} w-full`}>
      <Icon className="h-4 w-4 flex-none" />
      <span className={labelClassName}>{label}</span>
    </button>
  );
}
