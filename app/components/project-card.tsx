import type { Project } from "app/projects/data";
import Link from "next/link";

/** A grey rounded panel, after Pangram Pangram's product tiles. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex min-h-80 flex-col justify-between rounded-3xl bg-panel p-7 transition-transform duration-500 ease-out hover:-translate-y-1 dark:bg-panel-dark"
    >
      <div className="flex items-center justify-between font-mono text-xs text-neutral-500">
        <span>{project.year}</span>
        <span>{project.status}</span>
      </div>
      <div>
        <h3 className="font-display text-5xl leading-none tracking-tight">{project.name}</h3>
        <p className="mt-3 text-lg text-neutral-600 dark:text-neutral-400">{project.tagline}</p>
        <span className="mt-6 inline-block rounded-full bg-black px-4 py-1.5 text-sm text-white transition-colors group-hover:bg-signal dark:bg-white dark:text-black dark:group-hover:bg-signal dark:group-hover:text-white">
          Take a look
        </span>
      </div>
    </Link>
  );
}
