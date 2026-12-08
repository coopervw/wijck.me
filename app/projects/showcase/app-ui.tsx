// Each app's own look (Quotebook's first), rebuilt from the app's markup and tokens (globals.css,
// styles/colors.ts) so its screens can be shown here as real, crisp UI rather
// than screenshots. Every name, address and figure is sample data.

/**
 * Each app's surface tokens as custom properties, light and dark. `theme`
 * picks one for good, or "auto" follows the site's own dark mode. Full class
 * literals, so Tailwind finds them. Hikes adds its sage, ochre and the four
 * fit colours on top.
 */
const LIGHT =
  "[--ui-bg:#f4f3f1] [--ui-surface:#fbfaf9] [--ui-raised:#ffffff] [--ui-border:rgba(24,22,20,0.08)] [--ui-fg:#1b1a18] [--ui-muted:#5f5f68] [--ui-faint:#a1a1aa] [--ui-track:#e2e8f0]";
const DARK =
  "[--ui-bg:#16140f] [--ui-surface:#211f1a] [--ui-raised:#2a2822] [--ui-border:rgba(255,255,255,0.09)] [--ui-fg:#f4f4f5] [--ui-muted:#a1a1aa] [--ui-faint:#71717a] [--ui-track:#3f3f46]";
const AUTO = `${LIGHT} dark:[--ui-bg:#16140f] dark:[--ui-surface:#211f1a] dark:[--ui-raised:#2a2822] dark:[--ui-border:rgba(255,255,255,0.09)] dark:[--ui-fg:#f4f4f5] dark:[--ui-muted:#a1a1aa] dark:[--ui-faint:#71717a] dark:[--ui-track:#3f3f46]`;

const HIKES_LIGHT =
  "[--ui-bg:#eef2ea] [--ui-surface:#f8faf6] [--ui-raised:#ffffff] [--ui-border:rgba(24,40,26,0.1)] [--ui-fg:#18201a] [--ui-muted:#56645a] [--ui-faint:#8a978b] [--ui-track:#dde7d8] [--ui-sage:#5f7d5f] [--ui-sage-strong:#4a664b] [--ui-sage-soft:#dde7d8] [--ui-ochre:#8a5520] [--ui-ochre-soft:#f3e4d2] [--ui-water:#3f86ad] [--ui-fit-0:#b7b9b1] [--ui-fit-1:#d4b878] [--ui-fit-2:#8eae7f] [--ui-fit-3:#4d7a4f]";
const HIKES_DARK =
  "[--ui-bg:#111814] [--ui-surface:#18211b] [--ui-raised:#202b23] [--ui-border:rgba(255,255,255,0.09)] [--ui-fg:#e7eee5] [--ui-muted:#a3b2a4] [--ui-faint:#748475] [--ui-track:#2b382e] [--ui-sage:#93b58b] [--ui-sage-strong:#b0cca8] [--ui-sage-soft:rgba(147,181,139,0.16)] [--ui-ochre:#d9a066] [--ui-ochre-soft:rgba(217,160,102,0.16)] [--ui-water:#7cb9da] [--ui-fit-0:#5b625c] [--ui-fit-1:#b99a55] [--ui-fit-2:#7fa070] [--ui-fit-3:#a5cc95]";
const HIKES_AUTO = `${HIKES_LIGHT} dark:[--ui-bg:#111814] dark:[--ui-surface:#18211b] dark:[--ui-raised:#202b23] dark:[--ui-border:rgba(255,255,255,0.09)] dark:[--ui-fg:#e7eee5] dark:[--ui-muted:#a3b2a4] dark:[--ui-faint:#748475] dark:[--ui-track:#2b382e] dark:[--ui-sage:#93b58b] dark:[--ui-sage-strong:#b0cca8] dark:[--ui-sage-soft:rgba(147,181,139,0.16)] dark:[--ui-ochre:#d9a066] dark:[--ui-ochre-soft:rgba(217,160,102,0.16)] dark:[--ui-water:#7cb9da] dark:[--ui-fit-0:#5b625c] dark:[--ui-fit-1:#b99a55] dark:[--ui-fit-2:#7fa070] dark:[--ui-fit-3:#a5cc95]`;

