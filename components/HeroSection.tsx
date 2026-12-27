import React from "react";
import { ArrowDown, Github, Linkedin } from "lucide-react";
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

const action = "!min-h-[44px] !px-4 whitespace-nowrap bg-canvas/40 backdrop-blur-sm";
const external = { target: "_blank", rel: "noopener noreferrer" };

export default function HeroSection(props: HeroSectionProps) {
  const { profile } = props;
  const resumeUrl = realUrl(profile.resumeUrl);
  const githubUrl = realUrl(profile.github);
  const linkedinUrl = realUrl(profile.linkedin);

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-canvas text-ink"
    >
      <GlyphLandscape
        src={profile.heroImage || "/assets/template/Background.png"}
        text={landscapeText(props)}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-gradient-to-t from-canvas via-canvas/85 to-transparent"
      />

      <div className="mx-auto w-full max-w-[1200px] px-5 pb-12 pt-32 sm:px-10 sm:pb-16">
        <h1 className="enter font-brand text-[clamp(3rem,10.5vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.045em]">
          {profile.name}
        </h1>
        <div className="mt-6 flex flex-col gap-6 sm:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="enter [animation-delay:0.12s]">
            <p className="text-lg leading-7 sm:text-xl">{profile.role}</p>
            <p className="mt-1 max-w-xl text-base leading-6 text-ink-2">
              {profile.tagline || profile.aboutShort}
            </p>
          </div>
          <div className="enter grid grid-cols-2 gap-2.5 [animation-delay:0.24s] sm:flex sm:flex-wrap">
            <a href="#portfolio" className={`btn btn-primary !min-h-[44px] !px-4 whitespace-nowrap`}>
              View projects
              <ArrowDown className="h-4 w-4" />
            </a>
            <a href="#contact" className={`btn btn-quiet ${action}`}>
              Get in touch
            </a>
            {githubUrl && (
              <a href={githubUrl} {...external} className={`btn btn-quiet ${action}`}>
                <Github className="h-4 w-4" />
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a href={linkedinUrl} {...external} className={`btn btn-quiet ${action}`}>
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </a>
            )}
            {resumeUrl && (
              <a href={resumeUrl} {...external} className={`btn btn-quiet ${action}`}>
                Resume
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
