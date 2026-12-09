// Each app's own look (Quotebook's first), rebuilt from the app's markup and tokens (globals.css,
// styles/colors.ts) so its screens can be shown here as real, crisp UI rather
// than screenshots. Every name, address and figure is sample data. The tokens
// themselves are in app-tokens.ts.

import { palettes, type Status, statusHex } from "./app-tokens";

export type Theme = "light" | "dark" | "auto";
export type Palette = keyof typeof palettes;
export const themeClass = (theme: Theme, palette: Palette = "quotebook") =>
  `${palettes[palette][theme]} font-[system-ui,sans-serif] text-(--ui-fg)`;

/** The app's raised card: its surface, hairline border and soft shadow. */
export const surface =
  "rounded-2xl border border-(--ui-border) bg-(--ui-surface) shadow-[0_1px_2px_rgba(24,22,20,0.04),0_12px_32px_-16px_rgba(24,22,20,0.18)]";

/**
 * A soft tonal status chip: a wash of the family's colour, a ring, a dot. The
 * text is that colour mixed toward the ink, so one rule reads in light and
 * dark alike.
 */
export function StatusChip({ status, className = "" }: { status: Status; className?: string }) {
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
