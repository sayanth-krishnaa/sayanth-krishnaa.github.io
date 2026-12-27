"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Cpu,
  ExternalLink,
  FolderGit2,
  Inbox,
  KeyRound,
  LogOut,
  LucideIcon,
  User,
  Wrench,
} from "lucide-react";
import { ContactMessage } from "@/types/portfolio";
import ThemeToggle from "@/components/ThemeToggle";
import { Content, ContentType, saveContent, send } from "./api";
import InboxPanel from "./InboxPanel";
import PasswordPanel from "./PasswordPanel";
import ProfilePanel from "./ProfilePanel";
import ProjectsPanel from "./ProjectsPanel";
import ServicesPanel from "./ServicesPanel";
import SkillsPanel from "./SkillsPanel";

const TABS = [
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Cpu },
  { id: "services", label: "Services", icon: Wrench },
  { id: "profile", label: "Profile", icon: User },
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "password", label: "Password", icon: KeyRound },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon }[];

type Tab = (typeof TABS)[number]["id"];

export default function AdminDashboard({
  initialContent,
  initialMessages,
}: {
  initialContent: Content;
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("projects");
  const [content, setContent] = useState(initialContent);
  const [messages, setMessages] = useState(initialMessages);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>();
  const dirty = useRef(false);
  const onDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  // The address remembers the tab, so a reload or the back button keeps it.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setTab(TABS.find((item) => item.id === id)?.id ?? "projects");
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("beforeunload", warn);
      clearTimeout(noticeTimer.current);
    };
  }, []);

  const notify = (text: string) => {
    clearTimeout(noticeTimer.current);
    setNotice(text);
    noticeTimer.current = setTimeout(() => setNotice(null), 3000);
  };

  /** Panels show a change only after the server has stored it. */
  const panel = <T extends ContentType>(type: T) => ({
    value: content[type],
    save: async (next: Content[T], done: string) => {
      const error = await saveContent(type, next);
      if (error) return error;
      setContent((current) => ({ ...current, [type]: next }));
      notify(done);
      return null;
    },
  });

  const mayLeave = () => !dirty.current || window.confirm("Leave without saving your changes?");

  const signOut = async () => {
    if (!mayLeave()) return;
    const error = await send("/api/auth/logout", "POST");
    if (error) {
      notify(error);
      return;
    }
    router.push("/admin/login");
    router.refresh();
  };

  const unread = messages.filter((message) => !message.read).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b-hair border-line bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-10">
          <p className="truncate font-brand text-[15px] font-medium">{content.profile.name}</p>
          <div className="flex flex-none items-center gap-1">
            <Link href="/" target="_blank" aria-label="Open site" title="Open site" className="icon-btn">
              <ExternalLink className="h-4 w-4" />
            </Link>
            <ThemeToggle className="icon-btn" />
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
              className="icon-btn"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 md:grid md:grid-cols-[180px_minmax(0,1fr)] md:gap-12">
        <nav aria-label="Admin sections" className="admin-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                if (!mayLeave()) event.preventDefault();
              }}
              aria-current={tab === id ? "page" : undefined}
              className="admin-tab"
            >
              <Icon className="h-5 w-5 flex-none md:h-4 md:w-4" aria-hidden="true" />
              {label}
              {id === "inbox" && unread > 0 && (
                <span className="admin-count">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </a>
          ))}
        </nav>

        <main className="min-w-0 pb-32 pt-8 md:pb-16 md:pt-10">
          {tab === "projects" && <ProjectsPanel {...panel("projects")} />}
          {tab === "skills" && <SkillsPanel {...panel("skills")} />}
          {tab === "services" && <ServicesPanel {...panel("services")} onDirty={onDirty} />}
          {tab === "profile" && <ProfilePanel {...panel("profile")} onDirty={onDirty} />}
          {tab === "inbox" && (
            <InboxPanel messages={messages} onChange={setMessages} notify={notify} />
          )}
          {tab === "password" && <PasswordPanel notify={notify} />}
        </main>
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-30 flex justify-center px-5 md:bottom-6">
        {notice && (
          <p className="surface enter flex items-center gap-2 rounded-md px-4 py-2.5 text-sm">
            <Check className="h-4 w-4 flex-none text-success" aria-hidden="true" />
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
