"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LuPause, LuPlay } from "react-icons/lu";
import { surface, themeClass } from "./app-ui";
import { DAYPACK, DOWN_MPH, FLAT_KMH, pathOf, UP_MPH } from "./hikes-data";
import { outbound, TopoCredit, TopoMap, WALK } from "./topo-map";
import { M_PER_PX } from "./topo-track";

// One day on the real track, gate to Mt Solitary, with made-up timings,
// worked out once. The plan is walk.ts at day-pack pace, leg by leg, which
// allows for the usual stops. The walker is a touch quicker, until a long
// lunch at the river camp puts them behind; then a shorter stop on the climb.
// The phone checks in by the app's rules (Live/CrumbPolicy), trimmed to the
// ones this walk trips: setting off, a long stop, moving again, falling 15
// minutes behind, finishing, or 30 quiet minutes.
const N = outbound.length;
const heights = outbound.map((p) => p[2]);
const kms = [0];
for (let i = 1; i < N; i++) {
  const [x0, y0] = outbound[i - 1];
  const [x1, y1] = outbound[i];
  kms.push(kms[i - 1] + (Math.hypot(x1 - x0, y1 - y0) * M_PER_PX) / 1000);
}
const ROUTE_KM = kms[N - 1];
const planT = [0];
for (let i = 1; i < N; i++) {
  const rise = heights[i] - heights[i - 1];
  const leg =
    ((kms[i] - kms[i - 1]) / FLAT_KMH +
      Math.max(0, rise) / UP_MPH +
      Math.max(0, -rise) / DOWN_MPH) *
    DAYPACK;
  planT.push(planT[i - 1] + leg);
}
// Lunch at Kedumba River Crossing (point 72), and a breather on the climb.
const stops: Record<number, number> = { 72: 45 / 60, 128: 15 / 60 };
const arrive = [0];
const depart: number[] = [];
for (let i = 0; i < N; i++) {
  depart.push(arrive[i] + (stops[i] ?? 0));
  if (i < N - 1) arrive.push(depart[i] + (planT[i + 1] - planT[i]) * 0.95);
}
const END = arrive[N - 1];

/** The leg a distance falls on, and how far along it. */
function legOf(km: number) {
  let i = 0;
  while (i < N - 2 && kms[i + 1] <= km) i++;
  return { i, f: Math.min(1, Math.max(0, (km - kms[i]) / (kms[i + 1] - kms[i]))) };
}
function kmAt(t: number) {
  if (t >= END) return ROUTE_KM;
  let i = 0;
  while (i < N - 1 && arrive[i + 1] <= t) i++;
  if (t < depart[i]) return kms[i];
  return kms[i] + (kms[i + 1] - kms[i]) * ((t - depart[i]) / (arrive[i + 1] - depart[i]));
}
/** Hours into the plan at a point on the track, and back. */
function planAt(km: number) {
  const { i, f } = legOf(km);
  return planT[i] + (planT[i + 1] - planT[i]) * f;
}
function planKm(h: number) {
  if (h >= planT[N - 1]) return ROUTE_KM;
  let i = 0;
  while (planT[i + 1] <= h) i++;
  return kms[i] + (kms[i + 1] - kms[i]) * ((h - planT[i]) / (planT[i + 1] - planT[i]));
}
/** Map pixels at a distance along the track. */
function pointAt(km: number): [number, number] {
  const { i, f } = legOf(km);
  const [x0, y0] = outbound[i];
  const [x1, y1] = outbound[i + 1];
  return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
}

type Kind = "start" | "quiet" | "stop" | "moving" | "behind" | "finish";
const said: Record<Kind, string> = {
  start: "Set off from the gate",
  quiet: "",
  stop: "Stopped for a while",
  moving: "Moving again",
  behind: "Fell 15 minutes behind the plan",
  finish: "Reached Mt Solitary",
};
type Checkin = { t: number; km: number; kind: Kind; stopped: boolean };

