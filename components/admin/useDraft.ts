"use client";

import { useEffect, useState } from "react";

/** An editable copy of a stored value that knows whether it has changed. */
export function useDraft<T>(stored: T, onDirty: (dirty: boolean) => void) {
  const [draft, setDraft] = useState(stored);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(stored);

  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);

  const discard = () => {
    setDraft(stored);
    setError(null);
  };

  const submit = async (save: () => Promise<string | null>) => {
    setSaving(true);
    setError(await save());
    setSaving(false);
  };

  return { draft, setDraft, dirty, error, saving, discard, submit };
}
