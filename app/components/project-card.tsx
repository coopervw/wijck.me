import type { Project } from "app/projects/data";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Arrow } from "./arrow";

/**
 * A rounded panel in the project's own colours, after Pangram Pangram's
 * product tiles. On hover it lifts, its shadow eases in, the name shifts in
 * its own face and the button takes the project's accent.
 */
export function ProjectCard({ project }: { project: Project }) {
  const { bg, fg, accent, display } = project.theme;
  return (
    <Link
      href={`/projects/${project.slug}`}
      style={{ "--bg": bg, "--fg": fg, "--pa": accent } as CSSProperties}
      className="group pressable relative flex min-h-80 flex-col justify-between overflow-hidden rounded-3xl bg-(--bg) p-6 text-(--fg) shadow-[0_0_0_rgba(0,0,0,0)] transition-[translate,box-shadow,scale] duration-slower ease-out-soft hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:p-7"
    >
      <div className="flex items-center justify-between gap-4 font-mono text-xs opacity-70">
        <span>{project.year}</span>
        <span>{project.status}</span>
      </div>
      <div>
        <h3
          className={`${display} origin-left text-[clamp(2.75rem,11vw,4rem)] leading-[0.9] tracking-tight transition-[scale] duration-slower ease-out-soft group-hover:scale-[1.04] md:text-[clamp(2.5rem,4.5vw,4rem)]`}
        >
          {project.name}
        </h3>
        <p className="mt-3 text-lg opacity-80">{project.tagline}</p>
        <span className="transition-interactive mt-6 inline-flex items-center gap-1.5 rounded-full bg-(--fg) py-1.5 pr-3 pl-4 text-sm text-(--bg) group-hover:bg-(--pa) group-hover:text-(--bg)">
          Take a look
          <Arrow />
        </span>
      </div>
    </Link>
  );
}
