"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { send } from "./api";
import { ErrorNote, Field, PanelHeader } from "./ui";

const EMPTY = { current: "", next: "", repeat: "" };

export default function PasswordPanel({ notify }: { notify: (text: string) => void }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const bind = (key: keyof typeof EMPTY) => ({
    type: "password",
    required: true,
    value: form[key],
    onChange: (value: string) => setForm({ ...form, [key]: value }),
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.next !== form.repeat) {
      setError("The new passwords do not match.");
      return;
    }
    setSaving(true);
    const problem = await send("/api/admin/password", "POST", {
      currentPassword: form.current,
      newPassword: form.next,
    });
    setSaving(false);
    setError(problem);
    if (problem) return;
    setForm(EMPTY);
    notify("Password changed");
  };

  return (
    <>
      <PanelHeader title="Password" />
      <form
        onSubmit={submit}
        className="grid max-w-md gap-5 border-t-hair border-line-strong py-8"
      >
        <Field label="Current password" autoComplete="current-password" {...bind("current")} />
        <Field
          label="New password"
          hint="At least 6 characters."
          autoComplete="new-password"
          minLength={6}
          {...bind("next")}
        />
        <Field label="Repeat new password" autoComplete="new-password" {...bind("repeat")} />
        <ErrorNote>{error}</ErrorNote>
        <button type="submit" disabled={saving} className="btn btn-primary justify-self-start">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Change password
        </button>
      </form>
    </>
  );
}
