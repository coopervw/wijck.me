"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Whether an element is on the screen, or within a scroll or so of it. Once
 * true it stays true: it's for deciding when to fetch something heavy. False
 * during server rendering.
 */
export function useNear(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return near;
}
