// Before and after, on a phone-sized screen: how often the Meshbox model draws, and pictures.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/after/package.json");
const { chromium } = require("@playwright/test");
const out = "evidence/out"; mkdirSync(out, { recursive: true });
const sites = { before: "http://localhost:4001", after: "http://localhost:4002" };
const fonts = new Map();
const font = async (path) => {
  if (!fonts.has(path)) fonts.set(path, fetch("https://wijck.me" + path).then(async (r) => r.ok ? Buffer.from(await r.arrayBuffer()) : null).catch(() => null));
  return fonts.get(path);
};
const browser = await chromium.launch();
const result = {};
for (const [name, base] of Object.entries(sites)) {
  const r = (result[name] = {});
  const open = async (path, extra = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "en-AU", ...extra });
    await ctx.addInitScript(() => {
      window.draws = 0;
      const d = WebGL2RenderingContext.prototype.drawElements;
      WebGL2RenderingContext.prototype.drawElements = function (...a) { window.draws++; return d.apply(this, a); };
    });
    const page = await ctx.newPage();
    await page.route("**/fonts/**", async (route) => { const b = await font(new URL(route.request().url()).pathname); return b ? route.fulfill({ body: b, contentType: "font/woff2" }) : route.abort(); });
    await page.goto(base + path, { waitUntil: "load" });
    return page;
  };
  const over = async (page, ms) => { const a = await page.evaluate(() => window.draws); await page.waitForTimeout(ms); return (await page.evaluate(() => window.draws)) - a; };

  let page = await open("/projects/meshbox");
  await page.locator("article > section:first-child canvas").waitFor();
  await page.waitForTimeout(1500);
  r["project page, model in view, 5 s"] = await over(page, 5000);
  await page.getByRole("heading", { name: "Tech specs" }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  r["project page, scrolled past it, 5 s"] = await over(page, 5000);
  const chart = page.getByRole("img", { name: /^Module temperature/ });
  await page.getByRole("button", { name: "40 °C shade" }).tap();
  await page.waitForTimeout(1800);
  await page.evaluate(() => { const p = [...document.querySelectorAll("h2")].find((h) => h.textContent === "Thermal design").closest("section"); scrollTo(0, p.getBoundingClientRect().top + scrollY - 70); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/thermal-${name}.png` });
  r["things you tap that zoom on a double tap"] = await page.locator("a, button, summary, label, select").evaluateAll((els) => els.filter((e) => getComputedStyle(e).touchAction === "auto").length);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/hero-${name}.png` });
  await page.context().close();

  page = await open("/");
  const card = page.locator('main a[href="/projects/meshbox"]');
  await card.scrollIntoViewIfNeeded();
  await card.locator("canvas").waitFor();
  await page.waitForTimeout(1500);
  r["home page, card in view and still, 5 s"] = await over(page, 5000);
  await card.screenshot({ path: `${out}/card-${name}.png` });
  await page.context().close();

  page = await open("/projects/meshbox", { reducedMotion: "reduce" });
  await page.locator("article > section:first-child canvas").waitFor();
  await page.waitForTimeout(1500);
  r["project page, reduced motion, 5 s"] = await over(page, 5000);
  await page.context().close();

  page = await open("/projects/meshbox", { viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
  await page.getByRole("button", { name: "40 °C shade" }).click();
  await page.waitForTimeout(1800);
  await page.evaluate(() => { const p = [...document.querySelectorAll("h2")].find((h) => h.textContent === "Thermal design").closest("section"); scrollTo(0, p.getBoundingClientRect().top + scrollY - 70); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/thermal-desktop-${name}.png` });
  await page.context().close();
}
// Side by side, with a label on each.
const uri = (f) => "data:image/png;base64," + readFileSync(`${out}/${f}.png`).toString("base64");
const pair = async (file, a, b, w) => {
  const page = await browser.newPage({ viewport: { width: w * 2 + 72, height: 600 }, deviceScaleFactor: 2 });
  const fig = (t, f) => `<figure><figcaption>${t}</figcaption><img src="${uri(f)}" width="${w}"></figure>`;
  await page.setContent(`<style>body{margin:0;padding:24px;display:flex;gap:24px;background:#f2f2f2;font:600 18px system-ui;width:max-content}figure{margin:0}figcaption{margin:0 0 12px}img{display:block;border-radius:16px}</style>${fig("Before", a)}${fig("After", b)}`);
  await page.waitForTimeout(300);
  await page.locator("body").screenshot({ path: `${out}/${file}.png` });
  await page.close();
};
await pair("Temperature chart, before and after", "thermal-before", "thermal-after", 390);
await pair("Temperature chart on a desktop, before and after", "thermal-desktop-before", "thermal-desktop-after", 720);
await pair("Meshbox model, before and after", "hero-before", "hero-after", 390);
result.fonts = [...fonts.keys()].length;
result.fontsMissing = (await Promise.all(fonts.values())).filter((f) => !f).length;
writeFileSync(`${out}/draws.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
