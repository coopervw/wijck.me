"use client";

import { useState } from "react";
import { traces } from "./thermal-traces";

const W = 680;
const L = 34;
const TOP = 16;
const BASE = 210;
const T0 = 20;
const T1 = 100;
const SECONDS = 1500;
const y = (t: number) => BASE - ((t - T0) / (T1 - T0)) * (BASE - TOP);

/**
 * Twenty minutes of talking from the thermal model, at two temperatures, with
 * and without the firmware's limits: low power from 52 °C, stop at 60 °C.
 */
export function ThermalTrace() {
  const [hot, setHot] = useState(false);
  const [limit, setLimit] = useState(false);
  const key = `${hot ? 40 : 25}${limit ? "g" : ""}`;
  const tr = traces[key];
  const step = W / (tr.temp.length - 1);
  const d = tr.temp
    .map((t, i) => `${i ? "L" : "M"}${(L + i * step).toFixed(1)} ${y(t).toFixed(1)}`)
    .join("");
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
          className={`rounded-full px-3.5 py-1.5 transition-colors ${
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
      <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
        <svg
          viewBox="0 0 720 250"
          className="w-full min-w-[36rem] font-mono"
          role="img"
          aria-label={`Module temperature, peak ${peak.toFixed(1)} °C`}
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
              textAnchor="middle"
            >
              {m} min
            </text>
          ))}

          <line x1={L} x2={L + W} y1={y(70)} y2={y(70)} stroke="#ff5c5c" strokeDasharray="5 4" />
          <text x={L + W} y={y(70) - 5} fontSize="10" fill="#ff5c5c" textAnchor="end">
            70 °C module limit
          </text>
          {limit ? (
            <>
              <line
                x1={L}
                x2={L + W}
                y1={y(60)}
                y2={y(60)}
                stroke="rgba(255,255,255,0.35)"
                strokeDasharray="2 4"
              />
              <text x={L + W} y={y(60) - 5} fontSize="10" fill="#b6b6b6" textAnchor="end">
                plate at 60 °C: firmware stops tx
              </text>
            </>
          ) : null}

          {/* When the radio was transmitting: bright at 1 W, dim at low power. */}
          {[...tr.tx].map((c, i) =>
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
            key={key}
            d={d}
            pathLength={1}
            className="mbx-trace"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>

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
