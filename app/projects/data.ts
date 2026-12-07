/**
 * Projects get an Apple-style product page at /projects/<slug>. Write-ups are
 * ordinary blog posts whose frontmatter names the project, so a post shows up
 * both in /blog and under its project, and a project can carry a series.
 *
 * DRAFT COPY: every line here still needs Cooper's pass before it ships.
 */
export type Spec = { label: string; value: string };

export type Project = {
  slug: string;
  name: string;
  /** The one line under the name, like a product tagline. */
  tagline: string;
  summary: string;
  year: string;
  status: string;
  specs: Spec[];
  /** Each project has its own colours and display face; see the heroes. */
  /** `link` is the colour links and hovers take on the project page. */
  /** `ink` is for small type on `bg` (dates, status, taglines): at least 4.5:1. */
  theme: { bg: string; fg: string; ink: string; accent: string; link: string; display: string };
  /**
   * How the feature section is laid out, so each page has its own shape:
   * numbered steps, a bento of big numbers, or a ruled spec sheet.
   */
  layout: "steps" | "bento" | "sheet";
  /** Big numbers for the bento layout. */
  stats?: { value: string; label: string }[];
  /** Short feature panels under the hero. */
  features: { title: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: "quotebook",
    name: "Quotebook",
    tagline: "A family business, off paper.",
    summary:
      "My parents run a blinds business. Quotes used to be handwritten, priced from a stack of manufacturer pricebooks and retyped into a PDF. Now Dad measures on his phone on site and Mum sends the quote from the office the same day.",
    year: "2025",
    status: "In use every day",
    theme: {
      bg: "#f76006",
      fg: "#ffffff",
      ink: "#1b1a18", // white is 3.2:1 on this orange; the app's own ink is 5.4:1
      accent: "#1b1a18",
      link: "#c84d04",
      display: "font-serif italic font-extrabold",
    },
    layout: "steps",
    specs: [
      { label: "Backend", value: "Rust, Axum" },
      { label: "Clients", value: "Web, iPhone, CarPlay" },
      { label: "Pricing", value: "Deterministic, from pricebooks" },
      { label: "Integrations", value: "Xero, R2" },
      { label: "Decisions", value: "17 ADRs" },
    ],
    features: [
      {
        title: "Priced like the pricebook says",
        body: "Every manufacturer table becomes data, so the same measurements always give the same price, and you can see why.",
      },
      {
        title: "The same PDF they always sent",
        body: "The server fills the business's existing AcroForm, so customers get the quote they're used to.",
      },
      {
        title: "Two users, real architecture",
        body: "Small app, serious habits: decision records, a security review, self-hosted behind my homelab.",
      },
    ],
  },
  {
    slug: "hikes",
    name: "Hikes",
    tagline: "Which walk, this weekend?",
    summary:
      "A planner that rates every track for the dates you pick, from season, the 16-day forecast, five years of climate data and fire danger. Then a native app to take it offline on the trail.",
    year: "2026",
    status: "Building",
    theme: {
      bg: "#4a664b",
      fg: "#f4f8f1",
      ink: "#dae2d8", // fg softened, as the old opacity-70 was, but kept at 4.8:1
      accent: "#dde7d8",
      link: "#4a664b",
      display: "font-display-compressed",
    },
    layout: "bento",
    stats: [
      { value: "4,900", label: "track sections from NPWS" },
      { value: "16", label: "days of forecast" },
      { value: "5", label: "years of climate data" },
      { value: "$0", label: "a month to run" },
    ],
    specs: [
      { label: "Tracks", value: "~4,900 NPWS sections" },
      { label: "Cloud", value: "Workers, D1, R2" },
      { label: "App", value: "SwiftUI, offline MapLibre" },
      { label: "Elevation", value: "Barometer-fused" },
      { label: "Cost", value: "Free tier" },
    ],
    features: [
      {
        title: "A walking time that's actually mine",
        body: "The time model is calibrated on my own Kedumba Pass trip, not a guidebook average.",
      },
      {
        title: "Weather that looks ahead",
        body: "Forecast where there is one, climatology where there isn't, and RFS fire danger over the top.",
      },
      {
        title: "Works with no signal",
        body: "Maps, tracks and elevation all live on the phone.",
      },
    ],
  },
  {
    slug: "meshbox",
    name: "Meshbox",
    tagline: "A trail radio, from scratch.",
    summary:
      "A handheld mesh radio for walks out of phone range. Two VHF/UHF modules, a Meshtastic fork, ESP32 firmware and a printed case, modelled before a single part was bought.",
    year: "2026",
    status: "Prototype",
    theme: {
      bg: "#0b0b0b",
      fg: "#ffffff",
      ink: "#b6b6b6", // fg at 70%, as before: 9.7:1
      accent: "#8a5cff",
      link: "#6236ff",
      display: "font-bit",
    },
    layout: "sheet",
    specs: [
      { label: "Radio", value: "2 × SA818 VHF/UHF" },
      { label: "Firmware", value: "ESP32, Meshtastic fork" },
      { label: "Testing", value: "Host simulator, unit tests" },
      { label: "Analysis", value: "Thermal, RF coexistence" },
      { label: "Enclosure", value: "Printed, parametric CAD" },
    ],
    features: [
      {
        title: "Modelled before it was bought",
        body: "Thermal and RF coexistence analysis first, so the parts list came from numbers.",
      },
      {
        title: "Firmware with tests",
        body: "A host simulator runs the firmware on my laptop, so most bugs never reach the radio.",
      },
      {
        title: "Licence-aware",
        body: "Transmit profiles match each amateur licence class.",
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
