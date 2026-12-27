"use client";

import React, { useState } from "react";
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

function ProjectRow({
  project,
  active,
  onActivate,
}: {
  project: Project;
  active: boolean;
  onActivate: () => void;
}) {
  const demoUrl = realUrl(project.demoUrl);
  const githubUrl = realUrl(project.githubUrl);

  return (
    <li
      onPointerEnter={onActivate}
      onFocus={onActivate}
      className="border-t-hair border-line-strong py-8 lg:py-10"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
      <img
        src={project.image || FALLBACK_IMAGE}
        alt=""
        loading="lazy"
        className="mb-6 aspect-[16/10] w-full rounded-lg object-cover md:hidden"
      />
      <h3
        className={`break-words font-brand text-[32px] font-medium leading-[38px] tracking-[-0.03em] transition-colors duration-300 lg:text-[44px] lg:leading-[50px] ${
          active ? "" : "md:text-ink-3"
        }`}
      >
        {project.title}
      </h3>
      <p className="mt-3 max-w-xl text-base leading-6 text-ink-2">{project.description}</p>
      <p className="mt-3 text-[15px] leading-6 text-ink-3">
        {[displayName(project.category.toUpperCase()), ...project.tags].join(", ")}
      </p>
      {(demoUrl || githubUrl) && (
        <div className="mt-3 flex flex-wrap gap-x-6">
          {demoUrl && <ProjectLink href={demoUrl} label="Live demo" title={project.title} />}
          {githubUrl && <ProjectLink href={githubUrl} label="Source" title={project.title} />}
        </div>
      )}
    </li>
  );
}

/** Wide screens only. Pictures hang in 3D space and swing in as projects are pointed at. */
function ProjectStage({ projects, activeId }: { projects: Project[]; activeId: string }) {
  const activeIndex = projects.findIndex((project) => project.id === activeId);

  return (
    <div aria-hidden="true" className="hidden md:block">
      <div className="stage">
        {projects.map((project, index) => {
          const src = project.image || FALLBACK_IMAGE;
          const place = index === activeIndex ? "active" : index < activeIndex ? "before" : "after";
          return (
            <div key={project.id} className="stage-panel" data-place={place}>
              {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
              <img src={src} alt="" loading="lazy" className="stage-glow" />
              {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
              <img src={src} alt="" loading="lazy" className="stage-picture" />
            </div>
          );
        })}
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
  const [pointedId, setPointedId] = useState<string | null>(null);
  const profileUrl = realUrl(githubUrl);
  const matches = (value: Filter) =>
    projects.filter((project) => value === "all" || project.category === value);
  const visible = matches(filter).sort((a, b) => Number(b.featured) - Number(a.featured));
  const active = visible.find((project) => project.id === pointedId) ?? visible[0];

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

  return (
    <Section id="portfolio" title="Projects" stacked>
      <div
        role="group"
        aria-label="Filter projects"
        className="mt-6 inline-flex rounded-md bg-hover p-1"
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`flex min-h-[32px] items-center gap-2 rounded-sm px-3 text-sm transition-colors [@media(pointer:coarse)]:min-h-[40px] ${
              filter === value ? "bg-active text-ink" : "text-ink-3 hover:text-ink"
            }`}
          >
            {label}
            <span className="text-xs tabular-nums text-ink-3">{matches(value).length}</span>
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid md:grid-cols-2 md:gap-10 lg:gap-16">
          <ul>
            {visible.map((project) => (
              <ProjectRow
                key={project.id}
                project={project}
                active={project.id === active.id}
                onActivate={() => setPointedId(project.id)}
              />
            ))}
          </ul>
          <ProjectStage projects={visible} activeId={active.id} />
        </div>
      ) : (
        <p className="mt-8 text-[15px] text-ink-3">No {filter} projects yet.</p>
      )}
    </Section>
  );
}
