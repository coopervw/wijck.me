import { pathOf } from "./hikes-data";
import { TOPO, TURN, track } from "./topo-track";

// MapPalette's light colours: the hike's track, and a recorded walk.
export const TRACK = "#c2552f";
export const WALK = "#2f6fd6";

export type View = readonly [x: number, y: number, w: number, h: number];

/** The gate-to-summit half of the track: gate, down to the river camp, up past the summit. */
export const outbound = track.slice(0, TURN + 1);

/**
 * A window onto the one stitched topo map, with the Mt Solitary track drawn
 * on it. `view` is the part of the map to show, in its pixels; it's cropped to
 * cover the box like a photo. Lines keep their on-screen width whatever the
 * zoom; anything drawn as children is in map pixels.
 */
export function TopoMap({
  view,
  walked,
  dim,
  children,
}: {
  view: View;
  /** points of the outbound half walked so far */
  walked?: number;
  /** the track fainter, so a corridor drawn over it stands out */
  dim?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <svg
      viewBox={view.join(" ")}
      preserveAspectRatio="xMidYMid slice"
      className="block size-full bg-[#f3f1e4]"
      aria-hidden="true"
    >
      <image href={TOPO.src} width={TOPO.w} height={TOPO.h} />
      <path
        d={pathOf(track)}
        fill="none"
        stroke={TRACK}
        strokeOpacity={dim ? 0.5 : 0.95}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {walked ? (
        <path
          d={pathOf(outbound.slice(0, walked + 1))}
          fill="none"
          stroke={WALK}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {children}
    </svg>
  );
}

/** The map's credit, as the app shows it. */
export function TopoCredit({ className = "" }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute right-1.5 bottom-1 rounded bg-white/75 px-1 text-[9px] text-neutral-700 ${className}`}
    >
      © Spatial Services NSW
    </span>
  );
}
