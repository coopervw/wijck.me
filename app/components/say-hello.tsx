"use client";

import { useReducedMotion } from "app/lib/use-reduced-motion";
import { useEffect, useRef, useState } from "react";

const email = "cooper@vanwijck.me";

/**
 * The Say hello button, which leans toward the pointer as it comes near and
 * springs back when it leaves, and the address beside it, which copies itself
 * on a click and says so for a moment.
 */
export function SayHello() {
  const field = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const area = field.current;
    const el = button.current;
    if (!area || !el || reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.translate = `${dx * 0.25}px ${dy * 0.35}px`;
    };
    const onLeave = () => {
      el.style.translate = "";
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      el.style.translate = "";
    };
  }, [reduced]);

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
    <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
      {/* The pull reaches a little past the button, so it starts before you're on it. */}
      <div ref={field} className="-m-6 p-6">
        <a
          ref={button}
          href={`mailto:${email}`}
          className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-lg font-medium text-white transition-[translate,background-color,color,scale] duration-300 ease-out-soft hover:bg-accent active:scale-[0.97] dark:bg-white dark:text-neutral-900 dark:hover:bg-accent dark:hover:text-white"
        >
          Say hello
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4">
            <path
              d="M3 8h9M8.5 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
      <button
        type="button"
        onClick={copy}
        className="relative -mx-2 grid rounded-full px-2 py-1 text-lg text-neutral-400 transition-colors duration-200 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-white"
        title="Copy address"
        aria-label={`Copy ${email}`}
      >
        <span
          className={`col-start-1 row-start-1 transition-[opacity,translate] duration-300 ease-out-soft ${copied ? "-translate-y-1 opacity-0" : "opacity-100"}`}
        >
          {email}
        </span>
        <span
          aria-hidden={!copied}
          className={`col-start-1 row-start-1 inline-flex items-center gap-1.5 text-accent transition-[opacity,translate] duration-300 ease-out-soft ${copied ? "opacity-100" : "translate-y-1 opacity-0"}`}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4">
            <path
              d="M3.5 8.5l3 3 6-7"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Copied
        </span>
        <span className="sr-only" aria-live="polite">
          {copied ? "Address copied" : ""}
        </span>
      </button>
    </div>
  );
}
