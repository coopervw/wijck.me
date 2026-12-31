"use client";

import { useState } from "react";

// `row` is the line its name sits on: on a phone they need one each.
// Victim bands (meshbox docs/analysis/rf-coexistence.md §1–§2), in MHz.
type Victim = {
  name: string;
  lo: number;
  hi: number;
  row: [wide: number, narrow: number];
  off?: boolean;
};
const victims: Victim[] = [
  { name: "mesh", lo: 915, hi: 928, row: [0, 4] },
  { name: "beidou", lo: 1559.052, hi: 1563.144, row: [0, 1] },
  { name: "gps", lo: 1574.397, hi: 1576.443, row: [1, 2] },
  { name: "glonass (off)", lo: 1598.06, hi: 1605.38, row: [2, 3], off: true },
  { name: "bluetooth", lo: 2400, hi: 2483.5, row: [0, 0] },
];

// The analysis's assumed harmonic levels at the module pin, before any
// filter (dBc): an unfiltered small PA. n = 1 is the carrier.
const dbc = [0, -20, -25, -35, -35, -40, -45, -45, -45, -45, -45, -50, -50, -50, -50, -50, -50];

const modules = {
  v: { name: "2 m module", lo: 134, hi: 174 },
  u: { name: "70 cm module", lo: 400, hi: 480 },
} as const;
type Mod = keyof typeof modules;

const presets: { label: string; mod: Mod; mhz: number }[] = [
  { label: "aprs 145.175", mod: "v", mhz: 145.175 },
  { label: "2 m 145.500", mod: "v", mhz: 145.5 },
  { label: "70 cm 439.000", mod: "u", mhz: 439 },
  { label: "uhf 459.9375", mod: "u", mhz: 459.9375 },
];

const F0 = 100;
const F1 = 2600;
const L = 20;
// The plot's width. A phone gets a drawing of its own, not the wide one shrunk
// until nobody can read it.
const WIDE = 680;
const NARROW = 312;
const TOP = 46;
const BASE = 220;
const y = (db: number) => TOP + (-db / 60) * (BASE - TOP);

const ticks = [
  [100, "100 MHz"],
  [200, "200"],
  [500, "500"],
  [1000, "1 GHz"],
  [2000, "2 GHz"],
] as const;

type Spike = { n: number; f: number; db: number; hit?: Victim };

