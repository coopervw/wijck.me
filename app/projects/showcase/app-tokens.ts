// The apps' own colours, as plain data: each app's surface tokens (light and
// dark), the Hikes ochre and the Quotebook status families. No components in
// here, so a test, a hero or a card can read them without pulling any in.

/** "The Sun", Quotebook's primary. */
export const ORANGE = "#ea6a2c";

/** Hikes' ochre in the dark theme: the elevation line, the hero's and the card's. */
export const HIKES_OCHRE = "#d9a066";

/** An rgba() of a #rrggbb colour. */
const rgba = (hex: string, alpha: number) => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
};

type Tokens = { readonly [name: string]: string };
type AppTokens = { readonly light: Tokens; readonly dark: Tokens };

// Each token is written once per mode, here, and nowhere else. `--ui-<name>`.
const QUOTEBOOK_TOKENS = {
  light: {
    bg: "#f4f3f1",
    surface: "#fbfaf9",
    raised: "#ffffff",
    border: "rgba(24,22,20,0.08)",
    fg: "#1b1a18",
    muted: "#5f5f68",
    faint: "#a1a1aa",
    track: "#e2e8f0",
  },
  dark: {
    bg: "#16140f",
    surface: "#211f1a",
    raised: "#2a2822",
    border: "rgba(255,255,255,0.09)",
    fg: "#f4f4f5",
    muted: "#a1a1aa",
    faint: "#71717a",
    track: "#3f3f46",
  },
} as const satisfies AppTokens;

// Hikes adds its sage, ochre, water and the four fit colours on top.
const HIKES_TOKENS = {
  light: {
    bg: "#eef2ea",
    surface: "#f8faf6",
    raised: "#ffffff",
    border: "rgba(24,40,26,0.1)",
    fg: "#18201a",
    muted: "#56645a",
    faint: "#8a978b",
    track: "#dde7d8",
    sage: "#5f7d5f",
    "sage-strong": "#4a664b",
    "sage-soft": "#dde7d8",
    ochre: "#8a5520",
    "ochre-soft": "#f3e4d2",
    water: "#3f86ad",
    "fit-0": "#b7b9b1",
    "fit-1": "#d4b878",
    "fit-2": "#8eae7f",
    "fit-3": "#4d7a4f",
  },
  dark: {
    bg: "#111814",
    surface: "#18211b",
    raised: "#202b23",
    border: "rgba(255,255,255,0.09)",
    fg: "#e7eee5",
    muted: "#a3b2a4",
    faint: "#748475",
    track: "#2b382e",
    sage: "#93b58b",
    "sage-strong": "#b0cca8",
    "sage-soft": "rgba(147,181,139,0.16)",
    ochre: HIKES_OCHRE,
    "ochre-soft": rgba(HIKES_OCHRE, 0.16),
    water: "#7cb9da",
    "fit-0": "#5b625c",
    "fit-1": "#b99a55",
    "fit-2": "#7fa070",
    "fit-3": "#a5cc95",
  },
} as const satisfies AppTokens;

/** Tailwind arbitrary-property classes, one per token: `[--ui-bg:#f4f3f1]`. */
const classes = (tokens: Tokens, variant = "") =>
  Object.entries(tokens)
    .map(([name, value]) => `${variant}[--ui-${name}:${value}]`)
    .join(" ");

const palette = ({ light, dark }: AppTokens) => ({
  light: classes(light),
  dark: classes(dark),
  // Light, and the site's own dark mode swaps in the dark tokens.
  auto: `${classes(light)} ${classes(dark, "dark:")}`,
});

/**
 * Each app's palette as class strings, picked by `theme`: light, dark, or
 * "auto" (light, then dark under the site's dark mode).
 *
 * Tailwind finds classes by scanning source for them as literals, and these
 * are built here, so every one is also listed in app-ui-classes.txt, which
 * global.css names with @source. tests/projects.test.ts keeps that file in
 * step: run it with UPDATE_SAFELIST=1 to rewrite it after a token changes.
 */
export const palettes = {
  quotebook: palette(QUOTEBOOK_TOKENS),
  hikes: palette(HIKES_TOKENS),
} as const;

/** Every distinct class the palettes can produce, in a stable order. */
export const paletteClasses = [
  ...new Set(
    Object.values(palettes).flatMap(({ light, dark, auto }) =>
      [light, dark, auto].join(" ").split(" "),
    ),
  ),
];

// The lifecycle's colour families (the -500s of styles/colors.ts).
export const statusHex = {
  "Quote Scheduled": "#0ea5e9",
  "To Quote": "#0ea5e9",
  Quoted: "#8b5cf6",
  Accepted: "#8b5cf6",
  "Deposit Pending": "#f59e0b",
  "Deposit Received": "#f59e0b",
  Ordered: "#f97316",
  "Product Arrived": "#f97316",
  "Install Scheduled": "#f97316",
  Installed: "#10b981",
  Invoiced: "#10b981",
  Complete: "#10b981",
  Cancelled: "#f43f5e",
} as const;
export type Status = keyof typeof statusHex;
