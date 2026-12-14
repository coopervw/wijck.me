// Renders the signature mark (signature, pen divider, wijck.me) to a PNG for
// the email signature. Mail clients can't load the site's fonts, so the
// wordmark has to be a picture; everything else in the signature stays text.
// Run from the repo root: node email-signature/render.mjs (needs the fonts:
// set FONT_DIR if this checkout has none). Served at wijck.me/email/.
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const root = new URL("..", import.meta.url);
const path = readFileSync(new URL("app/lib/signature-path.ts", root), "utf8").match(
  /"(M[^"]+)"/,
)[1];
// Fonts come from the main checkout's gitignored public/fonts (personal licence).
const fontDir = process.env.FONT_DIR ?? new URL("public/fonts/", root).pathname;
const bit = readFileSync(`${fontDir}/PPNeueBit-Bold.woff2`).toString("base64");

// Blue ink for the signature: reads on white and on Mail's dark background.
const INK = "#0a50ff";
const html = `<!doctype html><html><head><style>
@font-face { font-family: Bit; src: url(data:font/woff2;base64,${bit}) format("woff2"); font-weight: 700; }
html, body { margin: 0; background: transparent; }
#mark { display: inline-flex; align-items: center; gap: 6px; padding: 2px 4px; }
#sig { height: 28px; width: auto; }
#div { height: 20px; width: auto; }
#word { font: 700 25px/1 Bit; letter-spacing: -0.02em; color: #737373; }
</style></head><body><div id="mark">
<svg id="sig" viewBox="19 186 460 130" fill="none"><path d="${path}" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>
<svg id="div" viewBox="0 0 10 24" fill="none"><path d="M7.5 2.5C6.2 8.5 4.6 15 2.5 21.5" stroke="#a3a3a3" stroke-width="1.6" stroke-linecap="round"/></svg>
<span id="word">wijck.me</span>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 3 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const el = page.locator("#mark");
const box = await el.boundingBox();
await el.screenshot({
  path: new URL("public/email/mark@3x.png", root).pathname,
  omitBackground: true,
});
await browser.close();
console.log("public/email/mark@3x.png", box);
