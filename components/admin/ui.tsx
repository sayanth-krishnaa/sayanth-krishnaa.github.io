"use client";

import React, { useEffect, useId, useRef } from "react";
import { AlertCircle, Loader2, X } from "lucide-react";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">;

/** Labelled text input or textarea. Reports plain strings. */
export function Field({
  label,
  hint,
  rows,
  onChange,
  className = "",
  ...input
}: InputProps & {
  label: string;
  hint?: string;
  /** Renders a textarea with this many rows. */
  rows?: number;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const shared = {
    id,
    className: "field mt-1.5",
    "aria-describedby": hint ? `${id}-hint` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm leading-5 text-ink-2">
        {label}
      </label>
      {rows ? (
        <textarea
          {...shared}
          rows={rows}
          value={input.value}
          required={input.required}
          placeholder={input.placeholder}
        />
      ) : (
        <input type="text" {...input} {...shared} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-5 text-ink-3">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A small set of exclusive choices with a pill that slides to the chosen one. */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const name = useId();
  const index = options.findIndex((option) => option.value === value);
  return (
    <fieldset>
      <legend className="text-sm leading-5 text-ink-2">{label}</legend>
      <div
        className="relative mt-1.5 grid rounded-md bg-hover p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 rounded-sm bg-active transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
          style={{
            width: `calc((100% - 8px) / ${options.length})`,
            transform: `translateX(${index * 100}%)`,
          }}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative flex min-h-[36px] cursor-pointer items-center justify-center rounded-sm px-2 text-center text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent [@media(pointer:coarse)]:min-h-[44px] ${
              option.value === value ? "text-ink" : "text-ink-3"
            }`}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-start gap-2 text-sm leading-5 text-danger">
      <AlertCircle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      {children}
    </p>
  );
}

/**
 * Side sheet on desktop, full screen on phones. The native dialog brings the
 * focus trap, Escape and an inert page behind it.
 */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} className="sheet">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b-hair border-line py-3 pl-5 pr-3">
          <h2 id={titleId} className="text-lg font-medium leading-7">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close"
            className="icon-btn"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** Asks before something is deleted for good. */
export function ConfirmDialog({
  title,
  action,
  onConfirm,
  onClose,
}: {
  title: string;
  action: string;
  /** Resolves to an error message, or null once done. */
  onConfirm: () => Promise<string | null>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const confirm = async () => {
    setBusy(true);
    const problem = await onConfirm();
    setBusy(false);
    if (problem) setError(problem);
    else ref.current?.close();
  };

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose} className="confirm">
      <h2 id={titleId} className="break-words text-lg font-medium leading-7">
        {title}
      </h2>
      <p className="mb-5 mt-1 text-[15px] leading-6 text-ink-3">This cannot be undone.</p>
      <ErrorNote>{error}</ErrorNote>
      <div className="mt-5 flex justify-end gap-2.5">
        <button type="button" onClick={() => ref.current?.close()} className="btn btn-quiet">
          Cancel
        </button>
        <button type="button" onClick={confirm} disabled={busy} className="btn btn-danger">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {action}
        </button>
      </div>
    </dialog>
  );
}

export function PanelHeader({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex min-h-[44px] items-center justify-between gap-4">
      <h1 className="font-brand text-[28px] font-medium leading-9 tracking-[-0.03em] sm:text-[36px] sm:leading-[44px]">
        {title}
      </h1>
      {children}
    </div>
  );
}

/** Appears only while there is something to save, and stays within reach. */
export function SaveBar({
  dirty,
  saving,
  error,
  onDiscard,
}: {
  dirty: boolean;
  saving: boolean;
  error: string | null;
  onDiscard: () => void;
}) {
  if (!dirty) return null;
  return (
    <div className="surface sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-10 mt-8 rounded-lg p-2.5 pl-4 md:bottom-6">
      <ErrorNote>{error}</ErrorNote>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-sm">Unsaved changes</p>
        <div className="flex gap-2">
          <button type="button" onClick={onDiscard} disabled={saving} className="btn btn-quiet">
            Discard
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
