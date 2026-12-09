"use client";

import { SIGNATURE_PATH } from "app/lib/signature-path";
import { siteOwner } from "app/lib/site";
import { useEffect, useRef } from "react";

// The pen starts slow and picks up speed, then lands rather than stopping dead.
const WRITE = "cubic-bezier(0.55, 0, 0.55, 1)";
const FADE = "cubic-bezier(0.4, 0, 0.2, 1)";
const HOLD = 450; // ms on the finished signature before the next one

// Draw in from nothing. The dash gap (2) is longer than the path (1), so the
// pattern never wraps round to show a sliver at the far end, and starting just
// past 1 keeps the round cap of the hidden dash from showing as a dot.
const DRAW: Keyframe[] = [{ strokeDashoffset: 1.01 }, { strokeDashoffset: 0 }];
// Between signings the ink lifts off the page in one fade, not a reverse wipe.
const LIFT: Keyframe[] = [{ opacity: 1 }, { opacity: 0 }];

/**
 * Writes the signature in on load. While the pointer (or focus) is on its
 * link it keeps re-signing: a short hold on the finished signature, a fade,
 * then the next one written in. When the pointer leaves it finishes the
 * signature it's on, so it always comes to rest fully written.
 */
function useSigning(ref: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current;
    const path = svg?.querySelector("path");
    if (!svg || !path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = svg.closest("a") ?? svg;
    let hovering = false;
    let busy = false;
    let disposed = false;
    const live = new Set<Animation>();
    let lift: Animation | null = null;

    const play = (frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = path.animate(frames, options);
      live.add(a);
      a.finished.finally(() => live.delete(a)).catch(() => {});
      return a;
    };

    const draw = async (delay = 0) => {
      await play(DRAW, { duration: 1500, delay, easing: WRITE, fill: "backwards" }).finished;
    };

    // One full cycle after another while hovered; each cycle ends written.
    const loop = async () => {
      busy = true;
      try {
        while (hovering && !disposed) {
          lift = play(LIFT, { duration: 260, delay: HOLD, easing: FADE, fill: "forwards" });
          await lift.finished;
          const next = draw();
          lift.cancel();
          lift = null;
          await next;
        }
      } catch {
        // Cancelled: the pointer left during the hold, or the page unmounted.
      } finally {
        busy = false;
      }
    };

    const enter = () => {
      hovering = true;
      if (!busy) loop();
    };
    const leave = () => {
      hovering = false;
      // Still holding on the finished signature: just stay there.
      if (lift && Number(lift.currentTime ?? 0) < HOLD) lift.cancel();
    };

    busy = true;
    draw(200)
      .catch(() => {})
      .finally(() => {
        busy = false;
        if (hovering && !disposed) loop();
      });
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focus", enter);
    host.addEventListener("blur", leave);
    return () => {
      disposed = true;
      for (const a of live) a.cancel();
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
      aria-label={siteOwner}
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
