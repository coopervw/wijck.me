"use client";

import { useEffect, useRef, useState } from "react";

type Line = { kind: "cmd" | "out" | "warn" | "plate"; text: string; note?: string; wait: number };

const plate = (temps: number[], limited = false): Line[] =>
  temps.map((t) => ({
    kind: "plate",
    text: `  plate ${t.toFixed(1)} C${limited ? " (thermal limit)" : ""}`,
    wait: 260,
  }));

// A real session of meshbox-radio's host simulator (`.pio/build/sim/program
// --speed 10`), the firmware's own core against simulated SA818s, pins and
// plate temperature. An excerpt: link statistics are left out, as nothing was on the
// other end.
const session: Line[] = [
  { kind: "cmd", text: "$ .pio/build/sim/program --speed 10", wait: 300 },
  { kind: "cmd", text: "> freq v 146.500", wait: 700 },
  { kind: "cmd", text: "> ptt v 20", wait: 700 },
  { kind: "out", text: "radio: TX VHF 146.5000 high", wait: 400 },
  ...plate([36.3, 37.5, 38.8]),
  { kind: "out", text: "radio: unkey VHF after 20081 ms (reason 0)", note: "released", wait: 400 },
  { kind: "cmd", text: "> ambient 40", wait: 900 },
  { kind: "cmd", text: "> ptt v 60", wait: 700 },
  { kind: "out", text: "radio: TX VHF 146.5000 high", wait: 400 },
  ...plate([41.3, 42.7, 44.1, 45.5, 46.8, 48.1, 49.4, 50.7, 51.9]),
  { kind: "warn", text: "radio: thermal -> low power", note: "52 °C", wait: 400 },
  ...plate([52.9, 53.8], true),
  {
    kind: "out",
    text: "radio: unkey VHF after 60079 ms (reason 1)",
    note: "60 s timeout",
    wait: 400,
  },
  { kind: "cmd", text: "> ptt v 60", wait: 700 },
  { kind: "out", text: "radio: TX VHF 146.5000 low", wait: 400 },
  ...plate([55.2, 56.1, 57.0, 57.9, 58.7, 59.6], true),
  { kind: "warn", text: "radio: unkey VHF after 32699 ms (reason 2)", note: "too hot", wait: 400 },
];

const colour = {
  cmd: "text-white",
  out: "text-(--ink)",
  plate: "text-(--ink)/70",
  warn: "text-[#ffb84d]",
};

/**
 * The simulator session, typed out line by line once it scrolls into view.
 * Every line is held in place from the start, so nothing moves as it plays.
 */
export function SimTerminal() {
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(session.length);
      return;
    }
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlaying(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (shown >= session.length) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setShown((n) => n + 1), session[shown].wait);
    return () => clearTimeout(id);
  }, [playing, shown]);

  const done = shown >= session.length;

  return (
    <div ref={box} className="overflow-hidden rounded-2xl bg-black ring-1 ring-white/15">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-xs text-(--ink)">
        <span className="flex items-center gap-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
          </span>
          meshbox-radio · sim
        </span>
        <button
          type="button"
          onClick={() => {
            setShown(0);
            setPlaying(true);
          }}
          className="w-[4.75rem] rounded py-0.5 text-center pointer-coarse:py-2 text-(--ink) ring-1 ring-white/15 hover:text-white"
        >
          {done ? "replay" : playing ? "playing" : "play"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.6] sm:p-5">
        {session.map((l, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed transcript
            key={i}
            className={`flex justify-between gap-6 transition-opacity duration-150 ${colour[l.kind]} ${
              i < shown ? "opacity-100" : "opacity-0"
            }`}
          >
            <span>
              {l.text}
              {i === shown - 1 && !done ? (
                <span className="ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-pulse bg-white/80" />
              ) : null}
            </span>
            {l.note ? <span className="shrink-0 text-(--pa)"># {l.note}</span> : null}
          </div>
        ))}
      </pre>
    </div>
  );
}
