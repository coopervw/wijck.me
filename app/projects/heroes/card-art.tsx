import type { Project } from "../data";
import { Enclosure } from "./enclosure";
import { profile } from "./hikes";
import { quoteLines } from "./quotebook";
import { contours } from "./topo";

const W = 600;
const H = 640;
const lines = contours(W, H, 7);

/** The quote sheet from the Quotebook hero, tilted and settling on hover. */
function QuotebookArt() {
  return (
    <div className="absolute inset-x-0 top-0 h-[62%] [perspective:900px]" aria-hidden="true">
      <div className="absolute top-[4.5rem] right-[-12%] w-[78%] origin-bottom-left rounded-xl bg-white p-5 text-black shadow-[0_30px_60px_-20px_rgba(60,20,0,0.45)] transition-transform duration-[900ms] ease-out-soft [transform:rotateX(24deg)_rotateZ(-9deg)] group-hover:[transform:rotateX(8deg)_rotateZ(-4deg)_translateY(-0.4rem)]">
        <div className="h-2 w-16 rounded-full bg-black/80" />
        <div className="mt-4 divide-y divide-black/10 border-y border-black/10 font-mono text-[0.6rem]">
          {quoteLines.map(([item, , price]) => (
            <div key={item} className="flex justify-between gap-3 py-2">
              <span className="truncate">{item}</span>
              <span className="tabular-nums">{price}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-end font-mono text-[0.6rem] tabular-nums">$2,114.00</div>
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
        className="absolute inset-0 size-full opacity-20 transition-[scale] duration-[2000ms] ease-out-soft group-hover:scale-110"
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
        className="absolute inset-x-0 top-[22%] h-24 w-full"
      >
        <path d={`${d}L${W} 100L0 100Z`} fill="currentColor" opacity={0.1} />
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

/** The real enclosure, turning in the top of the card. */
function MeshboxArt({ project }: { project: Project }) {
  return <Enclosure color={project.theme.accent} className="absolute inset-x-0 top-0 h-[64%]" />;
}

/** Each project's hero, without its type, for the cards on the home page. */
export function CardArt({ project }: { project: Project }) {
  switch (project.slug) {
    case "quotebook":
      return <QuotebookArt />;
    case "hikes":
      return <HikesArt />;
    case "meshbox":
      return <MeshboxArt project={project} />;
    default:
      return null;
  }
}
