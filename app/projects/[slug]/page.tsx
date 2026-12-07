import { getBlogPosts } from "app/blog/utils";
import { BlogPosts } from "app/components/posts";
import { getProject, projects } from "app/projects/data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.name, description: project.summary };
}

export default async function Page({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const writeUps = getBlogPosts()
    .filter((post) => post.metadata.project === project.slug)
    .sort((a, b) => (a.metadata.part ?? 0) - (b.metadata.part ?? 0));

  return (
    <article>
      {/* The product bit. */}
      <header className="pt-20 pb-16 text-center sm:pt-32">
        <p className="font-mono text-sm text-neutral-500">
          {project.year} · {project.status}
        </p>
        <h1 className="mt-4 font-display text-[clamp(3.5rem,15vw,11rem)] leading-none tracking-tight">
          {project.name}
        </h1>
        <p className="mt-6 text-3xl font-medium tracking-tight sm:text-4xl">{project.tagline}</p>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
          {project.summary}
        </p>
      </header>

      <div className="aspect-[16/9] rounded-3xl bg-panel dark:bg-panel-dark" aria-hidden="true" />

      <section className="grid gap-4 py-16 md:grid-cols-3">
        {project.features.map((feature) => (
          <div key={feature.title} className="rounded-3xl bg-panel p-7 dark:bg-panel-dark">
            <h2 className="text-2xl font-medium leading-tight tracking-tight">{feature.title}</h2>
            <p className="mt-3 text-neutral-600 dark:text-neutral-400">{feature.body}</p>
          </div>
        ))}
      </section>

      <section className="pb-20">
        <h2 className="mb-6 text-3xl font-medium tracking-tight">Tech specs</h2>
        <dl className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
          {project.specs.map((spec) => (
            <div key={spec.label} className="grid grid-cols-[10rem_1fr] gap-6 py-4">
              <dt className="text-neutral-500">{spec.label}</dt>
              <dd className="font-mono">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The write-ups, under the product bit. */}
      <section>
        <h2 className="mb-6 text-3xl font-medium tracking-tight">The write-up</h2>
        {writeUps.length > 0 ? (
          <BlogPosts posts={writeUps} />
        ) : (
          <p className="font-serif text-2xl italic text-neutral-500">Coming soon.</p>
        )}
      </section>
    </article>
  );
}
