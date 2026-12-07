import type { Project } from "../data";

// An illustration, not a real quote: the shape of what the app sends.
export const quoteLines = [
  ["Roller blind, blockout", "1210 × 1840", "$412.00"],
  ["Roman blind, linen", "900 × 1500", "$538.00"],
  ["Plantation shutter", "1500 × 1200", "$1,164.00"],
];

/**
 * The Shadeco ring orange, with Quotebook's own stone and ink. The name is in
 * Kyoto Extrabold Italic, and a sheet of quote paper tilted in 3D that the name runs behind. The paper settles flat on
 * hover, like it's being picked up.
 */
export function QuotebookHero({ project }: { project: Project }) {
  return (
    <section className="group relative isolate overflow-hidden rounded-[2rem] bg-(--bg) px-6 pt-10 pb-0 text-(--fg) [perspective:1400px] sm:px-10 sm:pt-14">
      <p className="font-mono text-sm opacity-70">
        {project.year} · {project.status}
      </p>
      <h1 className="relative z-0 mt-2 font-serif text-[clamp(4.5rem,21vw,17rem)] leading-[0.85] font-extrabold tracking-[-0.03em] italic">
        Quote
        <br />
        <span className="text-(--pa)">book</span>
      </h1>

      <div
        className="relative z-10 mx-auto -mt-[11vw] mb-0 w-[min(32rem,92%)] origin-bottom rounded-t-xl bg-white p-6 pb-12 text-black shadow-[0_40px_80px_-24px_rgba(24,22,20,0.35)] ring-1 ring-black/5 transition-[rotate,translate,transform] duration-[900ms] ease-out-soft [transform:rotateX(28deg)_rotateZ(-7deg)_translateY(1rem)] group-hover:[transform:rotateX(8deg)_rotateZ(-2deg)_translateY(-0.5rem)] sm:p-8 sm:pb-14 md:-mt-[13rem] md:mr-4 md:ml-auto"
        aria-hidden="true"
      >
        <div className="flex items-baseline justify-between">
          <span className="font-serif text-2xl font-extrabold italic">Quote</span>
          <span className="font-mono text-xs text-neutral-500">Sample</span>
        </div>
        <div className="mt-6 divide-y divide-black/10 border-y border-black/10 font-mono text-[0.7rem] sm:text-xs">
          {quoteLines.map(([item, size, price]) => (
            <div
              key={item}
              className="grid grid-cols-[1fr_auto] gap-3 py-2.5 sm:grid-cols-[1fr_auto_auto]"
            >
              <span className="truncate">{item}</span>
              <span className="hidden text-neutral-500 sm:inline">{size}</span>
              <span className="tabular-nums">{price}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between font-mono text-xs">
          <span className="text-neutral-500">Total inc. GST</span>
          <span className="tabular-nums">$2,114.00</span>
        </div>
      </div>
    </section>
  );
}
