// The type every showcase section shares, so each page's headings and
// paragraphs are set the same. Full class literals, so Tailwind finds them.

/** A section's heading on a light page (Hikes, Quotebook). */
export const heading = "text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.02] font-medium tracking-tight";

/** The paragraph under it. */
export const body = "mt-5 text-lg text-neutral-600 dark:text-neutral-400";

/** A panel's heading on Meshbox's black page, in the radio's display face. */
export const panelHeading =
  "font-bit text-[clamp(2.75rem,6.5vw,5rem)] leading-[0.88] tracking-tight text-white";

/** The paragraph beside it. */
export const panelBody = "text-lg text-(--ink)";
