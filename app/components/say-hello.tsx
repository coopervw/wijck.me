"use client";

import { useEffect, useState } from "react";

const email = "cooper@vanwijck.me";

const icon = {
  arrow: "M3 8h9M8.5 4l4 4-4 4",
  copy: "M5.5 5.5V3.75c0-.69.56-1.25 1.25-1.25h5.5c.69 0 1.25.56 1.25 1.25v5.5c0 .69-.56 1.25-1.25 1.25H10.5M3.75 5.5h5.5c.69 0 1.25.56 1.25 1.25v5.5c0 .69-.56 1.25-1.25 1.25h-5.5c-.69 0-1.25-.56-1.25-1.25v-5.5c0-.69.56-1.25 1.25-1.25Z",
  tick: "M3.5 8.5l3 3 6-7",
};

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`size-4 ${className}`}>
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * One pill: Say hello opens a new email, and the address beside it, inside the
 * same outline, copies itself on a click and says so for a moment.
 */
export function SayHello() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // No clipboard (an insecure page, or permission refused): the address
      // is still there to select by hand.
    }
  };

  return (
    <div className="mt-8 inline-flex max-w-full items-center rounded-full border border-neutral-200 p-1 text-base dark:border-neutral-800 sm:text-lg">
      <a
        href={`mailto:${email}`}
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 sm:px-5 font-medium text-white transition-[background-color,color,scale] duration-200 hover:bg-accent active:scale-[0.97] dark:bg-white dark:text-neutral-900 dark:hover:bg-accent dark:hover:text-white"
      >
        Say hello
        <Icon d={icon.arrow} />
      </a>
      <button
        type="button"
        onClick={copy}
        title="Copy address"
        aria-label={`Copy ${email}`}
        className="group inline-flex min-w-0 items-center gap-2 rounded-full py-2.5 px-3.5 text-neutral-500 sm:px-4 transition-colors duration-200 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <span className="truncate">{email}</span>
        {/* The copy icon shrinks away and a tick draws itself in its place. */}
        <span className="grid shrink-0 place-items-center">
          <Icon
            d={icon.copy}
            className={`col-start-1 row-start-1 transition-[opacity,scale] duration-200 ease-out-soft ${copied ? "scale-50 opacity-0" : "opacity-50 group-hover:opacity-100"}`}
          />
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={`col-start-1 row-start-1 size-4 text-accent transition-opacity duration-150 ${copied ? "opacity-100" : "opacity-0"}`}
          >
            <path
              d={icon.tick}
              pathLength={1}
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={1}
              className={`transition-[stroke-dashoffset] ease-out-soft ${copied ? "duration-[400ms] delay-100 [stroke-dashoffset:0]" : "duration-0 [stroke-dashoffset:1]"}`}
            />
          </svg>
        </span>
        <span className="sr-only" aria-live="polite">
          {copied ? "Address copied" : ""}
        </span>
      </button>
    </div>
  );
}
