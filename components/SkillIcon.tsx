import React from "react";
import { Code2, Globe, Languages, LucideIcon, Users, Zap } from "lucide-react";

/** Icon identifiers used by the CMS, resolved to artwork already in the repo. */
const ARTWORK: Record<string, string> = {
  react: "/assets/template/Group 14.svg",
  nodejs: "/assets/template/node.svg",
  mongodb: "/assets/template/mongo.svg",
  typescript: "/assets/template/typescript-seeklogo.com 2.svg",
  html: "/assets/template/Group 12.svg",
  css: "/assets/template/Group 13.svg",
  javascript: "/assets/template/Group.svg",
  bootstrap: "/assets/template/bootstrap.svg",
  git: "/assets/template/git.svg",
  figma: "/assets/template/figma.svg",
};

const GLYPHS: Record<string, LucideIcon> = {
  languages: Languages,
  users: Users,
  zap: Zap,
  globe: Globe,
};

/** Names the CMS can offer in its icon picker. */
export const SKILL_ICON_NAMES = [
  "tailwind",
  "nextjs",
  ...Object.keys(ARTWORK),
  ...Object.keys(GLYPHS),
  "code2",
];

export default function SkillIcon({ icon }: { icon: string }) {
  if (icon === "tailwind") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#38BDF8" aria-hidden="true">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.91 1.35C13.39 10.85 14.5 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.15 14.5 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.91 1.35C8.39 16.85 9.5 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.15 9.5 12 7 12Z" />
      </svg>
    );
  }
  if (icon === "nextjs") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="10" className="fill-ink" />
        <path
          d="M8.75 16V8.25L16.5 18.5M15.25 8v6"
          fill="none"
          stroke="rgb(var(--canvas))"
          strokeWidth="1.6"
        />
      </svg>
    );
  }

  const src = icon.startsWith("/") || /^https?:/.test(icon) ? icon : ARTWORK[icon];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- CMS icons can come from any host
    return <img src={src} alt="" className="h-6 w-6 object-contain" loading="lazy" />;
  }
  const Glyph = GLYPHS[icon] ?? Code2;
  return <Glyph className="h-5 w-5 text-ink-2" aria-hidden="true" />;
}
