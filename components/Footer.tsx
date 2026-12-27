import React from "react";
import Link from "next/link";
import { Profile } from "@/types/portfolio";

export default function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="mx-auto flex w-full max-w-[1200px] flex-wrap justify-between gap-x-6 gap-y-2 px-5 pb-10 pt-6 text-[13px] leading-5 text-ink-3 sm:px-10">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>Started from a template by Tomasz Gajda</p>
      <Link href="/admin" className="hover:text-ink">
        Admin
      </Link>
    </footer>
  );
}
