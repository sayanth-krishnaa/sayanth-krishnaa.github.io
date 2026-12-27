import React from "react";
import { ArrowDown } from "lucide-react";
import { ExploreService, Profile, Skill } from "@/types/portfolio";
import { displayName, realUrl } from "@/lib/display";
import GlyphLandscape from "@/components/GlyphLandscape";

interface HeroSectionProps {
  profile: Profile;
  skills: Skill[];
  services: ExploreService[];
}

/** The landscape is written with the portfolio's own content. */
function landscapeText({ profile, skills, services }: HeroSectionProps): string {
  const calls = { "using-now": "use", learning: "learn", other: "bring" } as const;
  return [
    `const name = "${profile.name}"`,
    `role: "${profile.role}"`,
    `from("${profile.location}")`,
    ...skills.map((skill) => `${calls[skill.category]}("${displayName(skill.name)}")`),
    ...services.map((service) => `await ${service.title.toLowerCase().replace(/\W+/g, "_")}()`),
    "",
  ].join(" ");
}

export default function HeroSection(props: HeroSectionProps) {
  const { profile } = props;
  const resumeUrl = realUrl(profile.resumeUrl);

  return (
    // The glow needs a dark ground, so the hero stays dark in both themes.
    <section
      id="hero"
      data-theme="dark"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-canvas text-ink"
    >
      <GlyphLandscape
        src={profile.heroImage || "/assets/template/Background.png"}
        text={landscapeText(props)}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-canvas via-canvas/80 to-transparent"
      />

      <div className="mx-auto w-full max-w-[1200px] px-5 pb-12 pt-32 sm:px-10 sm:pb-16">
        <h1 className="font-brand text-[clamp(3rem,10.5vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.045em]">
          {profile.name}
        </h1>
        <div className="mt-6 flex flex-col gap-6 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg leading-7 sm:text-xl">{profile.role}</p>
            <p className="mt-1 max-w-xl text-base leading-6 text-ink-2">
              {profile.tagline || profile.aboutShort}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href="#portfolio" className="btn btn-primary !min-h-[44px] !px-5">
              View projects
              <ArrowDown className="h-4 w-4" />
            </a>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-quiet !min-h-[44px] !px-5"
              >
                Resume
              </a>
            )}
            <a href="#contact" className="btn btn-quiet !min-h-[44px] !px-5">
              Get in touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
