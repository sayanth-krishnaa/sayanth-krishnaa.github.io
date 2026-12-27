import React from "react";

/** Shared column and heading rhythm. The heading sits beside the content on wide screens. */
export default function Section({
  id,
  title,
  description,
  aside,
  stacked,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  /** Extra content under the heading. */
  aside?: React.ReactNode;
  /** Keep the heading above, for content that needs the full width. */
  stacked?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-10 sm:py-24 ${
        stacked ? "" : "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
      }`}
    >
      <div>
        <h2
          id={`${id}-title`}
          data-reveal="title"
          className="font-brand text-[36px] font-medium leading-[42px] tracking-[-0.035em] sm:text-[52px] sm:leading-[58px]"
        >
          {title}
        </h2>
        {description && (
          <p data-reveal="rise" className="mt-3 max-w-sm text-base leading-6 text-ink-3">
            {description}
          </p>
        )}
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
