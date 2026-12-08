"use client";

import { useEffect, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

/**
 * A row of slides that scrolls sideways and snaps, by touch, trackpad or the
 * two buttons, which step one slide at a time and dim at either end. It bleeds
 * to the window's edge on the right so the next slide peeks in.
 */
export function Carousel({ label, children }: { label: string; children: React.ReactNode[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEnds({
        start: el.scrollLeft < 8,
        end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const step = (direction: 1 | -1) => {
    const el = track.current;
    const slide = el?.firstElementChild as HTMLElement | null;
    if (!el || !slide) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * (slide.offsetWidth + gap),
      behavior: still ? "auto" : "smooth",
    });
  };

  const button =
    "grid size-11 place-items-center rounded-full bg-panel text-neutral-800 transition-[opacity,background-color] duration-200 hover:bg-neutral-200 disabled:pointer-events-none disabled:opacity-35 dark:bg-panel-dark dark:text-neutral-200 dark:hover:bg-neutral-800";

  return (
    <section aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        className="-mr-[max(0.5rem,calc((100vw-100%)/2))] flex snap-x snap-mandatory scroll-pl-2 gap-6 overflow-x-auto overscroll-x-contain pr-[max(0.5rem,calc((100vw-100%)/2))] pb-4 [scrollbar-width:none] sm:scroll-pl-0 [&::-webkit-scrollbar]:hidden"
      >
        {children.map((child, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of slides
            key={i}
            className="shrink-0 snap-start"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${children.length}`}
          >
            {child}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end gap-3">
        <button
          type="button"
          className={button}
          onClick={() => step(-1)}
          disabled={ends.start}
          aria-label="Previous screen"
        >
          <LuChevronLeft size={20} />
        </button>
        <button
          type="button"
          className={button}
          onClick={() => step(1)}
          disabled={ends.end}
          aria-label="Next screen"
        >
          <LuChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}
