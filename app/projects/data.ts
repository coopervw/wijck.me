/**
 * Projects get an Apple-style product page at /projects/<slug>. Write-ups are
 * ordinary blog posts whose frontmatter names the project, so a post shows up
 * both in /blog and under its project, and a project can carry a series.
 *
 * DRAFT COPY: every line here still needs Cooper's pass before it ships.
 */
export type Spec = { label: string; value: string };

/**
 * How the OG card sets a project's name: a face the OG route loads (see FONTS
 * there), whether it's italic, and its size in px. Pure data, so the route can
 * read it without pulling in any component.
 */
export type OgFace = {
  family: "Gstaad" | "Compressed" | "Kyoto" | "Bit";
  style?: "italic";
  size: number;
};

/**
 * What a project is, as data. Its components are registered by the slug declared here, in registry.tsx (hero,
 * showcase) and card-registry.tsx (card art), so adding a project is an entry
 * below, then the edits the compiler asks for in those two.
 */
type ProjectInput = {
  slug: string;
  name: string;
  /** The one line under the name, like a product tagline. */
  tagline: string;
  summary: string;
  year: string;
  /** The day work began (first commit), YYYY-MM-DD. Projects list newest first by it. */
  started: string;
  status: string;
  specs: readonly Spec[];
  /** Each project has its own colours and display face; see the heroes. */
  /** `link` is the colour links and hovers take on the project page. */
  /** `ink` is for small type on `bg` (dates, status, taglines): at least 4.5:1. */
  theme: { bg: string; fg: string; ink: string; accent: string; link: string; display: string };
  /**
   * The name's width in its display face, in em (its width at 1px font size).
   * Cards cap the name's size with it, so it always fits, hover scale included.
   * Change the name and this needs measuring again.
   */
  nameEm: number;
  /**
   * How the feature section is laid out, so each page has its own shape:
   * numbered steps, a bento of big numbers, or a ruled spec sheet.
   */
  layout: "steps" | "bento" | "sheet";
  /** Big numbers for the bento layout. */
  stats?: readonly { value: string; label: string }[];
  /** Short feature panels under the hero. */
  features: readonly { title: string; body: string }[];
  /** The face and size of the name on the project's OG card. */
  og: OgFace;
};

/** Keeps each literal (the slugs above all) while checking the shape. */
const defineProjects = <const T extends readonly ProjectInput[]>(list: T): T => list;

