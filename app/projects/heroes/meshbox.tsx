import type { Project } from "../data";
import { Enclosure } from "./enclosure";
import still from "./enclosure-hero.webp";

/**
 * Black panel, the name in NeueBit like a radio's LCD, and the real enclosure
 * turning in 3D between two copies of the name: a solid one behind it and an
 * outline in front, so the case sits inside the type.
 */
export function MeshboxHero({ project }: { project: Project }) {
  const title =
    "absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-bit text-[clamp(6rem,30vw,24rem)] leading-none tracking-[-0.02em] select-none";
  return (
    <section className="relative isolate h-[min(52rem,max(30rem,110vw))] overflow-hidden rounded-[2rem] bg-(--bg) text-(--fg) sm:h-[min(52rem,80vw)]">
      <div className="absolute inset-x-0 top-0 z-30 flex justify-between px-6 pt-6 font-mono text-xs text-(--ink) sm:px-10 sm:pt-8 sm:text-sm">
        <span>
          {project.year} · {project.status}
        </span>
        <span className="hidden sm:inline">VHF 144–148 · UHF 420–450 MHz</span>
      </div>

      <h1 className={`${title} z-0`}>meshbox</h1>
      <Enclosure
        color={project.theme.accent}
        still={still.src}
        priority
        className="absolute inset-0 z-10"
      />
      <p
        className={`${title} z-20 text-transparent [-webkit-text-stroke:1.5px_var(--fg)]`}
        aria-hidden="true"
      >
        meshbox
      </p>

      <div className="absolute inset-x-0 bottom-0 z-30 flex justify-between px-6 pb-6 font-mono text-xs text-(--ink) sm:px-10 sm:pb-8 sm:text-sm">
        <span>enclosure_body.stl</span>
        <span className="hidden [@media(hover:hover)]:inline">ESP32-S3 · RAK4631 · 21700</span>
      </div>
    </section>
  );
}
