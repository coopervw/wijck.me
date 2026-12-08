"use client";

import { useId, useState } from "react";
import { surface, themeClass } from "./app-ui";
import { DOWN_MPH, FLAT_KMH, fmtHm, fmtHours, UP_MPH, walkHours } from "./hikes-data";

function Slider({
  label,
  value,
  set,
  max,
  step,
  unit,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  max: number;
  step: number;
  unit: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="font-semibold tabular-nums">
          {value.toLocaleString("en-AU")} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="mt-2 w-full accent-(--ui-sage)"
      />
    </div>
  );
}

/**
 * walk.ts as a calculator: drag the day's distance, climb and descent, and
 * see the time it gives and where the time goes.
 */
export function WalkTime() {
  const [km, setKm] = useState(6);
  const [up, setUp] = useState(0);
  const [down, setDown] = useState(700);

  const parts = [
    { label: "Distance", h: km / FLAT_KMH, colour: "var(--ui-sage)" },
    { label: "Climb", h: up / UP_MPH, colour: "var(--ui-ochre)" },
    { label: "Descent", h: down / DOWN_MPH, colour: "var(--ui-water)" },
  ];
  const total = walkHours(km, up, down);
  // Lunch is always listed, at nothing on short days, so the key never rewraps.
  const lunch = Math.max(0, total - parts.reduce((s, p) => s + p.h, 0));
  parts.push({ label: "Lunch", h: lunch, colour: "var(--ui-faint)" });

  return (
    <div className={`${themeClass("auto", "hikes")} ${surface} p-4 sm:p-6`}>
      <div className="grid gap-5">
        <Slider label="Distance" value={km} set={setKm} max={30} step={0.5} unit="km" />
        <Slider label="Climb" value={up} set={setUp} max={1500} step={10} unit="m" />
        <Slider label="Descent" value={down} set={setDown} max={1500} step={10} unit="m" />
      </div>

      <div className="mt-6 border-t border-(--ui-border) pt-5">
        <div className="flex items-end justify-between gap-4" aria-live="polite" aria-atomic="true">
          <div>
            <p className="text-xs text-(--ui-muted)">The app says</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
              {fmtHours(total)}
            </p>
          </div>
          <p className="text-[13px] font-semibold tabular-nums">{fmtHm(total)}</p>
        </div>
        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-(--ui-track)">
          {parts.map((p) => (
            <span
              key={p.label}
              className="h-full transition-[width] duration-300 ease-out-soft"
              style={{ width: `${(p.h / Math.max(total, 0.01)) * 100}%`, background: p.colour }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--ui-muted)">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-1.5 tabular-nums">
              <span className="size-2 rounded-full" style={{ background: p.colour }} />
              {p.label} {fmtHm(p.h)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
