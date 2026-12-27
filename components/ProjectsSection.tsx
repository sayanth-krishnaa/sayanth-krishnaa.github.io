"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Github } from "lucide-react";
import { Project } from "@/types/portfolio";
import { displayName, realUrl } from "@/lib/display";
import Section from "@/components/Section";

type Filter = "all" | Project["category"];

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "coded", label: "Coded" },
  { value: "designed", label: "Designed" },
];

const FALLBACK_IMAGE = "/assets/template/image 17.svg";

const cssVars = (vars: Record<string, number>) => vars as React.CSSProperties;

function ProjectFilter({
  value,
  counts,
  onChange,
}: {
  value: Filter;
  counts: Record<Filter, number>;
  onChange: (value: Filter) => void;
}) {
  const index = FILTERS.findIndex((filter) => filter.value === value);
  return (
    <div
      role="group"
      aria-label="Filter projects"
      className="relative grid w-full max-w-[340px] grid-cols-3 rounded-md bg-hover p-1"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-sm bg-active transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {FILTERS.map(({ value: option, label }) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          aria-pressed={value === option}
          className={`relative flex min-h-[34px] items-center justify-center gap-1.5 rounded-sm px-2 text-sm transition-colors [@media(pointer:coarse)]:min-h-[40px] ${
            value === option ? "text-ink" : "text-ink-3 hover:text-ink"
          }`}
        >
          {label}
          <span className="text-xs tabular-nums text-ink-3">{counts[option]}</span>
        </button>
      ))}
    </div>
  );
}

function ProjectLink({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} of ${title}`}
      className="inline-flex items-center gap-1 rounded-sm py-1 text-[15px] font-medium leading-6 underline decoration-ink-3 underline-offset-4 hover:decoration-ink [@media(pointer:coarse)]:py-2.5"
    >
      {label}
      <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

function ProjectItem({
  project,
  index,
  active,
  onFocus,
}: {
  project: Project;
  index: number;
  active: boolean;
  onFocus: () => void;
}) {
  const demoUrl = realUrl(project.demoUrl);
  const githubUrl = realUrl(project.githubUrl);
  const src = project.image || FALLBACK_IMAGE;

  return (
    <li
      className="roll-item"
      data-active={active || undefined}
      style={cssVars({ "--offset": index })}
      onFocus={onFocus}
    >
      <div className="roll-picture">
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
        <img src={src} alt="" className="roll-glow" />
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
        <img src={src} alt="" className="roll-image" />
      </div>
      <div className="roll-text">
        <h3 className="break-words font-brand text-[30px] font-medium leading-9 tracking-[-0.03em] lg:text-[52px] lg:leading-[56px]">
          {project.title}
        </h3>
        <p className="mt-2 line-clamp-4 max-w-xl text-base leading-6 text-ink-2 md:mt-4 md:line-clamp-none">
          {project.description}
        </p>
        <p className="mt-2 text-[15px] leading-6 text-ink-3 md:mt-3">
          {[displayName(project.category.toUpperCase()), ...project.tags].join(", ")}
        </p>
        {(demoUrl || githubUrl) && (
          <div className="mt-2 flex flex-wrap gap-x-6 md:mt-4">
            {demoUrl && <ProjectLink href={demoUrl} label="Live demo" title={project.title} />}
            {githubUrl && <ProjectLink href={githubUrl} label="Source" title={project.title} />}
          </div>
        )}
      </div>
    </li>
  );
}

/**
 * One project fills the screen at a time. The frame is sticky inside a tall
 * track, the browser snaps to one stop per project, and the scroll position
 * between stops rolls the projects round like a drum.
 */
function ProjectRoll({
  projects,
  filter,
  header,
}: {
  projects: Project[];
  filter: Filter;
  header: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const last = Math.max(0, projects.length - 1);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const element = track.current;
    if (!element) return;
    const items = Array.from(element.querySelectorAll<HTMLElement>(".roll-item"));
    const roll = ({ progress }: ScrollTrigger) => {
      const position = progress * last;
      items.forEach((item, index) => item.style.setProperty("--offset", `${index - position}`));
      setActive(Math.round(position));
    };
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top top",
      end: "bottom bottom",
      onUpdate: roll,
      onRefresh: roll,
    });
    // The list changed height, so everything below it has moved.
    ScrollTrigger.refresh();
    return () => trigger.kill();
  }, [filter, last]);

  const goTo = (index: number) => {
    track.current?.children[index]?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={track} className="roll-track" style={cssVars({ "--count": last + 1 })}>
      {projects.map((project, index) => (
        <div
          key={project.id}
          aria-hidden="true"
          className="roll-stop"
          style={cssVars({ "--index": index })}
        />
      ))}
      <div className="roll-frame">
        {header}
        {projects.length === 0 && (
          <p className="mt-8 text-base text-ink-3">No {filter} projects yet.</p>
        )}
        {/* The key replays the entrance; the header stays so its pill can slide. */}
        <ul key={filter} className="roll-items">
          {projects.map((project, index) => (
            <ProjectItem
              key={project.id}
              project={project}
              index={index}
              active={index === active}
              onFocus={() => index !== active && goTo(index)}
            />
          ))}
        </ul>
        {projects.length > 1 && (
          <div className="roll-rail">
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show ${project.title}`}
                aria-current={index === active || undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectsSection({
  projects,
  githubUrl,
}: {
  projects: Project[];
  githubUrl: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const section = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const profileUrl = realUrl(githubUrl);
  const matches = (value: Filter) =>
    projects.filter((project) => value === "all" || project.category === value);
  const visible = matches(filter).sort((a, b) => Number(b.featured) - Number(a.featured));

  // A new filter starts from its first project.
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    section.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [filter]);

  if (projects.length === 0) {
    return (
      <Section id="portfolio" title="Projects">
        <div className="flex flex-col items-start">
          <p className="text-xl leading-8 sm:text-2xl sm:leading-9">Projects are on their way.</p>
          {profileUrl && (
            <>
              <p className="mt-2 text-base leading-6 text-ink-3">
                Until then, the code is on GitHub.
              </p>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-quiet mt-5"
              >
                <Github className="h-4 w-4" />
                Open GitHub
              </a>
            </>
          )}
        </div>
      </Section>
    );
  }

  const header = (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <h2
        id="portfolio-title"
        className="font-brand text-[36px] font-medium leading-[42px] tracking-[-0.035em] sm:text-[52px] sm:leading-[58px]"
      >
        Projects
      </h2>
      <ProjectFilter
        value={filter}
        counts={{
          all: projects.length,
          coded: matches("coded").length,
          designed: matches("designed").length,
        }}
        onChange={setFilter}
      />
    </div>
  );

  return (
    <section ref={section} id="portfolio" aria-labelledby="portfolio-title" className="roll">
      <ProjectRoll projects={visible} filter={filter} header={header} />
    </section>
  );
}
