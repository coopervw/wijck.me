import { existsSync } from "node:fs";
import { join } from "node:path";
import { preload } from "react-dom";

const FONTS_DIR = join(/*turbopackIgnore: true*/ process.cwd(), "public", "fonts");

/**
 * Ask the browser for the fonts the first screen needs straight away, in
 * parallel with the CSS, instead of only once the CSS has been read and the
 * text laid out. That is the moment the name visibly swaps font.
 *
 * The font files are gitignored (trial licence), so a build without them
 * preloads nothing rather than sending the browser after 404s.
 */
export function preloadFonts(...files: string[]) {
  for (const file of files) {
    if (existsSync(join(FONTS_DIR, file))) {
      preload(`/fonts/${file}`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    }
  }
}
