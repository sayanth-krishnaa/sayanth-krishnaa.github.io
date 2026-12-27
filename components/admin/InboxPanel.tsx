"use client";

import React, { useState } from "react";
import { ChevronDown, Reply, Trash2 } from "lucide-react";
import { ContactMessage } from "@/types/portfolio";
import { send } from "./api";
import { ConfirmDialog, ErrorNote, PanelHeader } from "./ui";

/** Fixed locale and zone, so the server and the browser print the same text. */
const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default function InboxPanel({
  messages,
  onChange,
  notify,
}: {
  messages: ContactMessage[];
  onChange: (update: (messages: ContactMessage[]) => ContactMessage[]) => void;
  notify: (text: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ContactMessage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = async (message: ContactMessage) => {
    setOpenId(openId === message.id ? null : message.id);
    if (message.read) return;
    const problem = await send("/api/admin/messages", "PATCH", { id: message.id });
    setError(problem);
    if (problem) return;
    onChange((all) => all.map((m) => (m.id === message.id ? { ...m, read: true } : m)));
  };

  return (
    <>
      <PanelHeader title="Inbox" />
      <ErrorNote>{error}</ErrorNote>
      {messages.length === 0 && (
        <p className="border-t-hair border-line-strong py-8 text-base leading-6 text-ink-3">
          No messages yet. Anything sent through the contact form lands here.
        </p>
      )}
      <ul>
        {messages.map((message) => {
          const open = message.id === openId;
          return (
            <li key={message.id} className="border-t-hair border-line-strong py-2">
              <button
                type="button"
                onClick={() => toggle(message)}
                aria-expanded={open}
                className="-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-md p-2 text-left hover:bg-hover"
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 flex-none rounded-full ${message.read ? "" : "bg-accent"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span
                      className={`truncate text-base leading-6 ${message.read ? "" : "font-medium"}`}
                    >
                      {message.name}
                      {!message.read && <span className="sr-only"> (unread)</span>}
                    </span>
                    <time
                      dateTime={message.createdAt}
                      className="flex-none text-[13px] leading-5 text-ink-3"
                    >
                      {DATE.format(new Date(message.createdAt))}
                    </time>
                  </span>
                  {!open && (
                    <span className="block truncate text-sm leading-5 text-ink-3">
                      {message.message}
                    </span>
                  )}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 flex-none text-ink-3 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div className="pb-4 pl-5 pr-2 pt-2">
                  <p className="max-w-2xl whitespace-pre-wrap break-words text-base leading-7">
                    {message.message}
                  </p>
                  <p className="mt-4 break-words text-sm leading-6 text-ink-3">
                    {[message.email, message.phone].filter(Boolean).join(", ")}
                  </p>
                  <div className="mt-4 flex gap-2.5">
                    <a href={`mailto:${message.email}`} className="btn btn-primary">
                      <Reply className="h-4 w-4" />
                      Reply
                    </a>
                    <button
                      type="button"
                      onClick={() => setDeleting(message)}
                      className="btn btn-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {deleting && (
        <ConfirmDialog
          title={`Delete the message from ${deleting.name}?`}
          action="Delete message"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            const id = encodeURIComponent(deleting.id);
            const problem = await send(`/api/admin/messages?id=${id}`, "DELETE");
            if (problem) return problem;
            onChange((all) => all.filter((m) => m.id !== deleting.id));
            notify("Message deleted");
            return null;
          }}
        />
      )}
    </>
  );
}
