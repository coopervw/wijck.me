"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/projects", name: "Projects" },
  { href: "/blog", name: "Blog" },
  { href: "/now", name: "Now" },
  { href: "/uses", name: "Uses" },
];

/** A thin, translucent bar in the manner of apple.com's global nav. */
export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
      <nav className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
          className="font-bit text-2xl leading-none tracking-tight"
        >
          wijck
        </Link>
        <ul className="flex items-center gap-5 text-sm">
          {navItems.map(({ href, name }) => {
            const isActive = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "text-black dark:text-white"
                      : "text-neutral-500 transition-colors hover:text-black dark:hover:text-white"
                  }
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
