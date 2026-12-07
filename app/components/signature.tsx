"use client";

import { SIGNATURE_PATH } from "app/lib/signature-path";
import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

// Draw in from nothing.
const SIGN: Keyframe[] = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
// Wipe the ink off the way it went on, then write it again.
const RESIGN: Keyframe[] = [
  { offset: 0, strokeDashoffset: 0, easing: EASE },
  { offset: 0.4, strokeDashoffset: -1 },
  { offset: 0.4001, strokeDashoffset: 1, easing: EASE },
  { offset: 1, strokeDashoffset: 0 },
];

/**
 * Writes the signature in on load. While the pointer (or focus) is on its
 * link it keeps re-signing, one full stroke after another, and when the
 * pointer leaves it finishes the stroke it's on rather than snapping back.
 */
function useSigning(ref: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current;
    const path = svg?.querySelector("path");
    if (!svg || !path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = svg.closest("a") ?? svg;
    let hovering = false;
    let running: Animation | null = null;
    let disposed = false;

    const run = (frames: Keyframe[], duration: number, delay = 0) => {
      running = path.animate(frames, {
        duration,
        delay,
        easing: frames === SIGN ? EASE : "linear",
        fill: "backwards",
      });
      running.finished
        .then(() => {
          running = null;
          if (hovering && !disposed) run(RESIGN, 1400);
        })
        .catch(() => {});
    };

    const enter = () => {
      hovering = true;
      if (!running) run(RESIGN, 1400);
    };
    const leave = () => {
      hovering = false;
    };

    run(SIGN, 1400, 200);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focus", enter);
    host.addEventListener("blur", leave);
    return () => {
      disposed = true;
      running?.cancel();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focus", enter);
      host.removeEventListener("blur", leave);
    };
  }, [ref]);
}

/**
 * Cooper's signature, traced from the favicon into one stroked path, so it can
 * draw itself in with a dash animation.
 */
export function Signature({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useSigning(ref);
  return (
    <svg
      ref={ref}
      viewBox="19 186 460 130"
      fill="none"
      role="img"
      aria-label="Cooper van Wijck"
      className={`signature ${className}`}
    >
      <path
        d={SIGNATURE_PATH}
        pathLength={1}
        stroke="currentColor"
        strokeWidth={13}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The divider between the signature and the domain: a short pen stroke on the
 * same slant and weight as the signature, not a typed pipe.
 */
export function PenDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M7.5 2.5C6.2 8.5 4.6 15 2.5 21.5"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}
