import type { Project } from "../data";
import { PointerVars } from "./pointer-vars";
import { QuoteTotals } from "./quote-totals";
import { RING_ORANGE, ShadecoRings } from "./rings";

/**
 * The Shadeco ring orange, with Quotebook's own stone and ink. The name is in
 * Kyoto Extrabold Italic, and the app's real Totals panel, tilted in 3D, runs
 * in front of it. It settles flat on hover, like it's being picked up.
 * Behind it all, the Shadeco rings, a shade lighter than the orange, blown up
 * well past the edges and pushed off to the top right, drifting with the
 * pointer a touch less than the panel does.
 */
export function QuotebookHero({ project }: { project: Project }) {
  return (
    <section className="group relative isolate overflow-hidden rounded-[2rem] bg-(--bg) px-6 pt-10 pb-0 text-(--fg) [perspective:1400px] sm:px-10 sm:pt-14">
      <ShadecoRings
        className={`pointer-events-none absolute -top-[55%] -right-[45%] -z-10 aspect-square w-[130%] min-w-[44rem] ${RING_ORANGE} [translate:calc(var(--px,0)*-14px)_calc(var(--py,0)*-14px)]`}
      />
      <p className="font-mono text-sm text-(--ink)">
        {project.year} · {project.status}
      </p>
      <h1 className="relative z-0 mt-2 font-serif text-[clamp(4.5rem,21vw,17rem)] leading-[0.85] font-extrabold tracking-[-0.03em] italic">
        Quote
        <br />
        <span className="text-(--pa)">book</span>
      </h1>

      <div className="relative z-10 mx-auto -mt-[11vw] w-[min(26rem,92%)] origin-bottom [transform-style:preserve-3d] transition-transform duration-[900ms] ease-out-soft [transform:rotateX(28deg)_rotateZ(-7deg)_translateY(1rem)] group-hover:[transform:rotateX(8deg)_rotateZ(-2deg)_translateY(-0.5rem)] -mb-32 md:-mt-[13rem] md:mr-4 md:ml-auto">
        <div className="[transform:rotateX(calc(var(--py,0)*-7deg))_rotateY(calc(var(--px,0)*9deg))]">
          <QuoteTotals className="rounded-b-none pb-40 text-[13px] shadow-[0_40px_80px_-24px_rgba(24,22,20,0.35)] sm:pb-44 sm:text-base" />
        </div>
      </div>
      <PointerVars />
    </section>
  );
}
