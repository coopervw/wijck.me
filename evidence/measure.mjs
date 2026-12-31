// Before and after, on a phone-sized screen: the Meshbox diagrams, and what each page downloads.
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
    const page = await ctx.newPage();
    page.kb = 0; page.big = [];
    page.on("response", async (res) => { const b = await res.body().catch(() => null); if (b && !res.url().includes("/fonts/")) { page.kb += b.length / 1024; if (b.length > 150_000) page.big.push(`${new URL(res.url()).pathname.split("/").pop()} ${Math.round(b.length / 1024)} KB`); } });
    await page.route("**/fonts/**", async (route) => { const b = await font(new URL(route.request().url()).pathname); return b ? route.fulfill({ body: b, contentType: "font/woff2" }) : route.abort(); });
    await page.goto(base + path, { waitUntil: "networkidle" });
    return page;
  };
  const wide = { viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 };
  const panel = async (page, heading, file, extra) => {
    // Phone: the diagram and what's just around it. Computer: the whole panel.
    const el = page.locator("section", { has: page.getByRole("heading", { name: heading }) }).last();
    const box = await el.boundingBox();
    const at = extra(box.height);
    await page.setViewportSize({ width: page.viewportSize().width, height: 1500 });
    await page.addStyleTag({ content: "header, nav { visibility: hidden !important }" });
    await page.evaluate(([h, skip]) => { const p = [...document.querySelectorAll("h2")].find((x) => x.textContent === h).closest("section"); scrollTo(0, p.getBoundingClientRect().top + scrollY + skip); }, [heading, at.skip]);
    await page.waitForTimeout(1800);
    const w = page.viewportSize().width;
    await page.screenshot({ path: `${out}/${file}-${name}.png`, clip: { x: 0, y: 0, width: w, height: at.height } });
  };
  const crop = (size, skip, height) => (h) => size === "phone" ? { skip, height } : { skip: 0, height: Math.min(1400, Math.round(h)) };
  for (const [size, extra] of [["phone", {}], ["desktop", wide]]) {
    const page = await open("/projects/meshbox", extra);
    await page.getByRole("button", { name: "Talking" }).click();
    await panel(page, "Two halves, one box.", `power-${size}`, crop(size, 300, 1050));
    await panel(page, "Where the harmonics land.", `harmonics-${size}`, crop(size, 340, 720));
    await page.getByRole("button", { name: "firmware limits" }).click();
    await panel(page, "Thermal design", `thermal-${size}`, crop(size, 300, 660));
    await page.context().close();
  }
  for (const [size, extra] of [["phone", {}], ["desktop", wide]]) for (const path of ["/", "/projects/hikes"]) {
    const page = await open(path, extra);
    await page.waitForTimeout(1500);
    r[`${path} on a ${size}, before any scrolling`] = { kb: Math.round(page.kb), biggest: page.big };
    if (path === "/" && size === "phone") { const c = page.locator('main a[href="/projects/meshbox"]'); await c.scrollIntoViewIfNeeded(); await page.waitForTimeout(1500); await c.screenshot({ path: `${out}/card-${name}.png` }); }
    if (path !== "/" && size === "phone") {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 120)); } });
      await page.waitForTimeout(1000);
      const m = page.locator("svg:has(image)").first(); await m.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/map-${name}.png` });
    }
    await page.context().close();
  }
}
const uri = (f) => "data:image/png;base64," + readFileSync(`${out}/${f}.png`).toString("base64");
const pair = async (file, key, w) => {
  const page = await browser.newPage({ viewport: { width: w * 2 + 72, height: 1500 }, deviceScaleFactor: 2 });
  const fig = (t, f) => `<figure><figcaption>${t}</figcaption><img src="${uri(f)}" width="${w}"></figure>`;
  await page.setContent(`<style>body{margin:0;padding:24px;display:flex;align-items:start;gap:24px;background:#f2f2f2;font:600 18px system-ui;width:max-content}figure{margin:0}figcaption{margin:0 0 12px}img{display:block;border-radius:16px}</style>${fig("Before", key + "-before")}${fig("After", key + "-after")}`);
  await page.waitForTimeout(300);
  await page.locator("body").screenshot({ path: `${out}/${file}.png` });
  await page.close();
};
for (const [k, n] of [["power", "Power diagram"], ["harmonics", "Harmonics"], ["thermal", "Temperature chart"]]) { await pair(`${n} on a phone`, `${k}-phone`, 390); await pair(`${n} on a computer`, `${k}-desktop`, 720); }
await pair("Map on a phone", "map", 390); await pair("Home page card on a phone", "card", 340);
writeFileSync(`${out}/loads.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
