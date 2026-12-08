// The Hikes app's numbers, ported from its own code so the demos on this page
// behave as the app does: walk.ts (walking time), weekends.ts (rating a hike
// for a weekend) and shared/live.ts (where a walker probably is). The hikes
// are real NSW tracks with the app's season fits and five years of Open-Meteo
// climate; the forecasts and the timings of the walk on the live map are
// made up.
export const FIT_LABEL = ["Avoid", "Marginal", "Good", "Ideal"] as const;
export const fitColour = (fit: number) => `var(--ui-fit-${fit})`;

// walk.ts: 3.5 km/h on the flat, an hour per 400 m up and per 650 m down,
// day packs a fifth quicker, and half an hour for lunch on days over 5 h.
export const FLAT_KMH = 3.5;
export const UP_MPH = 400;
export const DOWN_MPH = 650;
export const DAYPACK = 0.8;

export function walkHours(km: number, up: number, down: number, daypack = false) {
  const h = (km / FLAT_KMH + up / UP_MPH + down / DOWN_MPH) * (daypack ? DAYPACK : 1);
  return h > 5 ? h + 0.5 : h;
}

/** "~3½ h", to the nearest half hour, as the app shows it. */
export function fmtHours(h: number) {
  const r = Math.max(0.5, Math.round(h * 2) / 2);
  return `~${Math.floor(r) || ""}${r % 1 ? "½" : ""} h`;
}

