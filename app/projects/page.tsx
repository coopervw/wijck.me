import { ProjectCard } from "app/components/project-card";
import { projects } from "./data";

export const metadata = {
  title: "Projects",
  description: "Things Cooper van Wijck has built outside work.",
};

export default function Page() {
  return (
    <section className="pt-16">
      <h1 className="mb-12 font-display text-7xl leading-none tracking-tight sm:text-9xl">
        Projects
      </h1>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