const palettes = {
  quotebook: { light: LIGHT, dark: DARK, auto: AUTO },
  hikes: { light: HIKES_LIGHT, dark: HIKES_DARK, auto: HIKES_AUTO },
} as const;

export type Theme = "light" | "dark" | "auto";
export type Palette = keyof typeof palettes;
export const themeClass = (theme: Theme, palette: Palette = "quotebook") =>
  `${palettes[palette][theme]} font-[system-ui,sans-serif] text-(--ui-fg)`;

/** "The Sun", the app's primary. */
export const ORANGE = "#ea6a2c";

/** The app's raised card: its surface, hairline border and soft shadow. */
export const surface =
  "rounded-2xl border border-(--ui-border) bg-(--ui-surface) shadow-[0_1px_2px_rgba(24,22,20,0.04),0_12px_32px_-16px_rgba(24,22,20,0.18)]";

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

/**
 * A soft tonal status chip: a wash of the family's colour, a ring, a dot. The
 * text is that colour mixed toward the ink, so one rule reads in light and
 * dark alike.
 */
export function Chip({ status, className = "" }: { status: Status; className?: string }) {
  const hex = statusHex[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap ${className}`}
      style={{
        background: `${hex}1f`,
        boxShadow: `inset 0 0 0 1px ${hex}40`,
        color: `color-mix(in oklab, ${hex}, var(--ui-fg) 45%)`,
      }}
    >
      <span className="size-1.5 rounded-full" style={{ background: hex }} />
      {status}
    </span>
  );
}

/**
 * An iPhone, drawn at the app's 390 × 844 and scaled down whole, so every
 * screen is laid out at the size it really is. The scale is the screen's
 * width, 16.5rem less the bezel, over 390px. The screen, not the frame, is
 * 390:844, so the scaled screen fills it to the bottom edge.
 */
export function Phone({
  theme = "light",
  palette,
  bare,
  children,
}: {
  theme?: Exclude<Theme, "auto">;
  palette?: Palette;
  /** No status bar: the screen draws its own (a lock screen, a full-bleed map). */
  bare?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-[16.5rem] rounded-[2.75rem] bg-[#0b0b0c] p-[0.55rem] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] ring-1 ring-black/10 dark:ring-white/10"
    >
      <div
        className={`relative aspect-[390/844] w-full overflow-hidden rounded-[2.25rem] bg-(--ui-bg) ${themeClass(theme, palette)}`}
      >
        <div className="absolute top-0 left-0 h-[844px] w-[390px] origin-top-left scale-[0.6318]">
          {bare ? null : <StatusBar />}
          {children}
        </div>
      </div>
    </div>
  );
}

export function StatusBar() {
  return (
    <div className="relative flex h-[54px] items-center justify-between px-[34px] pt-[6px] text-[16px] font-semibold">
      <span>9:41</span>
      <span className="absolute top-[11px] left-1/2 h-[34px] w-[120px] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-[6px]">
        <svg viewBox="0 0 18 12" className="h-[11px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={i * 5}
              y={9 - i * 3}
              width="3.2"
              height={3 + i * 3}
              rx="0.8"
              fill="currentColor"
            />
          ))}
        </svg>
        <svg viewBox="0 0 26 12" className="h-[12px]" aria-hidden="true">
          <rect
            x="0.5"
            y="0.5"
            width="22"
            height="11"
            rx="3.2"
            fill="none"
            stroke="currentColor"
            opacity="0.4"
          />
          <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" />
          <rect x="23.8" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

/** A browser window, for the office's view on the MacBook. */
export function Browser({
  theme = "auto",
  palette,
  url,
  children,
}: {
  theme?: Theme;
  palette?: Palette;
  url: string;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden rounded-2xl bg-(--ui-bg) shadow-[0_40px_80px_-40px_rgba(0,0,0,0.4)] ring-1 ring-black/10 dark:ring-white/10 ${themeClass(theme, palette)}`}
    >
      <div className="flex items-center gap-3 border-b border-(--ui-border) bg-(--ui-surface) px-4 py-3">
        <span className="flex gap-1.5">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto w-full max-w-sm truncate rounded-md bg-(--ui-bg) px-3 py-1 text-center text-xs text-(--ui-muted)">
          {url}
        </span>
        <span className="w-[52px]" />
      </div>
      {children}
    </div>
  );
}
