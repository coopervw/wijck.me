"use client";

import { useState } from "react";
import { ORANGE } from "./app-tokens";
import { surface, themeClass } from "./app-ui";

// A price table the shape the suppliers print them: width breaks across, drop
// breaks down, a wholesale price in each cell. The figures are made up (real
// supplier pricing isn't mine to publish) but grow the way real ones do.
const widths = [600, 900, 1200, 1500, 1800, 2100, 2400, 2700, 3000];
const drops = [900, 1200, 1500, 1800, 2100, 2400, 2700, 3000];
const price = (w: number, d: number) => Math.round(95 + 0.055 * w + 0.03 * d + 0.000045 * w * d);
const cells = drops.map((d) => widths.map((w) => price(w, d)));
const lo = cells[0][0];
const hi = cells.at(-1)?.at(-1) ?? lo;

const m = (mm: number) => `${(mm / 1000).toFixed(1).replace(/\.0$/, "")}m`;
const money = (n: number) =>
  n.toLocaleString("en-AU", { style: "currency", currency: "AUD", minimumFractionDigits: 2 });

/**
 * The app's pricelist inspector (HeatGrid): cheapest cells faintest, dearest
 * most saturated. Point at a cell, or tab to one, and the readout prices it
 * the way a quote does: wholesale, plus 15% markup, plus GST.
 */
export function PriceGrid() {
  const [at, setAt] = useState({ r: 2, c: 5 });
  const wholesale = cells[at.r][at.c];
  const customer = wholesale * 1.15 * 1.1;

  return (
    <div className={`${themeClass("auto")} ${surface} p-4 sm:p-5`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-semibold">Roller blind · Category 3 · Standard trim</p>
        <p className="text-xs text-(--ui-muted)">Price guide, 1 July</p>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-(--ui-border)">
        {/* table! and max-w-none! undo the site's rule for prose tables, which scroll. */}
        <table className="table! w-full max-w-none! border-collapse text-xs tabular-nums">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border-r border-b border-(--ui-border) bg-(--ui-surface) px-3 py-2 text-left text-[10px] font-semibold whitespace-nowrap text-(--ui-muted)">
                Drop ↓&ensp;Width →
              </th>
              {widths.map((w, c) => (
                <th
                  key={w}
                  className={`border-b border-(--ui-border) px-2 py-2 text-right text-[10px] font-semibold transition-colors ${c === at.c ? "text-(--ui-fg)" : "text-(--ui-muted)"}`}
                >
                  {m(w)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {drops.map((d, r) => (
              <tr key={d} className="border-b border-(--ui-border) last:border-0">
                <th
                  scope="row"
                  className={`sticky left-0 z-10 border-r border-(--ui-border) bg-(--ui-surface) px-3 py-1.5 text-left font-semibold transition-colors ${r === at.r ? "text-(--ui-fg)" : "text-(--ui-muted)"}`}
                >
                  {m(d)}
                </th>
                {widths.map((w, c) => {
                  const value = cells[r][c];
                  const heat = 4 + ((value - lo) / (hi - lo)) * 32;
                  const chosen = r === at.r && c === at.c;
                  const cross = r === at.r || c === at.c;
                  return (
                    <td key={w} className="p-0">
                      <button
                        type="button"
                        onPointerEnter={() => setAt({ r, c })}
                        onFocus={() => setAt({ r, c })}
                        aria-label={`${m(w)} wide, ${m(d)} drop: $${value} wholesale`}
                        aria-pressed={chosen}
                        className={`block w-full px-2 py-1.5 text-right font-medium transition-[box-shadow,filter] duration-150 focus-visible:outline-none ${chosen ? "relative z-[1] text-white shadow-[0_4px_12px_-4px_rgba(234,106,44,0.7)]" : cross ? "brightness-[0.97] dark:brightness-125" : ""}`}
                        style={{
                          background: chosen
                            ? ORANGE
                            : `color-mix(in srgb, ${ORANGE} ${heat}%, transparent)`,
                        }}
                      >
                        {value}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm" aria-live="polite" aria-atomic="true">
        <div>
          <dt className="text-xs text-(--ui-muted)">Size</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">
            {widths[at.c]} × {drops[at.r]}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-(--ui-muted)">Wholesale</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{money(wholesale)}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--ui-muted)">Customer, inc GST</dt>
          <dd className="mt-0.5 font-semibold text-[#c2410c] tabular-nums dark:text-[#fb923c]">
            {money(customer)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
