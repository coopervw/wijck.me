import type { Project } from "../data";
import { PointerVars } from "./pointer-vars";
import { contours } from "./topo";

const W = 1200;
const H = 720;
const lines = contours(W, H);

// A rough profile of a big descent and climb, for the strip along the bottom.
export const profile = [
  0, 4, 10, 22, 40, 62, 80, 92, 97, 99, 98, 94, 88, 84, 86, 80, 70, 58, 50, 46, 48, 44, 38, 30, 26,
];

/**
 * The Hikes app's sage palette, the name in Neue Gstaad Compressed, and contour
 * lines that cross it. The top layer of lines is drawn in the page colour, so
 * they cut through the letters like a map printed over the type.
 */
export function HikesHero({ project }: { project: Project }) {
  const step = W / (profile.length - 1);
  const profilePath = profile.map((v, i) => `${i ? "L" : "M"}${i * step} ${100 - v}`).join("");
  return (
    <section className="group relative isolate overflow-hidden rounded-[2rem] bg-(--bg) text-(--fg)">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 -z-10 size-full text-(--fg) opacity-15 [translate:calc(var(--px,0)*-24px)_calc(var(--py,0)*-24px)] transition-[scale] duration-[2000ms] ease-out-soft group-hover:scale-105"
        aria-hidden="true"
      >
        {lines.map((d, i) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={i % 5 === 0 ? 1.6 : 0.8}
          />
        ))}
      </svg>

      <div className="relative px-6 pt-10 sm:px-10 sm:pt-14">
        <div className="flex justify-between font-mono text-sm text-(--ink)">
          <span>
            {project.year} · {project.status}
          </span>
          <span className="hidden sm:inline">33°43′S 150°19′E</span>
        </div>
        <h1 className="mt-4 font-display-compressed text-[clamp(9rem,48vw,30rem)] leading-[0.78] tracking-[-0.01em] text-(--pa)">
          Hikes
        </h1>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 size-full text-(--bg) [translate:calc(var(--px,0)*14px)_calc(var(--py,0)*14px)]"
          aria-hidden="true"
        >
          {lines
            .filter((_, i) => i % 3 === 0)
            .map((d) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.1}
                opacity={0.8}
              />
            ))}
        </svg>
      </div>

      <div className="relative mt-6 px-6 pb-8 sm:px-10">
        <svg
          viewBox={`0 0 ${W} 100`}
          preserveAspectRatio="none"
          className="h-16 w-full [translate:calc(var(--px,0)*10px)_0]"
          aria-hidden="true"
        >
          <path d={`${profilePath}L${W} 100L0 100Z`} fill="currentColor" opacity={0.12} />
          <path
            d={profilePath}
            fill="none"
            stroke="#d9a066"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="mt-2 flex justify-between font-mono text-xs text-(--ink)">
          <span>0 km</span>
          <span>Elevation, a big day out</span>
          <span>18 km</span>
        </div>
      </div>
      <PointerVars />
    </section>
  );
}
