"use client";

import { useNear } from "app/lib/use-near";
import { useRef } from "react";
import { TOPO } from "./topo-track";

/**
 * The topo map itself, inside whatever SVG it's drawn in. It's half a megabyte,
 * so it's fetched as that comes near the screen: an SVG's images have no
 * `loading="lazy"` to ask for that.
 */
export function TopoImage() {
  const svg = useRef<SVGSVGElement | null>(null);
  const near = useNear(svg);
  return (
    <image
      ref={(image) => {
        svg.current = image?.ownerSVGElement ?? null;
      }}
      href={near ? TOPO.src : undefined}
      width={TOPO.w}
      height={TOPO.h}
    />
  );
}
