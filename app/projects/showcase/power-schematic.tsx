"use client";

import { useState } from "react";

type Block = { id: string; x: number; y: number; w: number; h: number; label: string; sub: string };

// The box's two power domains (SPEC §2–§4), laid out as a block diagram.
const blocks: Block[] = [
  { id: "gnss", x: 36, y: 60, w: 84, h: 38, label: "gnss", sub: "l76k" },
  { id: "env", x: 134, y: 60, w: 84, h: 38, label: "weather", sub: "bme680" },
  { id: "motion", x: 232, y: 60, w: 84, h: 38, label: "motion", sub: "lis3dh" },
  { id: "rak", x: 106, y: 140, w: 140, h: 56, label: "rak4631", sub: "nrf52840 · ble" },
  { id: "flash", x: 36, y: 226, w: 84, h: 38, label: "log", sub: "2 mb flash" },
  { id: "cell", x: 134, y: 226, w: 84, h: 38, label: "cell", sub: "21700" },
  { id: "lora", x: 232, y: 226, w: 84, h: 38, label: "mesh", sub: "915 mhz" },
  { id: "v", x: 380, y: 60, w: 120, h: 38, label: "sa818s-v", sub: "2 m · lpf 200" },
  { id: "u", x: 380, y: 112, w: 120, h: 38, label: "sa818s-u", sub: "70 cm · lpf 500" },
  { id: "dip", x: 560, y: 86, w: 124, h: 38, label: "diplexer", sub: "v/u antenna" },
  { id: "esp", x: 380, y: 172, w: 160, h: 50, label: "esp32-s3", sub: "ble · aprs · tx rules" },
  { id: "sw", x: 380, y: 246, w: 120, h: 38, label: "load switch", sub: "soft start" },
];

type Wire = { d: string; needs: string[] };

// Wires, each live when every block it joins is.
const wires: Wire[] = [
  { d: "M78 98V154H106", needs: ["gnss"] },
  { d: "M176 98V140", needs: ["env"] },
  { d: "M274 98V154H246", needs: ["motion"] },
  { d: "M78 226V184H106", needs: ["flash"] },
  { d: "M176 226V196", needs: ["cell"] },
  { d: "M274 226V184H246", needs: ["lora"] },
  { d: "M440 246V222", needs: ["sw", "esp"] },
  { d: "M380 197H368V79H380", needs: ["v"] },
  { d: "M440 172V150", needs: ["u"] },
  { d: "M500 79H530V105H560", needs: ["v", "dip"] },
  { d: "M500 131H530V105", needs: ["u", "dip"] },
];

const isRadio = (x: number) => x >= 356;

/**
 * The two halves side by side, or one above the other on a phone, where side
 * by side is twice as wide as the screen. Only the wires between them differ.
 */
const layouts = {
  wide: {
    size: "0 0 720 310",
    halves: [
      { id: "always", title: "always on", at: [0, 0], frame: [16, 320], titleX: 18 },
      {
        id: "radio",
        title: "radio side · off unless in use",
        at: [0, 0],
        frame: [356, 348],
        titleX: 358,
      },
    ],
    between: [
      { d: "M246 170H346V205H380", needs: ["esp"] },
      { d: "M176 264V292H352V265H380", needs: ["sw"] },
    ] as Wire[],
    sub: 10,
    className: "hidden md:block",
  },
  tall: {
    size: "10 8 360 610",
    halves: [
      { id: "always", title: "always on", at: [14, 0], frame: [2, 348], titleX: 30 },
      {
        id: "radio",
        title: "radio side · off unless in use",
        at: [-340, 306],
        frame: [356, 348],
        titleX: 384,
      },
    ],
    between: [
      { d: "M260 170H354V503H200", needs: ["esp"] },
      { d: "M190 264V292H21V571H40", needs: ["sw"] },
    ] as Wire[],
    sub: 11,
    className: "mx-auto max-w-[26rem] md:hidden",
  },
} as const;

const always = ["cell", "rak", "gnss", "env", "motion", "flash"];
const listen = [...always, "lora", "sw", "esp", "v", "dip"];

const modes = [
  {
    id: "box",
    label: "Black box",
    on: always,
    current: "2–3 mA",
    runtime: "~2 months",
    note: "Logs position, weather and motion. The mesh radio sleeps.",
  },
  {
    id: "mesh",
    label: "Mesh",
    on: [...always, "lora"],
    current: "10–17 mA",
    runtime: "11–18 days",
    note: "On the Meshtastic mesh, with the phone connected over Bluetooth.",
  },
  {
    id: "listen",
    label: "Listening",
    on: listen,
    current: "110–150 mA",
    runtime: "30–40 h",
    note: "The radio side wakes: one band listening, audio streamed to the phone.",
  },
  {
    id: "both",
    label: "Both bands",
    on: [...listen, "u"],
    current: "170–210 mA",
    runtime: "24–28 h",
    note: "2 m and 70 cm at once, say APRS and a repeater.",
  },
  {
    id: "talk",
    label: "Talking",
    on: listen,
    tx: true,
    current: "200–250 mA",
    runtime: "20–24 h",
    note: "Voice, transmitting 10% of the time at 1 W.",
  },
] as const;

