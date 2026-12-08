// Hikes' screens, rebuilt at their real size (390pt wide on the phone) from
// the iOS app's SwiftUI views (HikeList, HikeDetail, the recording bar with
// WalkGuide, OfflineViews and the Live Activity) and the web app's map and
// detail panel. Real tracks; the walk, times and sizes are sample data.
import {
  LuCamera,
  LuChevronLeft,
  LuChevronRight,
  LuDownload,
  LuFlag,
  LuLayers,
  LuMountain,
  LuSearch,
  LuSquare,
  LuSunrise,
  LuSunset,
} from "react-icons/lu";
import { StatusBar } from "./app-ui";
import { fitColour, fmtHours, walkHours } from "./hikes-data";
import { outbound, TopoCredit, TopoMap, WALK } from "./topo-map";
import { corridor, waypoints } from "./topo-track";

const glass =
  "bg-(--ui-surface)/85 backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] ring-1 ring-(--ui-border)";

function FitBar({ seasons }: { seasons: number[] }) {
  return (
    <div className="grid grid-cols-4 gap-1">
      {["Spring", "Summer", "Autumn", "Winter"].map((s, i) => (
        <div key={s}>
          <div className="h-1.5 rounded-full" style={{ background: fitColour(seasons[i]) }} />
          <div className="mt-1 text-[11px] text-(--ui-muted)">{s}</div>
        </div>
      ))}
    </div>
  );
}

const list = [
  {
    name: "Mt Solitary + Kedumba Valley",
    park: "Blue Mountains NP",
    km: 29.5,
    days: 3,
    fit: 3,
  },
  { name: "Six Foot Track", park: "Blue Mountains NP", km: 44.9, days: 3, fit: 3 },
  { name: "Coast Track", park: "Royal NP", km: 27.6, days: 2, fit: 3 },
  { name: "Wog Wog to Monolith Valley", park: "Morton NP", km: 46.9, days: 3, fit: 3 },
  {
    name: "Kanangra Walls to the Kowmung",
    park: "Kanangra-Boyd NP",
    km: 21.5,
    days: 3,
    fit: 3,
  },
  {
    name: "Dead Horse Gap to Cowombat Flat",
    park: "Kosciuszko NP",
    km: 88.8,
    days: 5,
    fit: 3,
  },
  {
    name: "Blue Gum Forest base camp",
    park: "Blue Mountains NP",
    km: 14.4,
    days: 3,
    fit: 3,
  },
  { name: "Barrington Tops", park: "Barrington Tops NP", km: 35.3, days: 3, fit: 3 },
  { name: "Warrumbungles", park: "Warrumbungle NP", km: 24.3, days: 3, fit: 3 },
  { name: "Light to Light", park: "Beowa NP", km: 31, days: 3, fit: 3 },
  { name: "Nadgee", park: "Nadgee NR", km: 56.4, days: 4, fit: 3 },
];

