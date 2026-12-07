import { getBlogPosts } from "app/blog/utils";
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
          <h1 className="text-6xl font-medium tracking-tighter sm:text-8xl lg:text-9xl">
            Hi my name&apos;s
          </h1>
          <TypeItComponent
            speed={200}
            className="min-h-[1.2em] font-mono text-6xl tracking-[-0.08em] sm:text-8xl lg:text-9xl"
          >
            Cooper.
          </TypeItComponent>
        </div>
        <p className="mt-10 max-w-2xl text-xl leading-relaxed text-neutral-600 dark:text-neutral-400 [&_a]:text-black [&_a]:underline [&_a]:decoration-neutral-300 dark:[&_a]:text-white">
          {blurbWithLink}
        </p>
      </section>

      <section className="pb-24">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-medium tracking-tight">Things I&apos;ve built</h2>
          <Link
            href="/projects"
            className="text-neutral-500 hover:text-black dark:hover:text-white"
          >
            All projects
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
          <Link href="/blog" className="text-neutral-500 hover:text-black dark:hover:text-white">
            Everything
          </Link>
        </div>
        <BlogPosts posts={getBlogPosts().slice(0, 5)} />
      </section>
    </>
  );
}
