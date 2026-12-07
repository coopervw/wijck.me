import { getBlogPosts } from "app/blog/utils";
import { Arrow } from "app/components/arrow";
import { blurbWithLink } from "app/components/blurb";
import { BlogPosts } from "app/components/posts";
import { ProjectCard } from "app/components/project-card";
import TypeItComponent from "app/components/typed";
import { projects } from "app/projects/data";
import Link from "next/link";

export const metadata = {
  title: "Home | Cooper van Wijck",
  description:
    "The personal website of Cooper van Wijck, AI Engineering Team Lead at HUB24. Explore insights on AI, technology, and practical solutions at the intersection of law and innovation.",
};

export default function Page() {
  return (
    <>
      <section className="pt-16 pb-20 sm:pt-28 sm:pb-28">
        <div className="flex flex-col">
          <h1 className="text-[clamp(2.75rem,13vw,8.5rem)] leading-[0.95] font-medium tracking-tighter">
            Hi my name&apos;s
          </h1>
          <TypeItComponent
            speed={200}
            className="min-h-[1.15em] font-mono text-[clamp(2.75rem,13vw,8.5rem)] leading-[1.1] tracking-[-0.08em] text-accent"
          >
            Cooper.
          </TypeItComponent>
        </div>
        <p className="mt-10 max-w-2xl text-xl leading-relaxed text-neutral-600 dark:text-neutral-400">
          {blurbWithLink}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="mailto:cooper@vanwijck.me"
            className="transition-interactive inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-lg font-medium text-white hover:bg-accent active:scale-[0.98] dark:bg-white dark:text-neutral-900 dark:hover:bg-accent dark:hover:text-white"
          >
            Say hello
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4">
              <path
                d="M3 8h9M8.5 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <span className="text-lg text-neutral-400 select-all dark:text-neutral-500">
            cooper@vanwijck.me
          </span>
        </div>
      </section>

      <section className="pb-24">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-medium tracking-tight">Things I&apos;ve built</h2>
          <Link
            href="/projects"
            className="group transition-interactive inline-flex items-center gap-1 text-neutral-500 hover:text-accent"
          >
            All projects <Arrow />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-medium tracking-tight">Blog</h2>
          <Link
            href="/blog"
            className="group transition-interactive inline-flex items-center gap-1 text-neutral-500 hover:text-accent"
          >
            Everything <Arrow />
          </Link>
        </div>
        <BlogPosts posts={getBlogPosts().slice(0, 5)} />
      </section>
    </>
  );
}