export function ListScreen() {
  return (
    <div className="px-4">
      <p className="mt-2 px-1 text-[34px] font-bold tracking-tight">Hikes</p>
      <div className="mt-2 flex h-10 items-center gap-2 rounded-xl bg-(--ui-track) px-3 text-[17px] text-(--ui-muted)">
        <LuSearch size={17} />
        Search
      </div>
      <p className="mt-5 px-4 text-[13px] text-(--ui-muted)">Good in autumn</p>
      <div className="mt-1.5 overflow-hidden rounded-[14px] bg-(--ui-raised)">
        {list.map((h) => (
          <div key={h.name} className="flex items-center gap-3 pl-4">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: fitColour(h.fit) }}
            />
            <div className="flex min-w-0 flex-1 items-center gap-2 border-b border-(--ui-border) py-2.5 pr-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-medium">{h.name}</p>
                <p className="mt-0.5 text-[13px] text-(--ui-muted) tabular-nums">
                  {h.park} · {h.km} km · {h.days} days
                </p>
              </div>
              <LuChevronRight size={16} className="text-(--ui-faint)" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const days = [
  { day: "Fri", title: "Kedumba gate → river camp", km: 9, up: 120, down: 700 },
  { day: "Sat", title: "Solitary Pass → summit", km: 12, up: 760, down: 760, daypack: true },
  { day: "Sun", title: "Back up Kedumba Pass", km: 9, up: 700, down: 120 },
];

export function DetailScreen() {
  return (
    <div className="absolute inset-0">
      <div className="relative h-[300px]">
        <TopoMap view={[120, 100, 2120, 1630]} />
        <div className="absolute inset-x-0 top-0">
          <StatusBar />
        </div>
        <span
          className={`absolute top-[58px] left-4 grid size-11 place-items-center rounded-full ${glass}`}
        >
          <LuChevronLeft size={22} />
        </span>
      </div>
      <div className="-mt-5 rounded-t-[22px] bg-(--ui-bg) px-5 pt-5">
        <p className="text-[13px] font-medium text-(--ui-sage-strong)">Blue Mountains NP</p>
        <p className="mt-1 text-[26px] leading-tight font-bold tracking-tight">
          Mt Solitary + Kedumba Valley
        </p>
        <div className="mt-3 flex gap-5 text-[15px] tabular-nums">
          <span>
            <b className="font-semibold">29.5</b> km
          </span>
          <span>
            ↑ <b className="font-semibold">1,824</b> m
          </span>
          <span>
            <b className="font-semibold">3</b> days
          </span>
        </div>
        <div className="mt-4">
          <FitBar seasons={[1, 0, 3, 3]} />
        </div>
        <div className="mt-5 overflow-hidden rounded-[14px] bg-(--ui-raised)">
          {days.map((d) => (
            <div
              key={d.day}
              className="flex gap-3 border-b border-(--ui-border) px-4 py-3 last:border-0"
            >
              <span className="w-8 text-[15px] font-semibold text-(--ui-sage-strong)">{d.day}</span>
              <div className="min-w-0">
                <p className="text-[15px] font-medium">{d.title}</p>
                <p className="mt-0.5 text-[13px] text-(--ui-muted) tabular-nums">
                  {d.km} km · ↑{d.up} m ↓{d.down} m ·{" "}
                  {fmtHours(walkHours(d.km, d.up, d.down, d.daypack))}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between px-1 text-[13px] text-(--ui-muted) tabular-nums">
          <span className="flex items-center gap-1.5">
            <LuSunrise size={15} /> 6:52 am
          </span>
          <span className="flex items-center gap-1.5">
            <LuSunset size={15} /> 7:14 pm
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <span className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-(--ui-sage-strong) text-[15px] font-semibold text-(--ui-bg)">
            <span className="size-2.5 rounded-full bg-[#ff453a]" /> Record Hike
          </span>
          <span className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-(--ui-sage-soft) text-[15px] font-semibold text-(--ui-sage-strong)">
            <LuDownload size={17} /> Save Map
          </span>
        </div>
      </div>
    </div>
  );
}

// Partway down Kedumba Pass, 3.4 km from the gate, on a crop of the map as
// tall as the phone. Map pixels are 1.6 to a point here.
const HERE = 40;

export function RecordScreen() {
  const [x, y] = outbound[HERE];
  return (
    <div className="absolute inset-0">
      <TopoMap view={[1560, 140, 620, 1342]} walked={HERE}>
        <circle cx={x} cy={y} r={36} fill={WALK} fillOpacity={0.18} />
        <circle cx={x} cy={y} r={14} fill={WALK} stroke="white" strokeWidth={4.5} />
      </TopoMap>
      <div className="absolute inset-x-0 top-0">
        <StatusBar />
      </div>
      <div className={`absolute top-[62px] right-4 left-4 rounded-[22px] px-4 py-3 ${glass}`}>
        <p className="flex items-baseline justify-between text-[17px] font-semibold tabular-nums">
          3.2 km to go
          <span className="text-[15px] font-normal text-(--ui-muted)">· done 10:40 am</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[15px] text-(--ui-muted)">
          <LuFlag size={14} className="text-(--ui-sage-strong)" />
          Kedumba River Crossing <span className="tabular-nums">· in 3.2 km</span>
        </p>
      </div>
      <span
        className={`absolute top-[160px] right-4 grid size-11 place-items-center rounded-full ${glass}`}
      >
        <LuLayers size={19} />
      </span>
      <div className={`absolute right-3 bottom-8 left-3 rounded-[28px] px-5 pt-4 pb-4 ${glass}`}>
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#ff453a]">
          <span className="size-2 animate-pulse rounded-full bg-[#ff453a]" /> Recording
        </div>
        <p className="mt-1 text-[44px] leading-none font-semibold tracking-tight tabular-nums">
          1:04:37
        </p>
        <div className="mt-2 flex gap-6 text-[17px] tabular-nums">
          <span>
            <b className="font-semibold">3.4</b> <span className="text-(--ui-muted)">km</span>
          </span>
          <span>
            ↓ <b className="font-semibold">266</b> <span className="text-(--ui-muted)">m</span>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <span className="flex h-12 items-center justify-center gap-2 rounded-[16px] bg-(--ui-raised) text-[15px] font-semibold">
            <LuCamera size={18} /> Take Photo
          </span>
          <span className="flex h-12 items-center justify-center gap-2 rounded-[16px] bg-[#ff453a] text-[15px] font-semibold text-white">
            <LuSquare size={14} fill="currentColor" /> Stop
          </span>
        </div>
      </div>
    </div>
  );
}

export function OfflineScreen() {
  const poly = corridor.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <div>
      <div className="flex items-center justify-between px-4 pt-1 pb-2 text-[17px]">
        <span className="text-(--ui-sage-strong)">Cancel</span>
        <span className="font-semibold">Save Map</span>
        <span className="font-semibold text-(--ui-sage-strong)">Save</span>
      </div>
      {/* The corridor: the track's hull pushed out, with a pin at each corner.
          Map pixels are 5.8 to a point here. */}
      <div className="relative h-[310px]">
        <TopoMap view={[40, 0, 2255, 1792]} dim>
          <polygon
            points={poly}
            fill="#4a664b"
            fillOpacity={0.14}
            stroke="#4a664b"
            strokeWidth={2.5}
            strokeDasharray="7 6"
            vectorEffect="non-scaling-stroke"
          />
          {corridor.map(([x, y]) => (
            <circle
              key={`${x}${y}`}
              cx={x}
              cy={y}
              r={46}
              fill="white"
              stroke="#4a664b"
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </TopoMap>
        <TopoCredit />
      </div>
      <p className="px-5 pt-3 text-[13px] text-(--ui-muted)">Drag the pins to change the area.</p>
      <div className="mx-4 mt-3 overflow-hidden rounded-[14px] bg-(--ui-raised) text-[17px]">
        {[
          ["Topo Map", true],
          ["Aerial photos", true],
          ["Sharper photos", false],
        ].map(([label, on]) => (
          <div
            key={String(label)}
            className="flex items-center justify-between border-b border-(--ui-border) px-4 py-2.5 last:border-0"
          >
            {label}
            <span
              className={`flex h-[31px] w-[51px] items-center rounded-full p-[2px] ${on ? "justify-end bg-[#34c759]" : "bg-(--ui-track)"}`}
            >
              <span className="size-[27px] rounded-full bg-white shadow" />
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-[15px] text-(--ui-muted) tabular-nums">About 64 MB</p>
      <span className="mx-4 mt-3 flex h-12 items-center justify-center gap-2 rounded-[14px] bg-(--ui-sage-strong) text-[17px] font-semibold text-(--ui-bg)">
        <LuDownload size={18} /> Download
      </span>
    </div>
  );
}

export function LockScreen() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_10%,#5f7d5f,#24352a_55%,#0d1410)] text-white">
      <StatusBar />
      <p className="mt-6 text-center text-[20px] font-semibold opacity-90">Saturday 13 March</p>
      <p className="text-center text-[96px] leading-none font-bold tracking-tight">9:41</p>
      <div className="absolute right-3 bottom-[110px] left-3 rounded-[26px] bg-black/45 p-4 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            <span className="grid size-7 place-items-center rounded-[8px] bg-[#4a664b]">
              <LuMountain size={16} />
            </span>
            Mt Solitary
          </span>
          <span className="text-[15px] text-white/70 tabular-nums">1:04:37</span>
        </div>
        <div className="mt-3 flex gap-6 text-[17px] tabular-nums">
          <span>
            <b className="font-semibold">3.4</b> <span className="text-white/60">km</span>
          </span>
          <span>
            ↓ <b className="font-semibold">266</b> <span className="text-white/60">m</span>
          </span>
          <span>
            <b className="font-semibold">3.2</b> <span className="text-white/60">km to go</span>
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-[52%] rounded-full bg-[#a5cc95]" />
        </div>
        <p className="mt-2.5 flex items-center justify-between text-[13px] text-white/70">
          <span className="flex items-center gap-1.5">
            <LuFlag size={12} /> Kedumba River Crossing · 3.2 km
          </span>
          <span className="tabular-nums">done 10:40 am</span>
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-[34px] flex justify-between px-12">
        {[0, 1].map((i) => (
          <span key={i} className="size-[50px] rounded-full bg-black/30 backdrop-blur-xl" />
        ))}
      </div>
    </div>
  );
}

// The walk's own points, labelled on the map as the web app does.
const pins = [
  { name: "Kedumba Valley Rd gate", at: waypoints.gate, dx: -40, anchor: "end" },
  { name: "Kedumba River Crossing", at: waypoints.camp, dx: -40, anchor: "end" },
  { name: "Mount Solitary", at: waypoints.summit, dx: 40, anchor: "start" },
] as const;

/** The web app on a laptop: the hike on the map, and its detail panel. */
export function DesktopMap() {
  return (
    <div className="grid h-[520px] grid-cols-[minmax(0,1fr)_340px]">
      <div className="relative overflow-hidden">
        {/* Map pixels are about 2.9 to a point here. */}
        <TopoMap view={[100, 40, 2200, 1500]}>
          {pins.map((p) => (
            <g key={p.name}>
              <circle
                cx={p.at[0]}
                cy={p.at[1]}
                r={20}
                fill="white"
                stroke="#18201a"
                strokeWidth={2.5}
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={p.at[0] + p.dx}
                y={p.at[1] + 13}
                textAnchor={p.anchor}
                fontSize={38}
                fontWeight={600}
                fill="#18201a"
                stroke="white"
                strokeWidth={10}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {p.name}
              </text>
            </g>
          ))}
        </TopoMap>
        <TopoCredit />
        <div
          className={`absolute top-3 left-3 flex h-9 items-center gap-1 rounded-xl p-1 text-[13px] font-medium ${glass}`}
        >
          <span className="rounded-lg bg-(--ui-sage-soft) px-2.5 py-1 text-(--ui-sage-strong)">
            Map
          </span>
          <span className="px-2.5 py-1 text-(--ui-muted)">Table</span>
          <span className="px-2.5 py-1 text-(--ui-muted)">Walks</span>
        </div>
      </div>
      <div className="overflow-hidden border-l border-(--ui-border) bg-(--ui-surface) p-5">
        <p className="text-xs font-medium text-(--ui-sage-strong)">Blue Mountains NP</p>
        <p className="mt-1 text-xl leading-tight font-semibold tracking-tight">
          Mt Solitary + Kedumba Valley
        </p>
        <p className="mt-2 text-[13px] text-(--ui-muted) tabular-nums">
          29.5 km · ↑ 1,824 m · 3 days · grade 5
        </p>
        <div className="mt-4">
          <FitBar seasons={[1, 0, 3, 3]} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-[12px]">
          {[
            ["Fire danger", "Moderate"],
            ["Park alerts", "None"],
            ["This week", "13–25°"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-(--ui-raised) p-2.5 ring-1 ring-(--ui-border)">
              <p className="text-(--ui-muted)">{k}</p>
              <p className="mt-0.5 font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[13px] font-semibold">Days</p>
        <div className="mt-2 divide-y divide-(--ui-border) text-[13px]">
          {days.map((d) => (
            <div key={d.day} className="flex gap-3 py-2">
              <span className="w-7 font-semibold text-(--ui-sage-strong)">{d.day}</span>
              <div className="min-w-0">
                <p className="font-medium">{d.title}</p>
                <p className="text-(--ui-muted) tabular-nums">
                  {d.km} km · {fmtHours(walkHours(d.km, d.up, d.down, d.daypack))}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
