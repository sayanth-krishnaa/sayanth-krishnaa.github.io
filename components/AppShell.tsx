"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { Profile } from "@/types/portfolio";
import Sidebar, { SECTIONS } from "@/components/Sidebar";

interface MessageDraft {
  draft: string;
  setDraft: (value: string) => void;
}

const DraftContext = createContext<MessageDraft>({ draft: "", setDraft: () => {} });

/** The message being written, shared by the hero composer and the contact form. */
export const useMessageDraft = () => useContext(DraftContext);

function useActiveSection(): string {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    // A thin band just above the middle of the viewport decides the section.
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id);
      },
      { rootMargin: "-40% 0px -58% 0px" }
    );
    SECTIONS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return active;
}

export default function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const [draft, setDraft] = useState("");
  const active = useActiveSection();
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();
  const context = useMemo(() => ({ draft, setDraft }), [draft]);

  useEffect(() => {
    // The drawer only exists on phones; do not leave it open after a rotation.
    const media = window.matchMedia("(min-width: 768px)");
    media.addEventListener("change", closeDrawer);
    return () => media.removeEventListener("change", closeDrawer);
  }, []);

  return (
    <DraftContext.Provider value={context}>
      <a
        href="#main"
        className="btn btn-primary sr-only focus:not-sr-only focus:!fixed focus:left-3 focus:top-3 focus:z-50 focus:!px-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b-hair border-line bg-canvas/85 px-4 backdrop-blur-xl md:hidden">
        <a href="#hero" className="font-brand text-[15px] font-medium">
          {profile.name}
        </a>
        <button
          type="button"
          onClick={() => drawer.current?.showModal()}
          aria-label="Open menu"
          className="-mr-2 grid h-11 w-11 place-items-center rounded-md"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      <dialog
        ref={drawer}
        aria-label="Menu"
        className="drawer bg-sidebar text-ink"
        onClick={(event) => {
          // Clicks on the backdrop target the dialog element itself.
          if (event.target === event.currentTarget) closeDrawer();
        }}
      >
        <Sidebar profile={profile} active={active} onNavigate={closeDrawer} />
      </dialog>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-16 border-r-hair border-line bg-sidebar md:block wide:w-64">
        <Sidebar profile={profile} active={active} collapsible />
      </aside>

      <main id="main" className="md:pl-16 wide:pl-64">
        {children}
      </main>
    </DraftContext.Provider>
  );
}
