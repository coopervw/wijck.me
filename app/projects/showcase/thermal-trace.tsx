"use client";

import { useState } from "react";
import { traces } from "./thermal-traces";

const L = 34;
// The plot's width. A phone gets a drawing of its own, not the wide one shrunk
// until nobody can read it.
const WIDE = 680;
const NARROW = 306;
const TOP = 16;
const BASE = 210;
const T0 = 20;
const T1 = 100;
const SECONDS = 1500;
const y = (t: number) => BASE - ((t - T0) / (T1 - T0)) * (BASE - TOP);

function Chart({
  trace,
  name,
  limit,
  width: W,
  className,
}: {
  trace: (typeof traces)[string];
  /** Which trace it is, so a new one draws itself in from the start. */
  name: string;
  limit: boolean;
  width: number;
  className: string;
}) {
  const wide = W === WIDE;
  const step = W / (trace.temp.length - 1);
  const d = trace.temp
    .map((t, i) => `${i ? "L" : "M"}${(L + i * step).toFixed(1)} ${y(t).toFixed(1)}`)
    .join("");
  return (
    <svg
      viewBox={`0 0 ${L + W + 6} ${wide ? 250 : 274}`}
      className={`w-full font-mono ${className}`}
      role="img"
      aria-label={`Module temperature, peak ${Math.max(...trace.temp).toFixed(1)} °C`}
    >
      <style>{`
        .mbx-trace { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mbx-draw 1.4s ease-out forwards; }
        @keyframes mbx-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .mbx-trace { animation: none; stroke-dashoffset: 0; } }
      `}</style>
      {[20, 40, 60, 80, 100].map((t) => (
        <g key={t}>
          <line x1={L} x2={L + W} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
          <text x={L - 6} y={y(t) + 3.5} fontSize="10" fill="#7a7a7a" textAnchor="end">
            {t}°
          </text>
        </g>
      ))}
      {[0, 5, 10, 15, 20, 25].map((m) => (
        <text
          key={m}
          x={L + (m * 60 * W) / SECONDS}
          y={BASE + 34}
          fontSize="10"
          fill="#7a7a7a"
          // The last would be cut off by the edge.
          textAnchor={m === 25 ? "end" : "middle"}
        >
          {wide || m === 25 ? `${m} min` : m}
        </text>
      ))}

      <line x1={L} x2={L + W} y1={y(70)} y2={y(70)} stroke="#ff5c5c" strokeDasharray="5 4" />
      {limit ? (
        <line
          x1={L}
          x2={L + W}
          y1={y(60)}
          y2={y(60)}
          stroke="rgba(255,255,255,0.35)"
          strokeDasharray="2 4"
        />
      ) : null}

      {/* When the radio was transmitting: bright at 1 W, dim at low power. */}
      {[...trace.tx].map((c, i) =>
        c === "0" ? null : (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed samples
            key={i}
            x={L + i * step}
            y={BASE + 8}
            width={step + 0.3}
            height="8"
            className="fill-(--pa)"
            opacity={c === "2" ? 1 : 0.45}
          />
        ),
      )}
      <text x={L - 6} y={BASE + 15} fontSize="10" fill="#7a7a7a" textAnchor="end">
        tx
      </text>

      <path
        key={name}
        d={d}
        pathLength={1}
        className="mbx-trace"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* What the two dashed lines are: on them, or under the plot where they'd be in the trace's way. */}
      {[
        { t: 70, colour: "#ff5c5c", dash: "5 4", text: ["70 °C module limit", "70 °C limit"] },
        ...(limit
          ? [
              {
                t: 60,
                colour: "#b6b6b6",
                dash: "2 4",
                text: ["plate at 60 °C: firmware stops tx", "60 °C: tx stops"],
              },
            ]
          : []),
      ].map(({ t, colour, dash, text }, i) =>
        wide ? (
          <text key={t} x={L + W} y={y(t) - 5} fontSize="10" fill={colour} textAnchor="end">
            {text[0]}
          </text>
        ) : (
          <g key={t} transform={`translate(${L + i * 140} ${BASE + 58})`}>
            <line x2="22" y1="-3.5" y2="-3.5" stroke={colour} strokeDasharray={dash} />
            <text x="28" fontSize="10" fill={colour}>
              {text[1]}
            </text>
          </g>
        ),
      )}
    </svg>
  );
}

/**
 * Twenty minutes of talking from the thermal model, at two temperatures, with
 * and without the firmware's limits: low power from 52 °C, stop at 60 °C.
 */
export function ThermalTrace() {
  const [hot, setHot] = useState(false);
  const [limit, setLimit] = useState(false);
  const key = `${hot ? 40 : 25}${limit ? "g" : ""}`;
  const tr = traces[key];
  const peak = Math.max(...tr.temp);
  const over = tr.temp.filter((t) => t > 70).length * 5;

  const toggle = (label: string, on: boolean, set: (v: boolean) => void, a: string, b: string) => (
    <fieldset className="flex gap-2">
      <legend className="sr-only">{label}</legend>
      {[
        [a, false],
        [b, true],
      ].map(([text, v]) => (
        <button
          key={String(text)}
          type="button"
          aria-pressed={on === v}
          onClick={() => set(v as boolean)}
          className={`rounded-full px-3.5 py-1.5 transition-colors pointer-coarse:py-2 ${
            on === v ? "bg-(--pa) text-white" : "text-(--ink) ring-1 ring-white/20 hover:text-white"
          }`}
        >
          {text}
        </button>
      ))}
    </fieldset>
  );

  return (
    <div>
      <Chart trace={tr} name={key} limit={limit} width={NARROW} className="md:hidden" />
      <Chart trace={tr} name={key} limit={limit} width={WIDE} className="hidden md:block" />

      <dl className="mt-6 grid grid-cols-3 gap-6 border-t border-white/15 pt-5">
        {[
          ["peak", `${peak.toFixed(0)} °C`, peak > 70 ? "text-[#ff5c5c]" : "text-white"],
          [
            "over 70 °C",
            over ? `${Math.round(over / 60)} min` : "never",
            over ? "text-[#ff5c5c]" : "text-white",
          ],
          ["on air", `${tr.sent} of 600 s`, "text-(--pa)"],
        ].map(([label, value, colour]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="mt-1 font-mono text-xs text-(--ink)">{label}</dt>
            <dd className={`font-bit text-4xl leading-none sm:text-5xl ${colour}`}>{value}</dd>
          </div>
        ))}
      </dl>

      {/* Below what they change, so a thumb on them never covers it. */}
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-mono text-sm">
        {toggle("Air temperature", hot, setHot, "25 °C shade", "40 °C shade")}
        {toggle("Firmware limits", limit, setLimit, "no limits", "firmware limits")}
      </div>
    </div>
  );
}