const all = defineProjects([
  {
    slug: "hikes",
    name: "Hikes",
    tagline: "Which walk, which weekend?",
    summary:
      "A hiking planner which rates every track for the dates you pick, from season, forecast, five years of climate data and fire danger. Plus a native app to take it offline on the trail.",
    year: "2026",
    started: "2026-11-21",
    status: "Building",
    nameEm: 1.69,
    theme: {
      bg: "#4a664b",
      fg: "#f4f8f1",
      ink: "#dae2d8", // fg softened, as the old opacity-70 was, but kept at 4.8:1
      accent: "#dde7d8",
      link: "#4a664b",
      display: "font-display-compressed",
    },
    og: { family: "Compressed", size: 300 },
    layout: "bento",
    stats: [
      { value: "4,900", label: "track sections from NPWS" },
      { value: "16", label: "days of forecast" },
      { value: "5", label: "years of climate data" },
      { value: "$0", label: "a month to run" },
    ],
    specs: [
      { label: "Frontend", value: "React, Vite, Tailwind, MapLibre" },
      { label: "Backend", value: "Hono" },
      { label: "Data", value: "Cloudflare D1 and R2" },
      { label: "Clients", value: "Web, iOS" },
      { label: "Integrations", value: "Open-Meteo, NSW RFS, NPWS alerts, BRouter" },
      { label: "Infrastructure", value: "Cloudflare, Terraform" },
      { label: "CI/CD", value: "GitHub Actions" },
    ],
    features: [
      {
        title: "A walking time that stays realistic",
        body: "The time model is calibrated from real data from previous trips.",
      },
      {
        title: "Weather that looks ahead",
        body: "Forecasts where available, water levels and RFS fire danger at the tap of a button.",
      },
      {
        title: "Works with no signal",
        body: "Multiple map layers, forecasts, routes and more all available to operate offline.",
      },
    ],
  },
  {
    slug: "meshbox",
    name: "Meshbox",
    tagline: "A custom hiking black box and radio.",
    summary:
      "A handheld mesh radio and black box for hiking. Two VHF/UHF modules, a Meshtastic fork, ESP32 firmware and a 3D printed case, all modelled before a single part was bought.",
    year: "2026",
    started: "2026-11-30",
    status: "Prototype",
    nameEm: 2.67,
    theme: {
      bg: "#0b0b0b",
      fg: "#ffffff",
      ink: "#b6b6b6", // fg at 70%, as before: 9.7:1
      accent: "#8a5cff",
      link: "#6236ff",
      display: "font-bit",
    },
    og: { family: "Bit", size: 260 },
    layout: "sheet",
    specs: [
      { label: "Radio", value: "2 × NiceRF SA818S, 2 m and 70 cm, 1 W" },
      { label: "Mesh", value: "RAK4631 (nRF52840, SX1262), Meshtastic fork, 915 MHz" },
      { label: "Co-processor", value: "ESP32-S3: Bluetooth push-to-talk, APRS modem" },
      { label: "Sensors", value: "GNSS, temperature, humidity, pressure, accelerometer" },
      { label: "Battery", value: "21700 cell" },
      { label: "Enclosure", value: "Sealed PA12, 3D printed" },
      { label: "Analysis", value: "Thermal (CalculiX), RF coexistence, audio levels" },
      { label: "Firmware", value: "C++, PlatformIO, host simulator" },
    ],
    features: [
      {
        title: "Sweat the little things",
        body: "Thermal, radio frequency and electrical engineering analysis, so the parts list came from real data.",
      },
      {
        title: "Firmware with tests",
        body: "A host simulator runs the firmware on my laptop, so design flaws can be caught early.",
      },
      {
        title: "Licence-aware",
        body: "Radio profiles match each amateur licence class.",
      },
    ],
  },
  {
    slug: "quotebook",
    name: "Quotebook",
    tagline: "The family business, online.",
    summary:
      "My parents run a business selling awnings, blinds and shutters. Quotes used to be handwritten and priced from a stack of manufacturer pricebooks, then retyped into a PDF. Now they measure on site and send the quote immediately.",
    year: "2025",
    started: "2024-09-03",
    status: "Live",
    nameEm: 5.05,
    theme: {
      bg: "#f76006",
      fg: "#ffffff",
      ink: "#1b1a18", // white is 3.2:1 on this orange; the app's own ink is 5.4:1
      accent: "#1b1a18",
      link: "#c84d04",
      display: "font-serif italic font-extrabold",
    },
    og: { family: "Kyoto", style: "italic", size: 190 },
    layout: "steps",
    specs: [
      { label: "Frontend", value: "Next.js, React, Tailwind" },
      { label: "Backend", value: "Rust, Axum, Tokio" },
      { label: "Data", value: "MongoDB, Cloudflare R2" },
      { label: "Clients", value: "Web, mobile, CarPlay" },
      { label: "Integrations", value: "Xero, Auth0, AcroForm" },
      { label: "Infrastructure", value: "Docker Compose on homelab, Terraform" },
      { label: "CI/CD", value: "GitHub Actions" },
    ],
    features: [
      {
        title: "Priced correctly",
        body: "Every manufacturer table is extracted and loaded into the database, so the same measurements always give the same price.",
      },
      {
        title: "The same PDF they already used",
        body: "The server fills the business' existing AcroForm, so customers get the quote they're used to.",
      },
      {
        title: "Cloud native, self-hosted",
        body: "Runs on my Homelab but connected to cloud backups and S3 compatible storage to achieve rigourous uptime guarantees and RPO/RTO.",
      },
    ],
  },
]);

/** Every project's slug, as a union: add a project and this grows. */
export type ProjectSlug = (typeof all)[number]["slug"];

export type Project = Omit<ProjectInput, "slug"> & { slug: ProjectSlug };

/** Every project, newest first. */
export const projects: readonly Project[] = all.toSorted((a, b) =>
  b.started.localeCompare(a.started),
);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
