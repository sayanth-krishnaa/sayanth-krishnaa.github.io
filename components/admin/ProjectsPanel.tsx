"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { Project } from "@/types/portfolio";
import { displayName } from "@/lib/display";
import { PanelProps } from "./api";
import { Choice, ConfirmDialog, ErrorNote, Field, PanelHeader, Sheet } from "./ui";

const FALLBACK_IMAGE = "/assets/template/image 17.svg";

function ProjectForm({
  project,
  onSave,
  onDelete,
}: {
  project: Project;
  onSave: (project: Project) => Promise<string | null>;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState(project);
  // Kept as typed, and split only on save, so spaces and commas can be entered.
  const [tags, setTags] = useState(project.tags.join(", "));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const change = (patch: Partial<Project>) => setDraft({ ...draft, ...patch });

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setError(
          await onSave({
            ...draft,
            image: draft.image.trim() || FALLBACK_IMAGE,
            tags: tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
          })
        );
        setSaving(false);
      }}
    >
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
        <img
          src={draft.image || FALLBACK_IMAGE}
          alt="Project picture preview"
          className="aspect-[16/10] w-full rounded-lg bg-layer-2 object-cover"
        />
        <Field
          label="Picture address"
          value={draft.image}
          onChange={(image) => change({ image })}
        />
        <Field
          label="Title"
          required
          value={draft.title}
          onChange={(title) => change({ title })}
        />
        <Field
          label="Description"
          required
          rows={4}
          value={draft.description}
          onChange={(description) => change({ description })}
        />
        <Choice
          label="Type"
          value={draft.category}
          options={[
            { value: "coded", label: "Coded" },
            { value: "designed", label: "Designed" },
          ]}
          onChange={(category) => change({ category })}
        />
        <Field
          label="Tags"
          hint="Separate them with commas."
          value={tags}
          placeholder="React, Tailwind CSS"
          onChange={setTags}
        />
        <Field
          label="Live demo link"
          value={draft.demoUrl}
          onChange={(demoUrl) => change({ demoUrl })}
        />
        <Field
          label="Source code link"
          value={draft.githubUrl}
          onChange={(githubUrl) => change({ githubUrl })}
        />
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px] leading-6">
          <input
            type="checkbox"
            checked={draft.featured}
            onChange={(event) => change({ featured: event.target.checked })}
            className="h-5 w-5 accent-[rgb(var(--accent-soft))]"
          />
          Show before other projects
        </label>
      </div>
      <div className="space-y-3 border-t-hair border-line p-4">
        <ErrorNote>{error}</ErrorNote>
        <div className="flex items-center gap-2.5">
          {onDelete && (
            <button type="button" onClick={onDelete} className="btn btn-danger">
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
          <button type="submit" disabled={saving} className="btn btn-primary ml-auto">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save project
          </button>
        </div>
      </div>
    </form>
  );
}

export default function ProjectsPanel({ value, save }: PanelProps<Project[]>) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [moving, setMoving] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const isNew = editing !== null && !value.some((project) => project.id === editing.id);

  const add = () =>
    setEditing({
      id: `proj-${Date.now()}`,
      title: "",
      category: "coded",
      description: "",
      image: "",
      demoUrl: "",
      githubUrl: "",
      tags: [],
      featured: false,
    });

  const store = async (project: Project) => {
    const next = isNew
      ? [...value, project]
      : value.map((current) => (current.id === project.id ? project : current));
    const error = await save(next, isNew ? "Project added" : "Project saved");
    if (!error) setEditing(null);
    return error;
  };

  const move = async (index: number, by: number) => {
    const next = [...value];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setMoving(true);
    setMoveError(await save(next, "Order saved"));
    setMoving(false);
  };

  return (
    <>
      <PanelHeader title="Projects">
        <button type="button" onClick={add} className="btn btn-primary">
          <Plus className="h-4 w-4" />
          Add project
        </button>
      </PanelHeader>
      <ErrorNote>{moveError}</ErrorNote>

      {value.length === 0 ? (
        <p className="border-t-hair border-line-strong py-8 text-base leading-6 text-ink-3">
          No projects yet. The first one you add appears on the site right away.
        </p>
      ) : (
        <ul>
          {value.map((project, index) => (
            <li
              key={project.id}
              className="flex items-center gap-2 border-t-hair border-line-strong py-3"
            >
              <button
                type="button"
                onClick={() => setEditing(project)}
                className="-mx-2 flex min-w-0 flex-1 items-center gap-4 rounded-md p-2 text-left hover:bg-hover"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host */}
                <img
                  src={project.image || FALLBACK_IMAGE}
                  alt=""
                  className="h-14 w-[84px] flex-none rounded-sm bg-layer-2 object-cover"
                />
                <span className="min-w-0">
                  <span className="block break-words text-base font-medium leading-6">
                    {project.title}
                  </span>
                  <span className="block text-sm leading-5 text-ink-3">
                    {displayName(project.category.toUpperCase())}
                    {project.featured && ", shown first"}
                  </span>
                </span>
              </button>
              <button
                type="button"
                disabled={moving || index === 0}
                onClick={() => move(index, -1)}
                aria-label={`Move ${project.title} up`}
                className="icon-btn"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={moving || index === value.length - 1}
                onClick={() => move(index, 1)}
                aria-label={`Move ${project.title} down`}
                className="icon-btn"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Sheet title={isNew ? "New project" : "Edit project"} onClose={() => setEditing(null)}>
          <ProjectForm
            project={editing}
            onSave={store}
            onDelete={isNew ? undefined : () => setDeleting(editing)}
          />
        </Sheet>
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.title}?`}
          action="Delete project"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            const next = value.filter((project) => project.id !== deleting.id);
            const error = await save(next, "Project deleted");
            if (!error) setEditing(null);
            return error;
          }}
        />
      )}
    </>
  );
}
