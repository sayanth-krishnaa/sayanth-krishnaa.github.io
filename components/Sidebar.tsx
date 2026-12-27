"use client";

import React from "react";
import Link from "next/link";
import {
  FolderGit2,
  Github,
  Home,
  Layers,
  Linkedin,
  LucideIcon,
  Mail,
  PenLine,
  ShieldCheck,
  User,
} from "lucide-react";
import { Profile } from "@/types/portfolio";
import { realUrl } from "@/lib/display";
import ThemeToggle from "@/components/ThemeToggle";

export const SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "hero", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "portfolio", label: "Projects", icon: FolderGit2 },
  { id: "contact", label: "Contact", icon: Mail },
];

interface SidebarProps {
  profile: Profile;
  active: string;
  /** Collapse to an icon rail on medium widths. */
  collapsible?: boolean;
  onNavigate?: () => void;
}

export default function Sidebar({ profile, active, collapsible, onNavigate }: SidebarProps) {
  // In the rail, labels stay available to screen readers and as tooltips.
  const label = collapsible ? "sr-only wide:not-sr-only" : "";
  const row = collapsible ? "row justify-center wide:justify-start" : "row";
  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  const links = [
    { href: realUrl(profile.github), label: "GitHub", icon: Github },
    { href: realUrl(profile.linkedin), label: "LinkedIn", icon: Linkedin },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-3">
      <a
        href="#hero"
        onClick={onNavigate}
        className={`flex items-center gap-2.5 rounded-md py-1 ${
          collapsible ? "justify-center wide:justify-start wide:px-1" : "px-1"
        }`}
      >
        <span
          aria-hidden="true"
          className="grid h-9 w-9 flex-none place-items-center rounded-md bg-ink font-mono text-[13px] font-medium"
        >
          <span className="text-[rgb(var(--canvas))]">{initials}</span>
        </span>
        <span className={`min-w-0 ${label}`}>
          <span className="block truncate font-brand text-[15px] font-medium leading-5">
            {profile.name}
          </span>
          <span className="block truncate text-xs leading-4 text-ink-3">{profile.location}</span>
        </span>
      </a>

      <a
        href="#contact"
        onClick={onNavigate}
        title="New message"
        className={`btn btn-quiet mt-4 !min-h-[40px] bg-layer-2 ${collapsible ? "!px-0 wide:!px-3" : ""}`}
      >
        <PenLine className="h-4 w-4 flex-none" />
        <span className={label}>New message</span>
      </a>

      <nav aria-label="Sections" className="mt-4 space-y-0.5">
        {SECTIONS.map(({ id, label: text, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={onNavigate}
            title={text}
            aria-current={active === id ? "location" : undefined}
            className={row}
          >
            <Icon className="h-4 w-4 flex-none" />
            <span className={label}>{text}</span>
          </a>
        ))}
      </nav>

      <div className="mt-6 space-y-0.5">
        <p className={`px-2.5 pb-1.5 text-[13px] text-ink-3 ${collapsible ? "hidden wide:block" : ""}`}>
          Elsewhere
        </p>
        {links.map(({ href, label: text, icon: Icon }) =>
          href ? (
            <a
              key={text}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              title={text}
              className={row}
            >
              <Icon className="h-4 w-4 flex-none" />
              <span className={label}>{text}</span>
            </a>
          ) : null
        )}
      </div>

      <div className="mt-auto space-y-0.5 pt-6">
        <ThemeToggle className={row} labelClassName={label} />
        <Link href="/admin" title="Admin" className={row}>
          <ShieldCheck className="h-4 w-4 flex-none" />
          <span className={label}>Admin</span>
        </Link>
      </div>
    </div>
  );
}
