// Draws the still pictures of the enclosure that the pages open with, by
// photographing the real 3D on a running site: enclosure-hero.webp for the
// project page and enclosure-card.webp for the home page card, both in
// app/projects/heroes/. Run it after anything that changes how the model looks
// at rest (the CAD, its colour, the lights, the angle):
//
//   pnpm build && pnpm start:standalone        in one terminal
//   node scripts/render-enclosure-stills.mjs   in another (BASE_URL to change the address)
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const STILLS = [
  {
    path: "/projects/meshbox",
    scene: "article section canvas",
    width: 1280,
    height: 1280,
    file: "enclosure-hero",
  },
  {
    path: "/",
    scene: 'a[href="/projects/meshbox"] canvas',
    // The shape at which "fill" is as tight across as it is up and down. Any
    // other slot is tight one way, which is how object-contain fits this in it.
    width: 436,
    height: 640,
    file: "enclosure-card",
  },
];

const browser = await chromium.launch();
for (const { path, scene, width, height, file } of STILLS) {
  // Reduced motion holds the model at rest. Twice the size, then halved, for clean edges.
  const page = await browser.newPage({ reducedMotion: "reduce", deviceScaleFactor: 2 });
  await page.goto(base + path);
  const canvas = page.locator(scene);
  await canvas.waitFor();
  const webp = await canvas.evaluate(
    async (el, [w, h]) => {
      const frame = () => new Promise(requestAnimationFrame);
      const host = el.parentElement;
      host.style.cssText = `position:fixed;inset:auto;top:0;left:0;width:${w}px;height:${h}px`;
      while (el.width !== w * 2 || el.height !== h * 2) await frame();
      // The scene draws each frame before this callback, and its pixels last
      // only until the frame ends, so copy them now.
      await frame();
      const copy = new OffscreenCanvas(w, h);
      const context = copy.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(el, 0, 0, w, h);
      const blob = await copy.convertToBlob({ type: "image/webp", quality: 0.8 });
      return [...new Uint8Array(await blob.arrayBuffer())];
    },
    [width, height],
  );
  const out = new URL(`../app/projects/heroes/${file}.webp`, import.meta.url);
  writeFileSync(out, Buffer.from(webp));
  console.log(`${file}.webp: ${width} x ${height}, ${(webp.length / 1024).toFixed(1)} KB`);
  await page.close();
}
await browser.close();
