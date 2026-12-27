"use client";

import React, { useState } from "react";
import { AlertCircle, Check, CheckCircle2, Copy, Github, Linkedin, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { Profile } from "@/types/portfolio";
import { realUrl } from "@/lib/display";
import Section from "@/components/Section";

const EMPTY_FORM = { name: "", email: "", phone: "", message: "" };

export default function ContactSection({ profile }: { profile: Profile }) {
  const [form, setForm] = useState(EMPTY_FORM);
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
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Your message was not sent. Please try again.");

      setStatus("success");
      setFeedback("Message sent. Thank you!");
      setForm(EMPTY_FORM);
    } catch (err: unknown) {
      setStatus("error");
      setFeedback(
        err instanceof Error ? err.message : "Your message was not sent. Please try again."
      );
    }
  };

  const field = (key: keyof typeof EMPTY_FORM) => ({
    id: `contact-${key}`,
    name: key,
    value: form[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: event.target.value }),
    className: "field mt-1.5",
  });
  const links = [
    { href: realUrl(profile.github), label: "GitHub", icon: Github },
    { href: realUrl(profile.linkedin), label: "LinkedIn", icon: Linkedin },
  ];
  const labelClass = "block text-[13px] leading-5 text-ink-2";

  return (
    <Section
      id="contact"
      title="Contact"
      description="Send a message about a project, a role or a question."
      aside={
        <div data-reveal="rise" className="mt-6 flex flex-wrap gap-2.5">
          {links.map(({ href, label, icon: Icon }) =>
            href ? (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-quiet !min-h-[44px] flex-1 !px-4 sm:flex-none"
              >
                <Icon className="h-4 w-4" />
                {label}
              </a>
            ) : null
          )}
        </div>
      }
    >
      <form data-reveal="rise" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
          <div className="sm:col-span-2">
            <label htmlFor="contact-phone" className={labelClass}>
              Phone (optional)
            </label>
            <input type="tel" maxLength={30} autoComplete="tel" {...field("phone")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contact-message" className={labelClass}>
              Message
            </label>
            <textarea required minLength={5} maxLength={2000} rows={6} {...field("message")} />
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

      <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t-hair border-line-strong pt-6 text-[15px] leading-6 text-ink-2">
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
