import { getBlogPosts } from "app/blog/utils";
import { BlogPosts } from "app/components/posts";
import { ogImageUrl, pageMetadata } from "app/lib/metadata";
import { getProject, type Project, projects } from "app/projects/data";
import { HikesHero } from "app/projects/heroes/hikes";
import { MeshboxHero } from "app/projects/heroes/meshbox";
import { QuotebookHero } from "app/projects/heroes/quotebook";
import { Features } from "app/projects/layouts";
import { HikesShowcase } from "app/projects/showcase/hikes";
import { MeshboxShowcase } from "app/projects/showcase/meshbox";
import { QuotebookShowcase } from "app/projects/showcase/quotebook";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

type Props = { params: Promise<{ slug: string }> };

const heroes: Record<string, (props: { project: Project }) => React.ReactNode> = {
  quotebook: QuotebookHero,
  hikes: HikesHero,
  meshbox: MeshboxHero,
};

// More of the product, under its features, for the projects that have it.
const showcases: Record<string, () => React.ReactNode> = {
  hikes: HikesShowcase,
  meshbox: MeshboxShowcase,
  quotebook: QuotebookShowcase,
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}`,
    image: ogImageUrl(undefined, project.slug),
  });
}

export default async function Page({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const Hero = heroes[project.slug];
  const Showcase = showcases[project.slug];
  const { bg, fg, ink, accent, link } = project.theme;

  const writeUps = getBlogPosts()
    .filter((post) => post.metadata.project === project.slug)
    .sort((a, b) => (a.metadata.part ?? 0) - (b.metadata.part ?? 0));

  return (
    // The project's colours, and its accent stands in for the site's here.
    <article
      className="-mx-2 sm:mx-0"
      style={
        { "--bg": bg, "--fg": fg, "--ink": ink, "--pa": accent, "--accent": link } as CSSProperties
      }
    >
      {/* The product bit. */}
      {Hero ? <Hero project={project} /> : null}

      <section className="mx-2 py-20 sm:mx-0 sm:py-28">
        <p className="max-w-4xl text-[clamp(1.75rem,4.5vw,3rem)] leading-[1.1] font-medium tracking-tight">
          {project.tagline}{" "}
          <span className="whitespace-pre-line text-neutral-500 dark:text-neutral-400">
            {project.summary}
          </span>
        </p>
      </section>

      <section className="mx-2 pb-24 sm:mx-0">
        <Features project={project} />
      </section>

      {Showcase ? <Showcase /> : null}

      <section className="mx-2 pb-24 sm:mx-0">
        <h2 className="mb-6 text-3xl font-medium tracking-tight">Tech specs</h2>
        <dl className="border-t border-black/10 dark:border-white/10">
          {project.specs.map((spec) => (
            <div
              key={spec.label}
              className="grid gap-1 border-b border-black/10 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6 dark:border-white/10"
            >
              <dt className="text-neutral-500 dark:text-neutral-400">{spec.label}</dt>
              <dd className="font-mono">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The write-ups, under the product bit. */}
      <section className="mx-2 sm:mx-0">
        <h2 className="mb-6 text-3xl font-medium tracking-tight">More on this idea</h2>
        {writeUps.length > 0 ? (
          <BlogPosts posts={writeUps} />
        ) : (
          <p className="font-serif text-3xl text-neutral-500 dark:text-neutral-400 italic">
            Coming soon.
          </p>
        )}
      </section>
    </article>
  );
}