const checkins: Checkin[] = [];
{
  const log = (t: number, kind: Kind, stopped = false) =>
    checkins.push({ t, km: kmAt(t), kind, stopped });
  let behind = false;
  let stopped = -1;
  log(0, "start");
  for (let m = 1; m / 60 < END; m++) {
    const t = m / 60;
    const last = checkins[checkins.length - 1].t;
    const at = arrive.findIndex((a, i) => a <= t && t < depart[i] && stops[i]);
    if (at >= 0 && stopped !== at && t - arrive[at] >= 10 / 60) {
      stopped = at;
      log(t, "stop", true);
    } else if (stopped >= 0 && at < 0 && t - depart[stopped] < 1 / 60 && t >= depart[stopped]) {
      log(t, "moving");
      stopped = -2;
    } else if (!behind && t - planAt(kmAt(t)) >= 0.25) {
      behind = true;
      log(t, "behind");
    } else if (t - last >= 0.5) log(t, "quiet", at >= 0);
  }
  log(END, "finish");
}
// The phone keeps a fix about every 5 m, so roughly one every 5 s while walking.
function fixesBy(t: number) {
  let still = 0;
  for (const [i, h] of Object.entries(stops)) still += Math.max(0, Math.min(h, t - arrive[+i]));
  return Math.round(((Math.min(t, END) - still) * 3600) / 5);
}

/** Where the web map puts the walker: the last fix, carried along the plan at its pace. */
function estimate(t: number) {
  const c = checkins.findLast((x) => x.t <= t) ?? checkins[0];
  if (c.kind === "finish" || c.stopped) return c.km;
  return planKm(planAt(c.km) + (t - c.t));
}

// The log, with each run of quiet check-ins on one line.
const log: Checkin[][] = [];
for (const c of checkins) {
  const prev = log[log.length - 1];
  if (c.kind === "quiet" && prev?.[0].kind === "quiet") prev.push(c);
  else log.push([c]);
}

