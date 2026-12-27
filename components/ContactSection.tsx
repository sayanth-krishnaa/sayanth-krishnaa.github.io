"use client";

import React, { useState } from "react";
import { AlertCircle, Check, CheckCircle2, Copy, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { Profile } from "@/types/portfolio";
import { useMessageDraft } from "@/components/AppShell";
import Section from "@/components/Section";

const EMPTY_SENDER = { name: "", email: "", phone: "" };

export default function ContactSection({ profile }: { profile: Profile }) {
  const { draft, setDraft } = useMessageDraft();
  const [sender, setSender] = useState(EMPTY_SENDER);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the address stays visible and linked.
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sender, message: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Your message was not sent. Please try again.");

      setStatus("success");
      setFeedback("Message sent. Thank you!");
      setSender(EMPTY_SENDER);
      setDraft("");
    } catch (err: unknown) {
      setStatus("error");
      setFeedback(
        err instanceof Error ? err.message : "Your message was not sent. Please try again."
      );
    }
  };

  const field = (key: keyof typeof EMPTY_SENDER) => ({
    id: `contact-${key}`,
    name: key,
    value: sender[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setSender({ ...sender, [key]: event.target.value }),
    className: "field mt-1.5",
  });
  const labelClass = "block text-[13px] leading-5 text-ink-2";

  return (
    <Section
      id="contact"
      title="Contact"
      description="Send a message about a project, a role or a question."
    >
      <form onSubmit={handleSubmit} className="surface mt-8 rounded-panel p-4 sm:p-5">
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={5}
          maxLength={2000}
          rows={5}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What are you working on, and when do you need it?"
          className="field mt-1.5 resize-y !rounded-lg"
        />

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3">
          <div>
            <label htmlFor="contact-name" className={labelClass}>
              Name
            </label>
            <input type="text" required maxLength={100} autoComplete="name" {...field("name")} />
          </div>
          <div>
            <label htmlFor="contact-email" className={labelClass}>
              Email
            </label>
            <input type="email" required autoComplete="email" {...field("email")} />
          </div>
          <div>
            <label htmlFor="contact-phone" className={labelClass}>
              Phone (optional)
            </label>
            <input type="tel" maxLength={30} autoComplete="tel" {...field("phone")} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="flex min-h-[20px] items-center gap-2 text-sm leading-5">
            {status === "success" && (
              <>
                <CheckCircle2 className="h-4 w-4 flex-none text-success" aria-hidden="true" />
                {feedback}
              </>
            )}
            {status === "error" && (
              <>
                <AlertCircle className="h-4 w-4 flex-none text-danger" aria-hidden="true" />
                {feedback}
              </>
            )}
          </p>
          <button type="submit" disabled={status === "loading"} className="btn btn-primary ml-auto">
            {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
            {status === "loading" ? "Sending" : "Send message"}
          </button>
        </div>
      </form>

      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px] leading-6 text-ink-2">
        <li className="flex min-w-0 items-center gap-2.5">
          <Mail className="h-4 w-4 flex-none" aria-hidden="true" />
          <a href={`mailto:${profile.email}`} className="min-w-0 break-all hover:text-ink">
            {profile.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? "Email copied" : "Copy email"}
            title={copied ? "Copied" : "Copy email"}
            className="-my-1 grid h-8 w-8 flex-none place-items-center rounded-sm hover:bg-hover [@media(pointer:coarse)]:h-11 [@media(pointer:coarse)]:w-11"
          >
            {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
          </button>
        </li>
        {profile.phone && (
          <li className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 flex-none" aria-hidden="true" />
            <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`} className="hover:text-ink">
              {profile.phone}
            </a>
          </li>
        )}
        {profile.location && (
          <li className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 flex-none" aria-hidden="true" />
            {profile.location}
          </li>
        )}
      </ul>
    </Section>
  );
}
