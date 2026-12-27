import React from "react";

/** Shared reading column and heading rhythm for every section after the hero. */
export default function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-[880px] px-5 py-14 sm:px-10 sm:py-20"
    >
      <h2
        id={`${id}-title`}
        className="font-brand text-[28px] font-medium leading-9 tracking-[-0.02em] sm:text-[34px] sm:leading-[42px]"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-xl text-base leading-6 text-ink-3">{description}</p>
      )}
      {children}
    </section>
  );
}
