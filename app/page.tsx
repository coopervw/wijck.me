import { getBlogPosts } from "app/blog/utils";
import { Arrow } from "app/components/arrow";
import { blurbWithLink } from "app/components/blurb";
import { JsonLd } from "app/components/json-ld";
import { BlogPosts } from "app/components/posts";
import { ProjectCard } from "app/components/project-card";
import { SayHello } from "app/components/say-hello";
import { TypedText } from "app/components/typed";
import { ogImageUrl, pageMetadata, siteGraph } from "app/lib/metadata";
import { preloadFonts } from "app/lib/preload-fonts";
import { employer, jobTitle, siteOwner } from "app/lib/site";
import { projects } from "app/projects/data";
import Link from "next/link";

export const metadata = pageMetadata({
  title: `${siteOwner}, ${jobTitle}`,
  absoluteTitle: true,
  description: `${siteOwner} is an ${jobTitle} at ${employer.name} with degrees in computer science and law from UNSW. Projects, writing, and what's on now.`,
  path: "/",
  image: ogImageUrl(),
});

export default function Page() {
  // The typed name in the hero.
  preloadFonts("PPAir-MediumMono.woff2");
  return (
    <>
      <JsonLd data={siteGraph} />
      <section className="pt-16 pb-20 sm:pt-28 sm:pb-28">
        {/* One heading, the name in it from the first byte; only the look is typed. */}
        <h1 className="flex flex-col font-medium">
          <span className="text-[clamp(2.75rem,13vw,8.5rem)] leading-[0.95] tracking-tighter">
            Hi, my name&apos;s
          </span>{" "}
          <TypedText className="min-h-[1.15em] font-mono text-[clamp(2.75rem,13vw,8.5rem)] leading-[1.1] font-normal tracking-[-0.08em] text-accent">
            Cooper.
          </TypedText>
        </h1>
        <p className="mt-10 max-w-2xl text-xl leading-relaxed text-neutral-600 dark:text-neutral-400">
          {blurbWithLink}
        </p>
        <SayHello />
      </section>

      <section className="pb-24">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-medium tracking-tight">Things I&apos;ve built</h2>
          <Link
            href="/projects"
            className="group transition-interactive inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400 hover:text-accent"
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
            className="group transition-interactive inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400 hover:text-accent"
          >
            Everything <Arrow />
          </Link>
        </div>
        <BlogPosts posts={getBlogPosts().slice(0, 5)} />
      </section>
    </>
  );
}
