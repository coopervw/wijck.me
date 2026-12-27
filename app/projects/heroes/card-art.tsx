import type { Project } from "../data";
import { Enclosure } from "./enclosure";
import enclosureStill from "./enclosure-card.webp";
import { ContourLines, ElevationLine } from "./hikes-art";
import { QuoteTotals } from "./quote-totals";
import { RING_ORANGE, ShadecoRings } from "./rings";
import { contours } from "./topo";

const W = 600;
const H = 640;
const lines = contours(W, H, 7);

/**
 * Quotebook's real Totals panel, tilted, settling on hover. It sits in the
 * card's own slot between the year and the title, pinned to the slot's bottom
 * by its lowest corner. Everything in it is sized in em, and the em follows
 * the slot's height (cqh), so the tilted panel always fits the slot with room
 * to spare above and below: it can't reach the status line or the title.
 */
export function QuotebookCardFigure() {
  return (
    <div className="absolute inset-0 [container-type:size] [perspective:900px]" aria-hidden="true">
      <div className="absolute right-[-4%] bottom-0 w-[23em] max-w-[90%] origin-bottom-left text-[min(11px,calc((100cqh-1.25rem)/20))] [transform-style:preserve-3d] transition-transform duration-[900ms] ease-out-soft [transform:rotateX(24deg)_rotateZ(-9deg)] group-hover:[transform:rotateX(8deg)_rotateZ(-4deg)_translateY(-0.4rem)]">
        <div className="[transform:rotateX(calc(var(--py,0)*-7deg))_rotateY(calc(var(--px,0)*9deg))]">
          <QuoteTotals
            padding="p-[1.6em]"
            className="shadow-[0_30px_60px_-20px_rgba(60,20,0,0.45)]"
          />
        </div>
      </div>
    </div>
  );
}

/** The Hikes contours and the ochre elevation line. */
export function HikesCardArt() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-20 [translate:calc(var(--px,0)*-18px)_calc(var(--py,0)*-18px)] transition-[scale] duration-[2000ms] ease-out-soft group-hover:scale-110"
      >
        <ContourLines lines={lines} />
      </svg>
      <svg
        viewBox={`0 0 ${W} 100`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-[22%] h-24 w-full [translate:calc(var(--px,0)*8px)_calc(var(--py,0)*10px)]"
      >
        <ElevationLine width={W} />
      </svg>
    </div>
  );
}

/**
 * The real enclosure, antennas and all, held still and fitted to the card's
 * slot between the year and the title; it spins in the hero.
 */
export function MeshboxCardFigure({ project }: { project: Project }) {
  return (
    <Enclosure
      color={project.theme.accent}
      still={enclosureStill.src}
      spin={false}
      frame="fill"
      className="absolute inset-0"
    />
  );
}

/**
 * The rings behind the whole Quotebook card, as in the hero; the panel is in
 * its slot.
 */
export function QuotebookCardArt() {
  return (
    <ShadecoRings
      className={`pointer-events-none absolute -top-[28%] -right-[70%] aspect-square w-[175%] ${RING_ORANGE} [translate:calc(var(--px,0)*-12px)_calc(var(--py,0)*-12px)]`}
    />
  );
}
