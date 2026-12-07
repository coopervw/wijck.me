"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { PenDivider, Signature } from "./signature";

const navItems = [
  { href: "/projects", name: "Projects" },
  { href: "/blog", name: "Blog" },
  { href: "/now", name: "Now" },
  { href: "/uses", name: "Uses" },
];

type Pill = { left: number; width: number; visible: boolean };

/**
 * A thin translucent bar after apple.com's, with the old site's sliding pill:
 * one pill marks the current page and glides to whichever link you hover.
 */
export function Navbar() {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [hovered, setHovered] = useState<string | null>(null);
  const [pill, setPill] = useState<Pill>({ left: 0, width: 0, visible: false });

  const active = navItems.find(({ href }) => pathname.startsWith(href))?.href ?? null;
  const target = hovered ?? active;

  useLayoutEffect(() => {
    const el = target ? linkRefs.current[target] : null;
    const list = listRef.current;
    if (!el || !list) {
      setPill((p) => ({ ...p, visible: false }));
      return;
    }
    const a = el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    setPill({ left: a.left - b.left, width: a.width, visible: true });
  }, [target]);

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
        <Link
          href="/"
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
          className="group pressable transition-interactive flex items-center gap-1.5 text-black dark:text-white"
        >
          <Signature className="h-6 w-auto sm:h-7" />
          <PenDivider className="hidden h-5 w-auto text-neutral-300 sm:block dark:text-neutral-700" />
          <span className="hidden font-bit text-2xl leading-none tracking-tight text-neutral-600 transition-interactive dark:text-neutral-400 group-hover:text-accent sm:inline">
            wijck.me
          </span>
        </Link>
        <ul
          ref={listRef}
          onMouseLeave={() => setHovered(null)}
          className="relative flex items-center text-sm"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full bg-black/[0.06] dark:bg-white/10"
            style={{
              left: pill.left,
              width: pill.width,
              opacity: pill.visible ? 1 : 0,
              transition:
                "left var(--duration-slow) var(--ease-smooth), width var(--duration-slow) var(--ease-smooth), opacity var(--duration-base) var(--ease-fade)",
            }}
          />
          {navItems.map(({ href, name }) => {
            const isActive = href === active;
            return (
              <li key={href}>
                <Link
                  href={href}
                  ref={(el) => {
                    linkRefs.current[href] = el;
                  }}
                  onMouseEnter={() => setHovered(href)}
                  onFocus={() => setHovered(href)}
                  onBlur={() => setHovered(null)}
                  aria-current={isActive ? "page" : undefined}
                  className={`pressable transition-interactive relative block rounded-full px-2.5 py-1.5 sm:px-3.5 ${
                    isActive || hovered === href
                      ? "text-black dark:text-white"
                      : "text-neutral-600 dark:text-neutral-400"
                  }`}
                >
                  {name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
