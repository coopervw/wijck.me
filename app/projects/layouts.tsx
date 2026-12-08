import type { Project } from "./data";

/** Quotebook: the job as numbered steps, with Kyoto numerals. */
function Steps({ project }: { project: Project }) {
  return (
    <ol className="grid gap-x-8 gap-y-12 md:grid-cols-3">
      {project.features.map((feature, i) => (
        <li key={feature.title} className="border-t border-black pt-5 dark:border-white">
          <span className="font-serif text-7xl leading-none font-extrabold text-(--bg) italic">
            {i + 1}
          </span>
          <h2 className="mt-6 text-2xl leading-tight font-medium tracking-tight">
            {feature.title}
          </h2>
          <p className="mt-3 text-lg whitespace-pre-line text-neutral-600 dark:text-neutral-400">
            {feature.body}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** Hikes: a bento of big numbers around the feature text. */
function Bento({ project }: { project: Project }) {
  const stats = project.stats ?? [];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={`flex min-h-44 flex-col justify-between rounded-3xl p-5 sm:p-6 ${
            i === 0
              ? "col-span-2 row-span-2 bg-(--bg) text-(--pa)"
              : `bg-panel dark:bg-panel-dark ${i === stats.length - 1 && stats.length % 2 === 0 ? "col-span-2" : ""}`
          }`}
        >
          <span
            className={`font-display-compressed leading-[0.85] ${i === 0 ? "text-[clamp(6rem,22vw,13rem)]" : "text-[clamp(3.5rem,10vw,5.5rem)]"}`}
          >
            {stat.value}
          </span>
          <span
            className={`mt-4 font-mono text-sm ${i === 0 ? "text-(--fg)" : "text-neutral-600 dark:text-neutral-400"}`}
          >
            {stat.label}
          </span>
        </div>
      ))}
      {project.features.map((feature) => (
        <div
          key={feature.title}
          className="col-span-2 rounded-3xl bg-panel p-6 md:col-span-2 lg:col-span-1 dark:bg-panel-dark"
        >
          <h2 className="text-xl leading-tight font-medium tracking-tight">{feature.title}</h2>
          <p className="mt-2 whitespace-pre-line text-neutral-600 dark:text-neutral-400">
            {feature.body}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Meshbox: a ruled sheet, after NASA's spec pages, with a sticky headline. */
function Sheet({ project }: { project: Project }) {
  return (
    <div className="grid gap-10 md:grid-cols-[1fr_1.3fr]">
      <h2 className="font-bit text-[clamp(3rem,9vw,5.5rem)] leading-[0.9] tracking-tight md:sticky md:top-24 md:self-start">
        Modelled before it was built.
      </h2>
      <ol className="border-t-2 border-black dark:border-white">
        {project.features.map((feature, i) => (
          <li
            key={feature.title}
            className="grid grid-cols-[3rem_1fr] gap-4 border-b border-black/15 py-6 dark:border-white/15"
          >
            <span className="font-mono text-sm text-(--accent) dark:text-(--pa)">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-2xl leading-tight font-medium tracking-tight">{feature.title}</h3>
              <p className="mt-2 text-lg whitespace-pre-line text-neutral-600 dark:text-neutral-400">
                {feature.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Features({ project }: { project: Project }) {
  if (project.layout === "steps") return <Steps project={project} />;
  if (project.layout === "bento") return <Bento project={project} />;
  return <Sheet project={project} />;
}
