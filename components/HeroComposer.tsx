"use client";

import React from "react";
import { ArrowUp, FileText, FolderGit2 } from "lucide-react";
import { useMessageDraft } from "@/components/AppShell";

/** Start a message here; the contact form picks up the same draft. */
export default function HeroComposer({
  firstName,
  resumeUrl,
}: {
  firstName: string;
  resumeUrl?: string;
}) {
  const { draft, setDraft } = useMessageDraft();

  const continueToContact = (event: React.FormEvent) => {
    event.preventDefault();
    document.getElementById("contact")?.scrollIntoView();
    // A drafted message only needs the sender; an empty one starts at the top.
    const next = document.getElementById(draft.trim() ? "contact-name" : "contact-message");
    next?.focus({ preventScroll: true });
  };

  return (
    <form
      onSubmit={continueToContact}
      className="surface mt-8 rounded-panel p-3 focus-within:shadow-[0_0_0_1px_var(--line-strong),var(--lift)]"
    >
      <label htmlFor="hero-message" className="sr-only">
        Message to {firstName}
      </label>
      <textarea
        id="hero-message"
        rows={2}
        maxLength={2000}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder={`Tell ${firstName} what you want to build`}
        className="composer-input block w-full resize-none bg-transparent px-2 pt-1 text-[15px] leading-6 outline-none"
      />
      <div className="mt-2 flex items-center gap-2">
        <a href="#portfolio" className="btn btn-quiet">
          <FolderGit2 className="h-4 w-4" />
          View projects
        </a>
        {resumeUrl && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-quiet"
          >
            <FileText className="h-4 w-4" />
            Resume
          </a>
        )}
        <button
          type="submit"
          aria-label="Continue to contact form"
          title="Continue to contact form"
          className="btn btn-primary ml-auto w-9 !rounded-full !p-0 [corner-shape:round] [@media(pointer:coarse)]:w-11"
        >
          <ArrowUp className="h-[18px] w-[18px]" />
        </button>
      </div>
    </form>
  );
}