/** "2 h 47 m". */
export function fmtHm(h: number) {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} m`;
}

type Season = "summer" | "autumn";
type Weather = { max: number; min: number; wet: number };

export type Hike = {
  id: string;
  name: string;
  km: number;
  up: number;
  seasons: Record<Season, number>;
  /** typical [max, min, share of wet days] for weeks 7 to 12 of the year */
  weeks: [number, number, number][];
  /** the forecast for the first two weekends, which fall inside its 16 days */
  forecast: [Weather, Weather];
};

export const hikes: Hike[] = [
  {
    id: "royalcoast",
    name: "Coast Track",
    km: 27.6,
    up: 958,
    seasons: { summer: 1, autumn: 3 },
    weeks: [
      [24.8, 18.6, 0.59],
      [24.6, 18.4, 0.51],
      [24.4, 18, 0.51],
      [23.9, 17.6, 0.54],
      [23.2, 17.2, 0.62],
      [22.8, 16.8, 0.6],
    ],
    forecast: [
      { max: 27, min: 19, wet: 0.1 },
      { max: 23, min: 18, wet: 0.8 },
    ],
  },
  {
    id: "grose",
    name: "Grose Valley",
    km: 14.4,
    up: 1247,
    seasons: { summer: 2, autumn: 3 },
    weeks: [
      [23.8, 14.6, 0.67],
      [23.2, 14.4, 0.59],
      [22.7, 13.8, 0.56],
      [21.7, 13.1, 0.6],
      [21, 12.5, 0.61],
      [20.3, 12.2, 0.56],
    ],
    forecast: [
      { max: 27, min: 15, wet: 0.1 },
      { max: 22, min: 14, wet: 0.7 },
    ],
  },
  {
    id: "sixfoot",
    name: "Six Foot Track",
    km: 44.9,
    up: 1497,
    seasons: { summer: 1, autumn: 3 },
    weeks: [
      [23.1, 13.1, 0.68],
      [22.6, 12.9, 0.61],
      [22, 12.2, 0.57],
      [20.9, 11.5, 0.57],
      [20.2, 10.9, 0.56],
      [19.4, 10.8, 0.55],
    ],
    forecast: [
      { max: 26, min: 13, wet: 0.1 },
      { max: 21, min: 12, wet: 0.7 },
    ],
  },
  {
    id: "budawangs",
    name: "Budawangs",
    km: 46.9,
    up: 1430,
    seasons: { summer: 2, autumn: 3 },
    weeks: [
      [21.9, 12.8, 0.69],
      [21.3, 12.4, 0.58],
      [20.8, 11.9, 0.57],
      [20, 11.5, 0.54],
      [19.4, 11.1, 0.56],
      [18.7, 11, 0.54],
    ],
    forecast: [
      { max: 26, min: 12, wet: 0.2 },
      { max: 21, min: 12, wet: 0.6 },
    ],
  },
  {
    id: "pilot",
    name: "Pilot Wilderness",
    km: 88.8,
    up: 2251,
    seasons: { summer: 3, autumn: 3 },
    weeks: [
      [19.2, 7.5, 0.35],
      [18, 6.8, 0.37],
      [17.4, 6.5, 0.38],
      [16.5, 6.3, 0.46],
      [16.2, 5.8, 0.41],
      [15, 5.5, 0.45],
    ],
    forecast: [
      { max: 22, min: 6, wet: 0.1 },
      { max: 23, min: 7, wet: 0.2 },
    ],
  },
  {
    id: "solitary",
    name: "Mt Solitary",
    km: 29.5,
    up: 1824,
    seasons: { summer: 0, autumn: 3 },
    weeks: [
      [24.6, 14.3, 0.62],
      [24.1, 14.1, 0.57],
      [23.7, 13.4, 0.52],
      [22.6, 12.8, 0.55],
      [21.8, 12.1, 0.56],
      [21.1, 11.8, 0.55],
    ],
    forecast: [
      { max: 27, min: 15, wet: 0.1 },
      { max: 22, min: 14, wet: 0.7 },
    ],
  },
];

/** "Today" for the demo is Friday 19 February 2027, so the forecast reaches the first two weekends. */
export const weekends = [
  { label: "20–21 Feb", season: "summer" },
  { label: "27–28 Feb", season: "summer" },
  { label: "6–7 Mar", season: "autumn" },
  { label: "13–14 Mar", season: "autumn" },
  { label: "20–21 Mar", season: "autumn" },
  { label: "26–29 Mar", season: "autumn", long: "Easter" },
] as const satisfies readonly { label: string; season: Season; long?: string }[];

export type Rating = {
  fit: number;
  weather: Weather & { source: "forecast" | "typical" };
  notes: string[];
};

/** weekends.ts's rateWeekend, with the same weights. */
export function rate(h: Hike, w: number): Rating {
  let score: number = h.seasons[weekends[w].season];
  const notes: string[] = [];
  const weather =
    w < 2
      ? { ...h.forecast[w], source: "forecast" as const }
      : {
          max: h.weeks[w][0],
          min: h.weeks[w][1],
          wet: h.weeks[w][2],
          source: "typical" as const,
        };
  const forecast = weather.source === "forecast";
  // Typical weather is already part of the season fit, so it nudges less.
  const heat = Math.max(0, weather.max - 28) / 4;
  const cold = Math.max(0, 2 - weather.min) / 6;
  const rain = forecast ? weather.wet * 1.5 : Math.max(0, weather.wet - 0.3) * 2;
  score -= (forecast ? 1 : 0.5) * (heat + cold + rain);
  if (weather.max >= 32) notes.push("Hot");
  if (weather.min <= 0) notes.push("Below freezing");
  if (forecast && weather.wet >= 0.6) notes.push("Rain likely");
  score = Math.max(0, Math.min(3, score));
  const fit = score >= 2.5 ? 3 : score >= 1.6 ? 2 : score >= 0.8 ? 1 : 0;
  return { fit, weather, notes };
}

export function weatherLine({ source, min, max, wet }: Rating["weather"]) {
  const temps = `${Math.round(min)}–${Math.round(max)}°`;
  if (source === "forecast") return `${temps} · ${Math.round(wet * 100)}% rain`;
  const days =
    wet >= 0.5 ? "most days" : wet >= 0.33 ? "1 day in 3" : wet >= 0.2 ? "1 day in 5" : "rare";
  return `${temps} · rain ${days}`;
}

export const pathOf = (pts: readonly (readonly number[])[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(0)} ${y.toFixed(0)}`).join("");
