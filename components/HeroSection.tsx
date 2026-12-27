import React from "react";
import { ExploreService, Profile, Skill } from "@/types/portfolio";
import { displayName, realUrl } from "@/lib/display";
import CodeImage from "@/components/CodeImage";
import HeroComposer from "@/components/HeroComposer";

interface HeroSectionProps {
  profile: Profile;
  skills: Skill[];
  services: ExploreService[];
}

/** The hero picture is lettered with the portfolio's own content. */
function letteringPhrases({ profile, skills, services }: HeroSectionProps): string[] {
  const calls = { "using-now": "use", learning: "learn", other: "bring" } as const;
  return [
    `const name = "${profile.name}"`,
    `role: "${profile.role}"`,
    `from("${profile.location}")`,
    ...skills.map((skill) => `${calls[skill.category]}("${displayName(skill.name)}")`),
    ...services.map((service) => `await ${service.title.toLowerCase().replace(/\W+/g, "_")}()`),
  ];
}

export default function HeroSection(props: HeroSectionProps) {
  const { profile } = props;

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[calc(100svh-56px)] flex-col justify-end overflow-hidden md:min-h-[100svh]"
    >
      <CodeImage
        src={profile.heroImage || "/assets/template/Background.png"}
        phrases={letteringPhrases(props)}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62%] w-full font-mono [mask-image:linear-gradient(to_bottom,black_45%,transparent)] sm:h-[74%]"
      />

      <div className="mx-auto w-full max-w-[880px] px-5 pb-8 pt-[34svh] sm:px-10 sm:pb-12">
        <h1 className="font-brand text-[clamp(2.75rem,8.5vw,5.25rem)] font-medium leading-[1.02] tracking-[-0.035em]">
          {profile.name}
        </h1>
        <p className="mt-4 text-lg leading-7 text-ink sm:text-xl">{profile.role}</p>
        <p className="mt-1 max-w-xl text-base leading-6 text-ink-2">
          {profile.tagline || profile.aboutShort}
        </p>
        <HeroComposer
          firstName={profile.name.split(" ")[0]}
          resumeUrl={realUrl(profile.resumeUrl)}
        />
      </div>
    </section>
  );
}
