/**
 * Cooper's signature, traced from the favicon into one stroked path, so it can
 * draw itself in with a dash animation (see .signature in global.css).
 */
export function Signature({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="19 186 460 130"
      fill="none"
      role="img"
      aria-label="Cooper van Wijck"
      className={`signature ${className}`}
    >
      <path
        d="M86 196C84.3 196.9 80.7 198.2 76 201.4C71.3 204.6 63.2 210.7 58.1 215.1C52.9 219.6 48.8 223.9 45.3 228.1C41.7 232.2 39 236.2 36.8 240C34.6 243.8 33.1 247.7 32.1 251C31.1 254.3 31 257.7 31 260C31 262.3 31.4 263.4 31.8 265C32.3 266.6 32.9 268.2 33.6 269.7C34.4 271.2 35.3 272.7 36.4 274C37.5 275.4 38.1 276.3 40 277.8C42 279.3 45.2 281.7 48 283C50.9 284.4 53.8 285.2 57 285.8C60.2 286.4 63.5 286.6 67 286.5C70.5 286.4 74.5 285.8 78 285.1C81.5 284.4 84.2 283.8 88 282.4C91.8 281 95 280.3 101 276.9C107 273.5 119.3 264.6 124.1 261.8C128.8 259 128 260.4 129.7 260.1C131.4 259.8 132.8 259.9 134.4 260.1C136 260.4 137.5 260.9 139.1 261.6C140.7 262.4 139.7 260.9 144 264.7C148.3 268.4 159 278.9 165 284C171 289.1 175.2 292.2 180 295.2C184.8 298.2 189.5 300.5 194 302.1C198.5 303.7 203 304.6 207 304.8C211 305.1 214.2 304.7 218 303.6C221.8 302.6 226 300.8 230 298.6C234 296.4 234.2 296.4 242 290.5C249.8 284.6 268 270 277 263.3C286 256.7 286.8 256.2 296 250.8C305.2 245.3 323.5 235.3 332 230.8C340.5 226.3 341.7 226.1 347 223.8C352.3 221.5 356.7 219.5 364 217.1C371.3 214.7 382.2 211.3 391 209.4C399.8 207.5 410.5 206.3 417 205.7C423.5 205.1 426.2 205.5 430 205.7C433.8 205.9 435.1 205.9 440 206.6C444.9 207.4 454.7 209.2 459.5 210.3C464.3 211.4 467.4 212.6 469 213"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={13}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The divider between the signature and the domain: a short pen stroke on the
 * same slant and weight as the signature, not a typed pipe.
 */
export function PenDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M7.5 2.5C6.2 8.5 4.6 15 2.5 21.5"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}
