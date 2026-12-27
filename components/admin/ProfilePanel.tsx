"use client";

import React from "react";
import { Profile } from "@/types/portfolio";
import { PanelProps } from "./api";
import { Field, PanelHeader, SaveBar } from "./ui";
import { useDraft } from "./useDraft";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-5 border-t-hair border-line-strong py-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <h2 className="text-lg font-medium leading-7">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function ProfilePanel({
  value,
  save,
  onDirty,
}: PanelProps<Profile> & { onDirty: (dirty: boolean) => void }) {
  const { draft, setDraft, dirty, error, saving, discard, submit } = useDraft(value, onDirty);
  const bind = (key: keyof Profile) => ({
    value: draft[key],
    onChange: (next: string) => setDraft({ ...draft, [key]: next }),
  });
  const wide = "sm:col-span-2";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(() => save(draft, "Profile saved"));
      }}
    >
      <PanelHeader title="Profile" />
      <Group title="Introduction">
        <Field label="Name" required {...bind("name")} />
        <Field label="Role" required {...bind("role")} />
        <Field label="Tagline" required className={wide} {...bind("tagline")} />
        <Field
          label="Short bio"
          hint="Shown in the hero only when the tagline is empty."
          rows={2}
          className={wide}
          {...bind("aboutShort")}
        />
        <Field label="About" rows={7} className={wide} {...bind("aboutFull")} />
      </Group>
      <Group title="Hero picture">
        <Field
          label="Picture address"
          hint="Pictures with a clear outline, such as mountains or a skyline, work best."
          className={wide}
          {...bind("heroImage")}
        />
        {draft.heroImage && (
          // eslint-disable-next-line @next/next/no-img-element -- CMS images can come from any host
          <img
            src={draft.heroImage}
            alt="Hero picture preview"
            className="aspect-[16/7] w-full rounded-lg bg-layer-2 object-cover sm:col-span-2"
          />
        )}
      </Group>
      <Group title="Contact">
        <Field label="Email" type="email" required {...bind("email")} />
        <Field label="Phone" type="tel" {...bind("phone")} />
        <Field label="Location" className={wide} {...bind("location")} />
      </Group>
      <Group title="Links">
        <Field label="GitHub" {...bind("github")} />
        <Field label="LinkedIn" {...bind("linkedin")} />
        <Field
          label="Resume"
          hint="Leave as # to hide the button."
          className={wide}
          {...bind("resumeUrl")}
        />
      </Group>
      <SaveBar dirty={dirty} saving={saving} error={error} onDiscard={discard} />
    </form>
  );
}
