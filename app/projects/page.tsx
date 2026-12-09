import { PageHeader } from "app/components/page-header";
import { ProjectCard } from "app/components/project-card";
import { pageMetadata } from "app/lib/metadata";
import { siteOwner } from "app/lib/site";
import { projects } from "./data";

export const metadata = pageMetadata({
  title: "Projects",
  description: `Things ${siteOwner} has built outside work.`,
  path: "/projects",
});

export default function Page() {
  return (
    <section>
      <PageHeader title="Projects">Things I've built outside work.</PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
