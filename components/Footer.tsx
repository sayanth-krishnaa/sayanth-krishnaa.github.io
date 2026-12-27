import React from "react";
import { Profile } from "@/types/portfolio";

export default function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="mx-auto flex w-full max-w-[880px] flex-wrap justify-between gap-x-6 gap-y-1 px-5 pb-10 pt-6 text-[13px] leading-5 text-ink-3 sm:px-10">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>Started from a template by Tomasz Gajda</p>
    </footer>
  );
}
