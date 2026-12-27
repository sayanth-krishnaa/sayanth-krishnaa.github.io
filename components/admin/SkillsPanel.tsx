"use client";

import React, { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Skill, SkillCategory } from "@/types/portfolio";
import { displayName } from "@/lib/display";
import SkillIcon, { SKILL_ICON_NAMES } from "@/components/SkillIcon";
import { PanelProps } from "./api";
import { Choice, ConfirmDialog, ErrorNote, Field, PanelHeader, Sheet } from "./ui";

const GROUPS: { value: SkillCategory; label: string }[] = [
  { value: "using-now", label: "Using now" },
  { value: "learning", label: "Learning" },
  { value: "other", label: "Other skills" },
];

function SkillForm({
  skill,
  onSave,
  onDelete,
}: {
  skill: Skill;
  onSave: (skill: Skill) => Promise<string | null>;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState(skill);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setError(await onSave({ ...draft, name: draft.name.trim() }));
        setSaving(false);
      }}
    >
      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <Field
          label="Name"
          required
          pattern=".*\S.*"
          value={draft.name}
          onChange={(name) => setDraft({ ...draft, name })}
        />
        <Choice
          label="Group"
          value={draft.category}
          options={GROUPS}
          onChange={(category) => setDraft({ ...draft, category })}
        />
        <fieldset>
          <legend className="text-sm leading-5 text-ink-2">Icon</legend>
          <div className="mt-1.5 grid grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-2">
            {SKILL_ICON_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={draft.icon === name}
                onClick={() => setDraft({ ...draft, icon: name })}
                className="grid aspect-square place-items-center rounded-md border-hair border-line-strong hover:bg-hover aria-pressed:bg-active aria-pressed:outline aria-pressed:outline-2 aria-pressed:outline-accent"
              >
                <SkillIcon icon={name} />
              </button>
            ))}
          </div>
        </fieldset>
        <Field
          label="Or a picture address"
          value={SKILL_ICON_NAMES.includes(draft.icon) ? "" : draft.icon}
          placeholder="/assets/template/git.svg"
          onChange={(icon) => setDraft({ ...draft, icon: icon || "code2" })}
        />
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
            Save skill
          </button>
        </div>
      </div>
    </form>
  );
}

export default function SkillsPanel({ value, save }: PanelProps<Skill[]>) {
  const [editing, setEditing] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState<Skill | null>(null);
  const isNew = editing !== null && !value.some((skill) => skill.id === editing.id);
  const add = (category: SkillCategory) =>
    setEditing({ id: `sk-${Date.now()}`, name: "", category, icon: "code2" });

  const store = async (skill: Skill) => {
    const next = isNew
      ? [...value, skill]
      : value.map((current) => (current.id === skill.id ? skill : current));
    const error = await save(next, isNew ? "Skill added" : "Skill saved");
    if (!error) setEditing(null);
    return error;
  };

  return (
    <>
      <PanelHeader title="Skills">
        <button type="button" onClick={() => add("using-now")} className="btn btn-primary">
          <Plus className="h-4 w-4" />
          Add skill
        </button>
      </PanelHeader>

      {GROUPS.map(({ value: category, label }) => {
        const group = value.filter((skill) => skill.category === category);
        return (
          <section
            key={category}
            className="grid gap-4 border-t-hair border-line-strong py-8 lg:grid-cols-[200px_minmax(0,1fr)]"
          >
            <h2 className="text-lg font-medium leading-7">{label}</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {group.map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setEditing(skill)}
                  className="flex min-h-[52px] min-w-0 items-center gap-3 rounded-md border-hair border-line-strong px-3 text-left text-[15px] font-medium leading-5 hover:bg-hover"
                >
                  <span className="grid w-6 flex-none place-items-center">
                    <SkillIcon icon={skill.icon} />
                  </span>
                  <span className="min-w-0 break-words">{displayName(skill.name)}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => add(category)}
                aria-label={`Add to ${label}`}
                className="flex min-h-[52px] items-center gap-3 rounded-md px-3 text-[15px] leading-5 text-ink-3 hover:bg-hover hover:text-ink"
              >
                <Plus className="h-4 w-6 flex-none" />
                Add
              </button>
            </div>
          </section>
        );
      })}

      {editing && (
        <Sheet title={isNew ? "New skill" : "Edit skill"} onClose={() => setEditing(null)}>
          <SkillForm
            skill={editing}
            onSave={store}
            onDelete={isNew ? undefined : () => setDeleting(editing)}
          />
        </Sheet>
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${displayName(deleting.name)}?`}
          action="Delete skill"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            const next = value.filter((skill) => skill.id !== deleting.id);
            const error = await save(next, "Skill deleted");
            if (!error) setEditing(null);
            return error;
          }}
        />
      )}
    </>
  );
}