const clock = (t: number) => {
  const m = Math.round(8 * 60 + t * 60);
  const h = Math.floor(m / 60);
  return `${h > 12 ? h - 12 : h}:${String(m % 60).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
};
const ago = (h: number) => {
  const m = Math.round(h * 60);
  return m < 1 ? "just now" : `${m} min ago`;
};

const W = 600;
const PH = 64;
const lo = Math.min(...heights);
const hi = Math.max(...heights);
const profilePts = heights.map(
  (e, i) =>
    [(kms[i] / ROUTE_KM) * W, PH - 6 - ((e - lo) / (hi - lo)) * (PH - 14)] as [number, number],
);

/**
 * Live breadcrumbs, scrubbed: the phone's real position, and where the
 * family at home sees it, which is only ever as good as the last check-in.
 */
export function LiveMap() {
  const [t, setT] = useState(2.2);
  const [playing, setPlaying] = useState(false);
  const id = useId();
  const raf = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let prev = performance.now();
    const tick = (now: number) => {
      // The whole day in about 14 seconds. The step is worked out here, not
      // in the updater, which React may run after prev has moved on.
      const step = ((now - prev) / 14000) * END;
      prev = now;
      setT((x) => {
        const n = Math.min(END, x + step);
        if (n >= END) setPlaying(false);
        return n;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const km = kmAt(t);
  const seen = estimate(t);
  const sent = checkins.filter((c) => c.t <= t);
  const last = sent[sent.length - 1];
  const lag = t - planAt(km);
  const [px, py] = pointAt(km);
  const [ex, ey] = pointAt(seen);
  const done = legOf(km).i;
  const pxProfile = (k: number) => (k / ROUTE_KM) * W;
  const fixes = fixesBy(t);

  return (
    <div className={`${themeClass("auto", "hikes")} ${surface} overflow-hidden`}>
      {/* Map pixels are about 3.3 to a point here. */}
      <div className="relative aspect-[3/2]">
        <TopoMap view={[150, 110, 2025, 1350]} walked={done}>
          <path
            d={pathOf([outbound[done], [px, py]])}
            fill="none"
            stroke={WALK}
            strokeWidth={5}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {sent.map((c) => {
            const [x, y] = pointAt(c.km);
            return (
              <circle
                key={c.t}
                cx={x}
                cy={y}
                r={12}
                fill="white"
                stroke="#18201a"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          <circle
            cx={ex}
            cy={ey}
            r={44}
            fill="#b5793b"
            fillOpacity={0.25}
            stroke="#8a5520"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={px}
            cy={py}
            r={24}
            fill={WALK}
            stroke="white"
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
          />
        </TopoMap>
        <TopoCredit />
      </div>

      <div className="border-t border-(--ui-border) px-4 pt-3 sm:px-5">
        <svg
          viewBox={`0 0 ${W} ${PH}`}
          preserveAspectRatio="none"
          className="block h-14 w-full"
          aria-hidden="true"
        >
          <path
            d={`${pathOf(profilePts)}L${W} ${PH}L0 ${PH}Z`}
            fill="var(--ui-sage)"
            fillOpacity={0.12}
          />
          <path
            d={pathOf(profilePts)}
            fill="none"
            stroke="var(--ui-sage)"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
          {sent.map((c) => (
            <line
              key={c.t}
              x1={pxProfile(c.km)}
              x2={pxProfile(c.km)}
              y1={0}
              y2={PH}
              stroke="var(--ui-fg)"
              strokeOpacity={0.25}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line
            x1={pxProfile(seen)}
            x2={pxProfile(seen)}
            y1={0}
            y2={PH}
            stroke="var(--ui-ochre)"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={pxProfile(km)}
            x2={pxProfile(km)}
            y1={0}
            y2={PH}
            stroke={WALK}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="flex items-center gap-3 py-3">
          <button
            type="button"
            onClick={() => {
              if (t >= END) setT(0);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? "Pause" : "Play the day"}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-(--ui-sage-strong) text-(--ui-bg)"
          >
            {playing ? <LuPause size={16} /> : <LuPlay size={16} className="translate-x-px" />}
          </button>
          <label htmlFor={id} className="sr-only">
            Time of day
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={END}
            step={1 / 60}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
            aria-valuetext={clock(t)}
            className="w-full accent-(--ui-sage-strong)"
          />
          <span className="w-16 shrink-0 text-right text-[13px] font-semibold tabular-nums">
            {clock(t)}
          </span>
        </div>
      </div>

      <div className="grid gap-5 border-t border-(--ui-border) p-4 sm:grid-cols-2 sm:p-5">
        <div className="text-[13px]">
          <p className="flex items-center gap-2 font-semibold">
            <span className="size-3 rounded-full ring-2 ring-white" style={{ background: WALK }} />
            Recorded
          </p>
          <p className="mt-1 text-(--ui-muted) tabular-nums">
            {km.toFixed(1)} km walked · {Math.abs(Math.round(lag * 60))} min{" "}
            {lag >= 0 ? "behind" : "ahead of"} plan
          </p>
          <p className="mt-3 flex items-center gap-2 font-semibold">
            <span className="size-3 rounded-full border-2 border-(--ui-ochre) bg-(--ui-ochre)/20" />
            Reported
          </p>
          <p className="mt-1 text-(--ui-muted) tabular-nums">
            About {seen.toFixed(1)} km · last check-in {ago(t - last.t)}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-(--ui-border) pt-3">
            <div>
              <dt className="text-xs text-(--ui-muted)">GPS tracks</dt>
              <dd className="font-semibold tabular-nums">{fixes.toLocaleString("en-AU")}</dd>
            </div>
            <div>
              <dt className="text-xs text-(--ui-muted)">Check-ins sent</dt>
              <dd className="font-semibold tabular-nums">{sent.length}</dd>
            </div>
          </dl>
        </div>
        <ol className="text-[13px]">
          {log.map((g) => {
            const n = g.filter((c) => c.t <= t).length;
            const quiet = g[0].kind === "quiet";
            return (
              <li
                key={g[0].t}
                className={`flex gap-3 py-[3px] transition-opacity duration-200 ${n ? "" : "opacity-35"}`}
              >
                <span className="w-16 shrink-0 whitespace-nowrap text-(--ui-muted) tabular-nums">
                  {clock(g[0].t)}
                </span>
                <span className={quiet ? "text-(--ui-muted)" : "font-medium"}>
                  {quiet
                    ? `${g.length === 1 ? "A quiet check-in" : `${g.length} intelligent check-ins`}`
                    : said[g[0].kind]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
