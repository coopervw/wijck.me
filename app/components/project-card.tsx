import type { Project } from "app/projects/data";
import { CardArt, CardFigure } from "app/projects/heroes/card-art";
import { PointerVars } from "app/projects/heroes/pointer-vars";
import Link from "next/link";
import type { CSSProperties } from "react";

/**
 * A rounded panel in the project's own colours, carrying its hero's art
 * without the type. On hover it lifts, its shadow eases in and the art moves.
 */
export function ProjectCard({ project }: { project: Project }) {
  const { bg, fg, ink, accent, display } = project.theme;
  return (
    <Link
      href={`/projects/${project.slug}`}
      style={
        {
          "--bg": bg,
          "--fg": fg,
          "--ink": ink,
          "--pa": accent,
          "--name-em": project.nameEm,
        } as CSSProperties
      }
      className="@container group pressable relative isolate flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-3xl bg-(--bg) p-6 text-(--fg) shadow-[0_0_0_rgba(0,0,0,0)] transition-[translate,box-shadow,scale] duration-slower ease-out-soft hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:p-7"
    >
      <div className="absolute inset-0 -z-10">
        <CardArt project={project} />
      </div>
      <div className="relative flex items-center justify-between gap-4 font-mono text-xs text-(--ink)">
        <span>{project.year}</span>
        <span>{project.status}</span>
      </div>
      <div className="relative -z-10 mb-5 flex-1">
        <CardFigure project={project} />
      </div>
      <div className="relative">
        <h3
          className={`${display} origin-left text-[min(clamp(2.75rem,11vw,4rem),var(--name-fit))] leading-[0.9] [--name-fit:calc(100cqi/var(--name-em)/1.06)] tracking-tight transition-[scale] duration-slower ease-out-soft group-hover:scale-[1.04] md:text-[min(clamp(2.5rem,4.5vw,4rem),var(--name-fit))]`}
        >
          {project.name}
        </h3>
        <p className="mt-3 text-lg whitespace-pre-line text-(--ink)">{project.tagline}</p>
      </div>
      <PointerVars />
    </Link>
  );
}
