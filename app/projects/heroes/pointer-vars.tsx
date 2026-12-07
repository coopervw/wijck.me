"use client";

import { useReducedMotion } from "app/lib/use-reduced-motion";
import { useEffect, useRef } from "react";

/**
 * Follows the pointer over the panel this sits in (the nearest link or
 * section) and writes where it is to --px and --py on that panel, from -0.5
 * to 0.5, eased so the art drifts after it rather than snapping. They fall
 * back to 0 when the pointer leaves. Art reads them for a small wiggle on top
 * of its hover animation; the same reach as the Meshbox model's.
 */
export function PointerVars() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host || reduced) return;
    const panel = host.closest<HTMLElement>("a, section") ?? host.parentElement;
    if (!panel) return;

    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;

    const tick = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      panel.style.setProperty("--px", now.x.toFixed(4));
      panel.style.setProperty("--py", now.y.toFixed(4));
      const settled = Math.abs(target.x - now.x) < 0.0005 && Math.abs(target.y - now.y) < 0.0005;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = panel.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width - 0.5;
      target.y = (e.clientY - r.top) / r.height - 0.5;
      start();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      start();
    };

    panel.addEventListener("pointermove", onMove);
    panel.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerleave", onLeave);
      panel.style.removeProperty("--px");
      panel.style.removeProperty("--py");
    };
  }, [reduced]);

  return <span ref={ref} hidden />;
}
