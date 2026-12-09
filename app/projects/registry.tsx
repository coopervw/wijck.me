// The one place each project's components are registered. A project's data
// (data.ts, including its OG face) names its slug; this file is keyed by that
// slug, so adding a project there is a type error here until its hero and card
// art are in, and `og` is required on the data. Only the showcase is optional.
import type { Project, ProjectSlug } from "./data";
import {
  HikesCardArt,
  MeshboxCardFigure,
  QuotebookCardArt,
  QuotebookCardFigure,
} from "./heroes/card-art";
import { HikesHero } from "./heroes/hikes";
import { MeshboxHero } from "./heroes/meshbox";
import { QuotebookHero } from "./heroes/quotebook";
import { HikesShowcase } from "./showcase/hikes";
import { MeshboxShowcase } from "./showcase/meshbox";
import { QuotebookShowcase } from "./showcase/quotebook";

type Piece = (props: { project: Project }) => React.ReactNode;

type Registration = {
  /** The product bit at the top of the project's page. */
  hero: Piece;
  /** More of the product, under its features. Not every project has one. */
  showcase?: () => React.ReactNode;
  /**
   * The home page card's art, and at least one of two kinds: `art` fills the
   * whole card, behind everything; `figure` is drawn in the slot between the
   * card's top line and its title, so it stays clear of the type.
   */
  card: { art: Piece; figure?: Piece } | { art?: Piece; figure: Piece };
};

export const registry: Record<ProjectSlug, Registration> = {
  hikes: {
    hero: HikesHero,
    showcase: HikesShowcase,
    card: { art: HikesCardArt },
  },
  meshbox: {
    hero: MeshboxHero,
    showcase: MeshboxShowcase,
    card: { figure: MeshboxCardFigure },
  },
  quotebook: {
    hero: QuotebookHero,
    showcase: QuotebookShowcase,
    card: { art: QuotebookCardArt, figure: QuotebookCardFigure },
  },
};

/** A project card's art over its whole panel, if it has any. */
export function CardArt({ project }: { project: Project }) {
  const Art = registry[project.slug].card.art;
  return Art ? <Art project={project} /> : null;
}

/** A project card's art that has to stay clear of the title, if it has any. */
export function CardFigure({ project }: { project: Project }) {
  const Figure = registry[project.slug].card.figure;
  return Figure ? <Figure project={project} /> : null;
}
