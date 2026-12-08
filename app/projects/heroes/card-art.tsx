import type { Project } from "../data";
import { Enclosure } from "./enclosure";
import { profile } from "./hikes";
import { QuoteTotals } from "./quote-totals";
import { ShadecoRings } from "./rings";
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
function QuotebookArt() {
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
function HikesArt() {
  const step = W / (profile.length - 1);
  const d = profile.map((v, i) => `${i ? "L" : "M"}${i * step} ${100 - v}`).join("");
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-20 [translate:calc(var(--px,0)*-18px)_calc(var(--py,0)*-18px)] transition-[scale] duration-[2000ms] ease-out-soft group-hover:scale-110"
      >
        {lines.map((p, i) => (
          <path
            key={p}
            d={p}
            fill="none"
            stroke="currentColor"
            strokeWidth={i % 5 === 0 ? 1.6 : 0.8}
          />
        ))}
      </svg>
      <svg
        viewBox={`0 0 ${W} 100`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-[22%] h-24 w-full [translate:calc(var(--px,0)*8px)_calc(var(--py,0)*10px)]"
      >
        <path
          d={d}
          fill="none"
          stroke="#d9a066"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/**
 * The real enclosure, antennas and all, held still and fitted to the card's
 * slot between the year and the title; it spins in the hero.
 */
function MeshboxArt({ project }: { project: Project }) {
  return (
    <Enclosure
      color={project.theme.accent}
      spin={false}
      frame="fill"
      className="absolute inset-0"
    />
  );
}

/** Each project's hero, without its type, for the cards on the home page. */
export function CardArt({ project }: { project: Project }) {
  switch (project.slug) {
    case "quotebook":
      // The rings behind the whole card, as in the hero; the panel is in its slot.
      return (
        <ShadecoRings className="pointer-events-none absolute -top-[28%] -right-[70%] aspect-square w-[175%] text-[#ff7425] [translate:calc(var(--px,0)*-12px)_calc(var(--py,0)*-12px)]" />
      );
    case "hikes":
      return <HikesArt />;
    default:
      return null;
  }
}

/**
 * Art that has to stay clear of the title: drawn in the space between the
 * card's top line and its title, not across the whole card.
 */
export function CardFigure({ project }: { project: Project }) {
  switch (project.slug) {
    case "quotebook":
      return <QuotebookArt />;
    case "meshbox":
      return <MeshboxArt project={project} />;
    default:
      return null;
  }
}
