import type React from "react";

/**
 * The header every page shares: the title in Neue Gstaad and a mono line
 * under it, with the same space above and below on every page. Gstaad's
 * capitals carry a wide left side bearing at this size, so the title is pulled
 * left to sit on the same edge as the line beneath, and padded below so the
 * line clears descenders (the j in Projects, the g in Blog) on every page.
 */
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="pt-16 pb-12">
      <h1 className="-ml-[0.07em] pb-[0.2em] font-display text-[clamp(3.5rem,16vw,8rem)] leading-[0.9] tracking-tight">
        {title}
      </h1>
      {children ? (
        <p className="mt-4 font-mono text-sm text-neutral-500 dark:text-neutral-400">{children}</p>
      ) : null}
    </header>
  );
}
