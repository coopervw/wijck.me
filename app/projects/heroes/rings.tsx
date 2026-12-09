// The Shadeco rings: seven equal circles, each nudged off the centre a little,
// from the business's own mark (shadecorings.svg, 720 × 720). The mark has one
// circle twice over; it's drawn once here.
const centres: [number, number][] = [
  [349.02, 360],
  [334.26, 339.12],
  [372.42, 372.96],
  [372.42, 339.12],
  [349.02, 397.62],
  [334.26, 382.86],
  [385.74, 382.86],
];

/** The Shadeco ring orange (a Tailwind text colour), for the hero's rings and the card's alike. */
export const RING_ORANGE = "text-[#ff7425]";

/**
 * The rings, drawn in currentColor. Sized and placed by the caller; the hero
 * blows them up past its edges so only their arcs cross it.
 */
export function ShadecoRings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 720 720" fill="none" aria-hidden="true" className={className}>
      {centres.map(([cx, cy]) => (
        <circle
          key={`${cx},${cy}`}
          cx={cx}
          cy={cy}
          r={313.83}
          stroke="currentColor"
          strokeWidth={6}
        />
      ))}
    </svg>
  );
}
