"use client";

import React from "react";
import { ExploreService } from "@/types/portfolio";
import { displayName } from "@/lib/display";
import ServiceIcon from "@/components/ServiceIcon";
import { PanelProps } from "./api";
import { Field, PanelHeader, SaveBar } from "./ui";
import { useDraft } from "./useDraft";

export default function ServicesPanel({
  value,
  save,
  onDirty,
}: PanelProps<ExploreService[]> & { onDirty: (dirty: boolean) => void }) {
  const { draft, setDraft, dirty, error, saving, discard, submit } = useDraft(value, onDirty);
  const change = (id: string, patch: Partial<ExploreService>) =>
    setDraft(draft.map((service) => (service.id === id ? { ...service, ...patch } : service)));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(() => save(draft, "Services saved"));
      }}
    >
      <PanelHeader title="Services" />
      {draft.map((service) => (
        <section
          key={service.id}
          className="grid gap-5 border-t-hair border-line-strong py-8 lg:grid-cols-[200px_minmax(0,1fr)]"
        >
          <h2 className="flex items-start gap-3 text-lg font-medium leading-7">
            <span className="grid h-7 w-6 flex-none place-items-center">
              <ServiceIcon icon={service.icon} />
            </span>
            {displayName(service.title) || "Untitled"}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Title"
              required
              value={service.title}
              onChange={(title) => change(service.id, { title })}
            />
            <Field
              label="Icon address"
              value={service.icon}
              onChange={(icon) => change(service.id, { icon })}
            />
            <Field
              label="Description"
              required
              rows={3}
              className="sm:col-span-2"
              value={service.description}
              onChange={(description) => change(service.id, { description })}
            />
          </div>
        </section>
      ))}
      <SaveBar dirty={dirty} saving={saving} error={error} onDiscard={discard} />
    </form>
  );
}
