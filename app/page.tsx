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
        <a
          href="mailto:cooper@vanwijck.me"
          className="group transition-interactive mt-6 inline-flex items-center gap-1 text-xl"
        >
          <span className="text-accent">Say hello</span>
          <span className="ml-2 text-neutral-400 dark:text-neutral-500">cooper@vanwijck.me</span>
          <Arrow className="text-accent" />
        </a>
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
