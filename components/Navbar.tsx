"use client";

import React, { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "portfolio", label: "Projects" },
  { id: "contact", label: "Contact" },
];

function useActiveSection(): string {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    // A thin band just above the middle of the viewport decides the section.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id);
      },
      { rootMargin: "-40% 0px -58% 0px" }
    );
    ["hero", ...SECTIONS.map(({ id }) => id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return active;
}

/** The hero is dark in both themes, so the bar above it has to be dark as well. */
function useOverHero(): boolean {
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOverHero(entry.isIntersecting),
      { rootMargin: "-40px 0px -90% 0px" }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return overHero;
}

const iconButton = "grid h-11 w-11 place-items-center rounded-md hover:bg-hover sm:h-9 sm:w-9";

export default function Navbar({ name }: { name: string }) {
  const active = useActiveSection();
  const overHero = useOverHero();
  const menu = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menu.current?.close();

  useEffect(() => {
    // The menu only exists on phones; do not leave it open after a rotation.
    const media = window.matchMedia("(min-width: 640px)");
    media.addEventListener("change", closeMenu);
    return () => media.removeEventListener("change", closeMenu);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-3 focus:top-3 focus:z-50 focus:!px-4"
      >
        Skip to content
      </a>

      <header
        data-theme={overHero ? "dark" : undefined}
        className="fixed inset-x-0 top-0 z-30 px-3 pt-3 text-ink sm:px-6 sm:pt-4"
      >
        <div className="mx-auto flex max-w-[1160px] items-center justify-between rounded-lg border-hair border-line bg-canvas/70 py-1.5 pl-4 pr-1.5 backdrop-blur-xl backdrop-saturate-150">
          <a href="#hero" className="rounded-sm font-brand text-[15px] font-medium leading-9">
            {name}
          </a>
          <div className="flex items-center gap-1">
            <nav aria-label="Sections" className="hidden items-center gap-0.5 sm:flex">
              {SECTIONS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className="row !min-h-[36px] !px-3"
                >
                  {label}
                </a>
              ))}
            </nav>
            <ThemeToggle className={iconButton} />
            <button
              type="button"
              onClick={() => menu.current?.showModal()}
              aria-label="Open menu"
              className={`${iconButton} sm:!hidden`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={menu} aria-label="Menu" className="menu bg-canvas text-ink">
        <div className="flex h-full flex-col p-5">
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className={`${iconButton} ml-auto`}
          >
            <X className="h-5 w-5" />
          </button>
          <nav aria-label="Menu sections" className="mt-auto pb-6">
            {SECTIONS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                className="block py-2 font-brand text-[40px] font-medium leading-[48px] tracking-[-0.03em]"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
