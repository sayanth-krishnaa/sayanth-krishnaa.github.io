"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { ErrorNote, Field } from "@/components/admin/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error || "Could not sign in. Try again.");
        setLoading(false);
        return;
      }
      // Stay busy until the dashboard replaces this page.
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-[400px] flex-col justify-center px-5 py-16">
      <h1 className="enter font-brand text-[44px] font-medium leading-[50px] tracking-[-0.035em]">
        Sign in
      </h1>
      <form onSubmit={submit} className="enter mt-8 grid gap-5 [animation-delay:0.1s]">
        <Field
          label="Email or username"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={setUsername}
        />
        <div className="relative">
          <Field
            label="Password"
            required
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute bottom-0 right-0 grid h-10 w-11 place-items-center rounded-md text-ink-3 hover:text-ink"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <button type="submit" disabled={loading} className="btn btn-primary !min-h-[44px]">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Signing in" : "Sign in"}
        </button>
      </form>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 self-start text-[15px] text-ink-3 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to the site
      </Link>
    </main>
  );
}
