"use client";

import React, { useState } from "react";
import { ExternalLink, FolderGit2, Github } from "lucide-react";
import { Project } from "@/types/portfolio";
import { displayName, realUrl } from "@/lib/display";
import Section from "@/components/Section";

type Filter = "all" | Project["category"];

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "coded", label: "Coded" },
  { value: "designed", label: "Designed" },
];

function ProjectCard({ project }: { project: Project }) {
  const demoUrl = realUrl(project.demoUrl);
  const githubUrl = realUrl(project.githubUrl);

  return (
    <li className="card flex flex-col overflow-hidden">
      <div className="aspect-[16/10] overflow-hidden border-b-hair border-line bg-layer-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
        <img
          src={project.image || "/assets/template/image 17.svg"}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-medium leading-6">{project.title}</h3>
          <span className="badge mt-0.5 flex-none">{displayName(project.category.toUpperCase())}</span>
        </div>
        <p className="mt-2 text-[15px] leading-6 text-ink-3">{project.description}</p>
        {project.tags.length > 0 && (
          <p className="mb-5 mt-4 font-mono text-[13px] leading-5 text-ink-2">
            {project.tags.join(", ")}
          </p>
        )}
        {(demoUrl || githubUrl) && (
          <div className="mt-auto flex flex-wrap gap-2">
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live demo of ${project.title}`}
                className="btn btn-primary"
              >
                <ExternalLink className="h-4 w-4" />
                Live demo
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Source code of ${project.title}`}
                className="btn btn-quiet"
              >
                <Github className="h-4 w-4" />
                Source
              </a>
            )}
          </div>
        )}
      </div>
    </li>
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
  const profileUrl = realUrl(githubUrl);
  const matches = (value: Filter) =>
    projects.filter((project) => value === "all" || project.category === value);
  const visible = matches(filter).sort((a, b) => Number(b.featured) - Number(a.featured));

  if (projects.length === 0) {
    return (
      <Section id="portfolio" title="Projects">
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
          <FolderGit2 className="h-6 w-6 text-ink-3" aria-hidden="true" />
          <p className="mt-4 text-base font-medium leading-6">Projects are on their way</p>
          {profileUrl && (
            <>
              <p className="mt-1 text-[15px] leading-6 text-ink-3">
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
    <Section id="portfolio" title="Projects">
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
        <ul className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visible.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-[15px] text-ink-3">No {filter} projects yet.</p>
      )}
    </Section>
  );
}
