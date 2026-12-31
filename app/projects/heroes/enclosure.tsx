"use client";

import { useNear } from "app/lib/use-near";
import { useEffect, useRef, useState } from "react";

/**
 * The Meshbox enclosure, from the real CAD export and turning slowly. It leans
 * toward the pointer while it's over its panel, easing rather than snapping.
 *
 * The page arrives with a still picture of it, drawn from the same model at the
 * same angle. The 3D (enclosure-scene.ts) is fetched as it comes near the
 * screen, and takes the picture's place once its first frame is drawn. If it
 * never is, because the browser can't do WebGL or the connection drops, the
 * picture stays. It also stays where the 3D would look the same: one that
 * doesn't spin only moves for a mouse, which a phone hasn't got.
 */
export function Enclosure({
  color,
  still,
  priority = false,
  className = "",
  spin: spinning = true,
  frame: framing = "box",
}: {
  color: string;
  /** The picture's URL, made by scripts/render-enclosure-stills.mjs. */
  still: string;
  /** The picture is in view as the page opens, so fetch it before other images. */
  priority?: boolean;
  className?: string;
  /** Turn slowly on its own. Off, it holds its angle and only leans to the pointer. */
  spin?: boolean;
  /**
   * "box" frames the camera on the shell alone, as the product page always
   * has; the antennas stand up past it. "fill" fits the whole model, antennas
   * included, as large as it can be in its canvas at any angle, and centred.
   */
  frame?: "box" | "fill";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const near = useNear(ref);

  useEffect(() => {
    const host = ref.current;
    if (!host || !near) return;
    if (!spinning && !window.matchMedia("(any-hover: hover)").matches) return;
    let disposed = false;
    let cleanup = () => {};

    import("./enclosure-scene")
      .then(({ mountEnclosure }) => {
        if (disposed) return;
        cleanup = mountEnclosure(host, {
          color,
          spinning,
          framing,
          onDrawn: () => setDrawn(true),
        });
      })
      .catch((error) => console.warn("Meshbox model: keeping the still picture.", error));

    return () => {
      disposed = true;
      cleanup();
      setDrawn(false);
    };
  }, [color, spinning, framing, near]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {drawn ? null : (
        // biome-ignore lint/performance/noImgElement: already sized and compressed, and hashed by the import
        <img
          src={still}
          alt=""
          fetchPriority={priority ? "high" : undefined}
          // The scene is scaled by the canvas's height ("box") or by whichever
          // side is tighter ("fill"), so the picture is too.
          className={
            framing === "box"
              ? "absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
              : "absolute inset-0 size-full object-contain"
          }
        />
      )}
    </div>
  );
}
