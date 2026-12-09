// The home page cards' art, registered by slug like registry.tsx but kept in
// its own module: the home page imports this and must not import the heroes
// and showcases there, or their client chunks load on the home page too.
// Adding a project is a type error here until it has card art.
import type { Project, ProjectSlug } from "./data";
import {
  HikesCardArt,
  MeshboxCardFigure,
  QuotebookCardArt,
  QuotebookCardFigure,
} from "./heroes/card-art";

type Piece = (props: { project: Project }) => React.ReactNode;

/**
 * At least one of two kinds of art: `art` fills the whole card, behind
 * everything; `figure` is drawn in the slot between the card's top line and
 * its title, so it stays clear of the type.
 */
type CardArtSet = { art: Piece; figure?: Piece } | { art?: Piece; figure: Piece };

export const cardRegistry: Record<ProjectSlug, CardArtSet> = {
  hikes: { art: HikesCardArt },
  meshbox: { figure: MeshboxCardFigure },
  quotebook: { art: QuotebookCardArt, figure: QuotebookCardFigure },
};

/** A project card's art over its whole panel, if it has any. */
export function CardArt({ project }: { project: Project }) {
  const Art = cardRegistry[project.slug].art;
  return Art ? <Art project={project} /> : null;
}

/** A project card's art that has to stay clear of the title, if it has any. */
export function CardFigure({ project }: { project: Project }) {
  const Figure = cardRegistry[project.slug].figure;
  return Figure ? <Figure project={project} /> : null;
}