function Diagram({
  layout,
  mode,
}: {
  layout: (typeof layouts)[keyof typeof layouts];
  mode: (typeof modes)[number];
}) {
  const on = new Set<string>(mode.on);
  const tx = "tx" in mode && mode.tx;
  const wire = (w: Wire) => {
    const live = w.needs.every((n) => on.has(n));
    return (
      <path
        key={w.d}
        d={w.d}
        fill="none"
        style={{ stroke: live ? "var(--pa)" : "rgba(255,255,255,0.14)" }}
        strokeWidth={live ? 2 : 1.25}
        className="transition-[stroke] duration-300"
      />
    );
  };

  return (
    <svg
      viewBox={layout.size}
      className={`w-full font-mono ${layout.className}`}
      role="img"
      aria-label={`Block diagram, ${mode.label} mode: ${[...on].join(", ")} powered`}
    >
      <style>{`
        .mbx-sending { animation: mbx-sending 1.2s linear infinite; }
        @keyframes mbx-sending { 50% { stroke-opacity: 0.3; } }
      `}</style>
      {layout.halves.map((half) => (
        <g key={half.id} transform={`translate(${half.at.join(" ")})`}>
          <rect
            x={half.frame[0]}
            y="36"
            width={half.frame[1]}
            height="270"
            rx="14"
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeDasharray="4 5"
          />
          <text x={half.titleX} y="24" fontSize="12" fill="#b6b6b6">
            {half.title}
          </text>
        </g>
      ))}
      {layout.between.map(wire)}

      {layout.halves.map((half) => {
        const radio = half.id === "radio";
        return (
          <g key={half.id} transform={`translate(${half.at.join(" ")})`}>
            {wires.filter((w) => isRadio(Number.parseFloat(w.d.slice(1))) === radio).map(wire)}
            {blocks
              .filter((b) => isRadio(b.x) === radio)
              .map((b) => {
                const live = on.has(b.id);
                const sending = tx && (b.id === "v" || b.id === "dip");
                return (
                  <g
                    key={b.id}
                    className="transition-opacity duration-300"
                    opacity={live ? 1 : 0.38}
                  >
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      rx="7"
                      className={sending ? "mbx-sending" : undefined}
                      fill={
                        sending
                          ? "rgba(255,92,92,0.16)"
                          : live
                            ? "rgba(138,92,255,0.16)"
                            : "#0b0b0b"
                      }
                      style={{
                        stroke: sending ? "#ff5c5c" : live ? "var(--pa)" : "rgba(255,255,255,0.3)",
                      }}
                      strokeWidth={live ? 1.5 : 1}
                    />
                    <text x={b.x + 10} y={b.y + 17} fontSize="12.5" fill="#fff">
                      {b.label}
                    </text>
                    <text x={b.x + 10} y={b.y + 31} fontSize={layout.sub} fill="#b6b6b6">
                      {b.sub}
                    </text>
                  </g>
                );
              })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Which parts of the box are powered in each mode, and what that costs from
 * one 5000 mAh cell. The figures are SPEC §9's estimates.
 */
export function PowerSchematic() {
  const [m, setM] = useState(1);
  const mode = modes[m];

  return (
    <div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Mode</legend>
        {modes.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={i === m}
            onClick={() => setM(i)}
            className={`rounded-full px-3.5 py-1.5 font-mono text-sm transition-colors pointer-coarse:py-2 ${
              i === m
                ? "bg-(--pa) text-white"
                : "text-(--ink) ring-1 ring-white/20 hover:text-white hover:ring-white/40"
            }`}
          >
            {x.label}
          </button>
        ))}
      </fieldset>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center">
        <div>
          <Diagram layout={layouts.wide} mode={mode} />
          <Diagram layout={layouts.tall} mode={mode} />
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-5 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <div className="flex flex-col-reverse">
            <dt className="mt-1 font-mono text-xs text-(--ink)">runtime, 5000 mAh</dt>
            <dd className="font-bit text-4xl leading-none whitespace-nowrap text-white sm:text-5xl">
              {mode.runtime}
            </dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="mt-1 font-mono text-xs text-(--ink)">draw</dt>
            <dd className="font-bit text-4xl leading-none whitespace-nowrap text-(--pa) sm:text-5xl">
              {mode.current}
            </dd>
          </div>
          {/* Every note, hidden, in one cell: it's as tall as the longest, so nothing below moves. */}
          <div className="col-span-2 grid text-sm text-(--ink) lg:col-span-1">
            {modes.map((x) => (
              <p
                key={x.id}
                aria-hidden={x.id !== mode.id}
                className={`col-start-1 row-start-1 ${x.id === mode.id ? "" : "invisible"}`}
              >
                {x.note}
              </p>
            ))}
          </div>
        </dl>
      </div>
    </div>
  );
}