function Chart({
  spikes,
  mod,
  mhz,
  width: W,
  className,
}: {
  spikes: Spike[];
  mod: Mod;
  mhz: number;
  width: number;
  className: string;
}) {
  // Rounded, so the server and the browser draw the same numbers.
  const x = (f: number) =>
    Math.round(
      (L + ((Math.log10(f) - Math.log10(F0)) / (Math.log10(F1) - Math.log10(F0))) * W) * 100,
    ) / 100;
  const wide = W === WIDE;
  const above = wide ? 0 : 30; // room for the extra lines of names
  const nameY = (v: Victim) => 18 - above + v.row[wide ? 0 : 1] * 11;
  return (
    <svg
      viewBox={`${wide ? 0 : -4} ${-above} ${L + W + 20} ${280 + above}`}
      className={`mt-6 w-full font-mono ${className}`}
      role="img"
      aria-label={`Harmonics of ${mhz.toFixed(4)} MHz`}
    >
      {[0, -20, -40, -60].map((db) => (
        <g key={db}>
          <line x1={L} x2={L + W} y1={y(db)} y2={y(db)} stroke="rgba(255,255,255,0.08)" />
          <text x={L} y={y(db) - 4} fontSize="10" fill="#7a7a7a">
            {wide ? `${db} dBc` : db}
          </text>
        </g>
      ))}
      {wide ? null : (
        <text x={L} y={y(0) - 16} fontSize="10" fill="#7a7a7a">
          dBc
        </text>
      )}
      {victims.map((v) => (
        <g key={v.name} opacity={v.off ? 0.55 : 1}>
          <rect
            x={x(v.lo) - 2}
            y={TOP - 10}
            width={Math.max(4, x(v.hi) - x(v.lo) + 4)}
            height={BASE - TOP + 10}
            fill="rgba(255,255,255,0.07)"
          />
          <text x={x(v.lo) - 4} y={nameY(v)} fontSize="10" fill="#b6b6b6" textAnchor="end">
            {v.name}
          </text>
          <line
            x1={x(v.lo) - 2}
            x2={x(v.lo) - 2}
            y1={nameY(v) + 2}
            y2={TOP - 10}
            stroke="rgba(255,255,255,0.2)"
          />
        </g>
      ))}
      {spikes.map((s) => {
        const colour =
          s.n === 1 ? "#fff" : s.hit ? (s.hit.off ? "#ffb84d" : "#ff5c5c") : "var(--pa)";
        return (
          <g key={s.n}>
            <line
              x1={x(s.f)}
              x2={x(s.f)}
              y1={BASE}
              y2={y(s.db)}
              style={{ stroke: colour }}
              strokeWidth={s.n === 1 ? 2.5 : 2}
            />
            <circle cx={x(s.f)} cy={y(s.db)} r="2.5" style={{ fill: colour }} />
            {s.n <= 6 || s.hit ? (
              <text
                x={x(s.f)}
                y={y(s.db) - 7}
                fontSize="9.5"
                style={{ fill: colour }}
                textAnchor="middle"
              >
                {s.n === 1 ? "tx" : `×${s.n}`}
              </text>
            ) : null}
          </g>
        );
      })}
      <line x1={L} x2={L + W} y1={BASE} y2={BASE} stroke="rgba(255,255,255,0.4)" />
      {ticks.map(([f, t]) => (
        <g key={f}>
          <line x1={x(f)} x2={x(f)} y1={BASE} y2={BASE + 5} stroke="rgba(255,255,255,0.4)" />
          <text x={x(f)} y={BASE + 18} fontSize="10" fill="#b6b6b6" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      {/* What each module can tune, under the axis: the one in use in the accent. */}
      {(Object.keys(modules) as Mod[]).map((k) => (
        <rect
          key={k}
          x={x(modules[k].lo)}
          y={BASE + 30}
          width={x(modules[k].hi) - x(modules[k].lo)}
          height="6"
          rx="3"
          style={{ fill: k === mod ? "var(--pa)" : "rgba(255,255,255,0.14)" }}
        />
      ))}
      <text x={L} y={BASE + 52} fontSize="9.5" fill="#7a7a7a">
        tuning range
      </text>
    </svg>
  );
}

/**
 * A transmit frequency and where its harmonics land: on the mesh, the
 * satellite receivers, Bluetooth, or nothing.
 */
export function Harmonics() {
  const [mod, setMod] = useState<Mod>("v");
  const [mhz, setMhz] = useState(145.175);
  const m = modules[mod];

  const spikes = dbc
    .map((db, i) => {
      const n = i + 1;
      const f = n * mhz;
      const hit = n > 1 ? victims.find((v) => f >= v.lo && f <= v.hi) : undefined;
      return { n, f, db, hit };
    })
    .filter((s) => s.f <= F1);
  const hits = spikes.filter((s) => s.hit);

  const pick = (next: Mod, f?: number) => {
    setMod(next);
    setMhz(f ?? (next === "v" ? 145.175 : 439));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-sm">
        <fieldset className="flex gap-2">
          <legend className="sr-only">Module</legend>
          {(Object.keys(modules) as Mod[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === mod}
              onClick={() => pick(k)}
              className={`rounded-full px-3.5 py-1.5 transition-colors pointer-coarse:py-2 ${
                k === mod
                  ? "bg-(--pa) text-white"
                  : "text-(--ink) ring-1 ring-white/20 hover:text-white"
              }`}
            >
              {modules[k].name}
            </button>
          ))}
        </fieldset>
      </div>

      <Chart spikes={spikes} mod={mod} mhz={mhz} width={NARROW} className="md:hidden" />
      <Chart spikes={spikes} mod={mod} mhz={mhz} width={WIDE} className="hidden md:block" />

      <div className="mt-2 flex flex-wrap items-center gap-4">
        <label className="flex min-w-0 flex-1 items-center gap-4 font-mono text-sm">
          <span className="sr-only">Transmit frequency</span>
          <input
            type="range"
            min={m.lo}
            max={m.hi}
            step={0.0125}
            value={mhz}
            onChange={(e) => setMhz(Number(e.target.value))}
            className="min-w-40 flex-1 accent-(--pa)"
          />
          <span className="font-bit text-4xl leading-none text-white">
            {/* NeueBit's digits differ in width: a box as wide as the widest value keeps the slider still. */}
            <span className="inline-block w-[2.95em] text-right">{mhz.toFixed(4)}</span>
            <span className="ml-1.5 font-mono text-sm text-(--ink)">MHz</span>
          </span>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => pick(p.mod, p.mhz)}
            className="rounded-md px-2.5 py-1 pointer-coarse:py-2.5 text-(--ink) ring-1 ring-white/15 hover:text-white hover:ring-white/40"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* The tallest readout, hidden, shares the cell, so the panel never changes height. */}
      <div className="mt-6 grid border-t border-white/15 pt-5 font-mono text-sm">
        <div aria-hidden="true" className="invisible col-start-1 row-start-1 space-y-1.5">
          <p>tx 145.1750 MHz</p>
          <p>×11 = 1600.500 MHz lands on glonass, which the gnss doesn't use</p>
          <p>×17 = 2483.500 MHz lands on bluetooth</p>
        </div>
        <div className="col-start-1 row-start-1 space-y-1.5" aria-live="polite">
          <p className="text-white">tx {mhz.toFixed(4)} MHz</p>
          {hits.length ? (
            hits.map((s) => (
              <p key={s.n} className={s.hit?.off ? "text-[#ffb84d]" : "text-[#ff5c5c]"}>
                ×{s.n} = {s.f.toFixed(3)} MHz lands on {s.hit?.name.replace(" (off)", "")}
                {s.hit?.off ? ", which the gnss doesn't use" : ""}
              </p>
            ))
          ) : (
            <p className="text-(--ink)">no harmonic lands on the mesh, gps, beidou or bluetooth</p>
          )}
        </div>
      </div>
    </div>
  );
}
