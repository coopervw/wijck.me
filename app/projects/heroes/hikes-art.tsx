import { HIKES_OCHRE } from "../showcase/app-tokens";

// A rough profile of a big descent and climb, for the strip along the bottom.
const profile = [
  0, 4, 10, 22, 40, 62, 80, 92, 97, 99, 98, 94, 88, 84, 86, 80, 70, 58, 50, 46, 48, 44, 38, 30, 26,
];

/** The elevation profile as an SVG path, `width` wide and 100 tall. */
export function elevationPath(width: number) {
  const step = width / (profile.length - 1);
  return profile.map((v, i) => `${i ? "L" : "M"}${i * step} ${100 - v}`).join("");
}

/** Contour lines as paths in currentColor, every fifth one heavier. */
export function ContourLines({ lines }: { lines: readonly string[] }) {
  return lines.map((d, i) => (
    <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth={i % 5 === 0 ? 1.6 : 0.8} />
  ));
}

/** The ochre elevation line, drawn over a `width` × 100 box. */
export function ElevationLine({ width }: { width: number }) {
  return (
    <path
      d={elevationPath(width)}
      fill="none"
      stroke={HIKES_OCHRE}
      strokeWidth={2}
      vectorEffect="non-scaling-stroke"
    />
  );
}
