// Where each project's page components are registered, keyed by the slug its
// data (data.ts, which also carries its OG face) declares. Add a project there
// and this is a type error until its hero is in; the showcase is the one
// optional piece. Its card art is in card-registry.tsx, split off so the home
// page doesn't import these.
import type { Project, ProjectSlug } from "./data";
import { HikesHero } from "./heroes/hikes";
import { MeshboxHero } from "./heroes/meshbox";
import { QuotebookHero } from "./heroes/quotebook";
import { HikesShowcase } from "./showcase/hikes";
import { MeshboxShowcase } from "./showcase/meshbox";
import { QuotebookShowcase } from "./showcase/quotebook";

type Registration = {
  /** The product bit at the top of the project's page. */
  hero: (props: { project: Project }) => React.ReactNode;
  /** More of the product, under its features. Not every project has one. */
  showcase?: () => React.ReactNode;
};

export const registry: Record<ProjectSlug, Registration> = {
  hikes: { hero: HikesHero, showcase: HikesShowcase },
  meshbox: { hero: MeshboxHero, showcase: MeshboxShowcase },
  quotebook: { hero: QuotebookHero, showcase: QuotebookShowcase },
};
