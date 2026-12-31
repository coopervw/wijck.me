import { type APIRequestContext, expect, type Page, test } from "@playwright/test";
import { getBlogPosts } from "../app/blog/utils";
import { jobTitle, pages, baseUrl as SITE, siteOwner } from "../app/lib/site";
import { projects } from "../app/projects/data";

// Everything the site should serve, derived from the same sources the app
// builds from, so a new post, project or page is covered without editing here.
const postPaths = getBlogPosts({ includeDrafts: false }).map((post) => `/blog/${post.slug}`);
const projectPaths = projects.map((project) => `/projects/${project.slug}`);
const pagePaths: string[] = pages.map((page) => page.href);

async function sitemapUrls(request: APIRequestContext): Promise<string[]> {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/** The sitemap's URLs as local paths ("/" for the home page). */
async function sitemapPaths(request: APIRequestContext): Promise<string[]> {
  return (await sitemapUrls(request)).map((url) => (url === SITE ? "/" : new URL(url).pathname));
}

/**
 * Fail the test on any console error, uncaught exception or failed request on
 * the page. The Pangram Pangram fonts are licensed and gitignored, so on a
 * checkout without them (CI) their requests 404 by design; any other failed
 * request is still an error.
 */
function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    // The console line for a failed request carries no URL; the response
    // listener below reports those, with it.
    if (msg.type() === "error" && !msg.text().startsWith("Failed to load resource")) {
      errors.push(`console: ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("response", (res) => {
    const { pathname } = new URL(res.url());
    if (res.status() >= 400 && !pathname.startsWith("/fonts/")) {
      errors.push(`${res.status()}: ${pathname}`);
    }
  });
  return errors;
}

test("home page renders the intro, the projects and the blog list", async ({ page }) => {
  const errors = trackErrors(page);
  const res = await page.goto("/");

  expect(res?.status()).toBe(200);
  await expect(page).toHaveTitle(`${siteOwner}, ${jobTitle}`);
  // The name is in the heading from the first byte; only its look is typed.
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText("Hi, my name");
  await expect(heading).toContainText(`${siteOwner.split(" ")[0]}.`);
  for (const path of projectPaths) {
    await expect(page.locator(`main a[href="${path}"]`), path).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Blog" })).toBeVisible();
  await expect(page.locator('main a[href^="/blog/"]').first()).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Home" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(errors).toEqual([]);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the name is shown straight away instead of being typed out", async ({ page }) => {
    await page.goto("/");
    const letters = page.locator("h1 .typed-letter");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Cooper.");
    await expect(letters).toHaveText([..."Cooper."]);
    // Typed out, each letter starts at font-size 0; with reduced motion none does.
    const sizes = await letters.evaluateAll((els) =>
      els.map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
    );
    expect(sizes.every((size) => size > 0)).toBe(true);
    await expect(page.locator("h1 .prompt-cursor")).toHaveCSS("animation-name", "none");
  });
});

test("every post in the sitemap returns 200 and has a heading", async ({ page, request }) => {
  const errors = trackErrors(page);
  expect(postPaths.length).toBeGreaterThan(0);
  expect(await sitemapPaths(request)).toEqual(expect.arrayContaining(postPaths));

  for (const path of postPaths) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), path).not.toBeEmpty();
    await expect(page.locator("article.prose"), path).not.toBeEmpty();
  }
  expect(errors).toEqual([]);
});

test("/blog lists exactly the posts in the sitemap", async ({ page, request }) => {
  const errors = trackErrors(page);
  const inSitemap = (await sitemapPaths(request)).filter((path) => path.startsWith("/blog/"));

  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1, name: "Blog" })).toBeVisible();
  const listed = await page
    .locator('main a[href^="/blog/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));

  expect(listed.sort()).toEqual([...inSitemap].sort());
  expect(listed.sort()).toEqual([...postPaths].sort());
  expect(errors).toEqual([]);
});

test("the sitemap lists the home page, every page, every project and every post", async ({
  request,
}) => {
  const paths = await sitemapPaths(request);

  expect([...paths].sort()).toEqual(["/", ...pagePaths, ...projectPaths, ...postPaths].sort());
});

test("sitemap only lists https://wijck.me URLs", async ({ request }) => {
  const urls = await sitemapUrls(request);

  expect(urls).toContain(SITE);
  for (const path of pagePaths) {
    expect(urls).toContain(`${SITE}${path}`);
  }
  for (const url of urls) {
    expect(url.startsWith(`${SITE}/`) || url === SITE, url).toBe(true);
  }
});

test("robots.txt and the RSS feed point at the live site", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);

  const rss = await request.get("/rss");
  expect(rss.status()).toBe(200);
  expect(rss.headers()["content-type"]).toContain("xml");
  const body = await rss.text();
  expect(body).toContain("<rss");
  for (const path of postPaths) {
    expect(body).toContain(`<link>${SITE}${path}</link>`);
  }
});

test("unknown pages return a 404 with a proper title", async ({ page, request }) => {
  for (const path of ["/does-not-exist", "/blog/does-not-exist", "/projects/does-not-exist"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }

  await page.goto("/does-not-exist");
  await expect(page).toHaveTitle(`Page not found | ${siteOwner}`);
  await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
});

test("responses carry the security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();

  expect(headers["strict-transport-security"]).toBe("max-age=31536000");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the email signature's image and fonts can be loaded from mail", async ({ request }) => {
  const mark = await request.get("/email/mark@3x.png");
  expect(mark.status()).toBe(200);
  expect(mark.headers()["content-type"]).toBe("image/png");

  // The fonts are gitignored, so CI has none to fetch: only check the header
  // where the file is there.
  const font = await request.get("/fonts/PPNeueMontreal-Book.woff2");
  test.skip(font.status() === 404, "no licensed fonts in this checkout");
  expect(font.headers()["access-control-allow-origin"]).toBe("*");
});

test("link previews have an Open Graph image", async ({ page }) => {
  for (const path of ["/", ...pagePaths, ...projectPaths, ...postPaths]) {
    await page.goto(path);
    const image = page.locator('meta[property="og:image"]');
    await expect(image, path).toHaveAttribute("content", new RegExp(`^${SITE}/`));
  }
});

test("the link-preview image route serves a PNG for the site, a title and every project", async ({
  request,
}) => {
  const queries = ["", "?title=Hello", ...projects.map((p) => `?project=${p.slug}`)];
  for (const query of queries) {
    const res = await request.get(`/og${query}`);
    expect(res.status(), query).toBe(200);
    expect(res.headers()["content-type"], query).toBe("image/png");
    expect(res.headers()["cache-control"], query).toContain("max-age=");
  }
});

test.describe("project pages", () => {
  for (const project of projects) {
    test(`/projects/${project.slug} renders ${project.name}`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(`/projects/${project.slug}`);

      expect(res?.status()).toBe(200);
      await expect(page).toHaveTitle(`${project.name} | ${siteOwner}`);
      // Some heroes set the name in their own case (Meshbox is "meshbox").
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        new RegExp(`^${project.name}$`, "i"),
      );
      await expect(page.getByText(project.tagline).first()).toBeVisible();
      for (const feature of project.features) {
        await expect(page.getByRole("heading", { name: feature.title })).toBeVisible();
      }
      await expect(page.getByRole("heading", { name: "Tech specs" })).toBeVisible();
      for (const spec of project.specs) {
        await expect(page.getByText(spec.value, { exact: true })).toBeVisible();
      }
      await expect(page.getByRole("heading", { name: "More on this idea" })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test.describe("the Meshbox model", () => {
  const places = [
    { path: "/", host: 'main a[href="/projects/meshbox"]' },
    { path: "/projects/meshbox", host: "article > section:first-child" },
  ];
  const picture = 'img[src*="enclosure-"]';

  for (const { path, host } of places) {
    test(`on ${path} opens with a still picture, then the 3D takes its place`, async ({ page }) => {
      // Hold the 3D back, as a slow connection would.
      let release = () => {};
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route("**/_next/static/chunks/**", async (route) => {
        const response = await route.fetch();
        const body = await response.text();
        if (body.includes("WebGLRenderer")) await held;
        await route.fulfill({ response, body });
      });

      await page.goto(path, { waitUntil: "commit" });
      const still = page.locator(host).locator(picture);
      await expect(still).toBeVisible();
      await still.scrollIntoViewIfNeeded(); // the 3D isn't fetched until it's close
      await expect
        .poll(() => still.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(100);
      await expect(page.locator(host).locator("canvas")).toHaveCount(0);

      release();
      await expect(page.locator(host).locator("canvas")).toBeVisible();
      await expect(still).toHaveCount(0);
    });

    test(`on ${path} keeps the picture where the browser can't do 3D`, async ({ page }) => {
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
      });
      const uncaught: string[] = [];
      page.on("pageerror", (error) => uncaught.push(error.message));
      const warned = page.waitForEvent("console", (msg) =>
        msg.text().startsWith("Meshbox model: keeping the still picture."),
      );
      await page.goto(path);
      await page.locator(host).scrollIntoViewIfNeeded();
      await warned;
      await expect(page.locator(host).locator(picture)).toBeVisible();
      await expect(page.locator(host).locator("canvas")).toHaveCount(0);
      expect(uncaught).toEqual([]);
    });
  }

  /** Counts what the page draws in 3D: read it with drawnIn(). */
  const countDraws = (page: Page) =>
    page.addInitScript(() => {
      const counted = window as unknown as { draws: number };
      counted.draws = 0;
      const draw = WebGL2RenderingContext.prototype.drawElements;
      WebGL2RenderingContext.prototype.drawElements = function (...args) {
        counted.draws++;
        return draw.apply(this, args);
      };
    });
  const draws = (page: Page) => page.evaluate(() => (window as unknown as { draws: number }).draws);
  /** How many pictures were drawn over the next while. */
  const drawnIn = async (page: Page, ms: number) => {
    const before = await draws(page);
    await page.waitForTimeout(ms);
    return (await draws(page)) - before;
  };
  const turns = (page: Page) =>
    expect.poll(() => drawnIn(page, 500), { timeout: 15_000 }).toBeGreaterThan(3);
  const still = (page: Page) => expect.poll(() => drawnIn(page, 300), { timeout: 15_000 }).toBe(0);

  test("on its own page turns while you can see it, and stops when you can't", async ({ page }) => {
    await countDraws(page);
    await page.goto("/projects/meshbox");
    await expect(page.locator("article > section:first-child canvas")).toBeVisible();
    await turns(page);

    await page.getByRole("heading", { name: "Tech specs" }).scrollIntoViewIfNeeded();
    await still(page);

    await page.evaluate(() => window.scrollTo(0, 0));
    await turns(page);
  });

  test("on the home page draws only when the pointer moves it", async ({ page }) => {
    await countDraws(page);
    await page.goto("/");
    const card = page.locator('main a[href="/projects/meshbox"]');
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("canvas")).toBeVisible();
    await still(page);
    expect(await draws(page)).toBeGreaterThan(0);

    const box = await card.boundingBox();
    if (!box) throw new Error("the card has no size");
    await page.mouse.move(box.x + 20, box.y + 20);
    await expect.poll(() => drawnIn(page, 300)).toBeGreaterThan(0);
    // It gets to where it's going, and rests there.
    await still(page);
  });

  test("comes back after the browser drops its canvas", async ({ page }) => {
    await countDraws(page);
    await page.goto("/");
    const card = page.locator('main a[href="/projects/meshbox"]');
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("canvas")).toBeVisible();
    await still(page);

    const before = await draws(page);
    await card.locator("canvas").evaluate(async (canvas: HTMLCanvasElement) => {
      const lose = canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context");
      if (!lose) throw new Error("this browser can't drop a canvas on purpose");
      lose.loseContext();
      await new Promise((resolve) => setTimeout(resolve, 200));
      lose.restoreContext();
    });
    await expect.poll(() => draws(page)).toBeGreaterThan(before);
  });

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("holds still, and draws nothing while it does", async ({ page }) => {
      await countDraws(page);
      await page.goto("/projects/meshbox");
      await expect(page.locator("article > section:first-child canvas")).toBeVisible();
      await still(page);
    });
  });
});

test("the Hikes page fetches its big map once you're near it", async ({ page }) => {
  const maps: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("hikes-topo")) maps.push(request.url());
  });
  await page.goto("/projects/hikes", { waitUntil: "networkidle" });
  expect(maps).toEqual([]);
  await page.locator("svg image").first().scrollIntoViewIfNeeded();
  await expect.poll(() => maps.length).toBeGreaterThan(0);
});

test("the power diagram's pulse stops for reduced motion", async ({ page }) => {
  await page.goto("/projects/meshbox");
  await page.getByRole("button", { name: "Talking" }).click();
  const pulse = page.locator(".mbx-sending:visible").first();
  const running = () =>
    pulse.evaluate((el) => el.getAnimations().filter((a) => a.playState === "running").length);
  await expect.poll(running).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(running).toBe(0);
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("two quick taps on a button or a link never zoom the page", async ({ page }) => {
    for (const path of ["/", ...pagePaths, ...projectPaths, ...postPaths]) {
      await page.goto(path);
      const zooms = await page
        .locator("a, button, summary, label, select")
        .evaluateAll((els) =>
          els
            .filter((el) => /auto|double-tap-zoom/.test(getComputedStyle(el).touchAction))
            .map((el) => el.outerHTML.slice(0, 120)),
        );
      expect(zooms, path).toEqual([]);
    }
  });

  test("nothing on the Meshbox page is wider than the screen, but the phones you swipe", async ({
    page,
  }) => {
    await page.goto("/projects/meshbox");
    const wider = await page.locator("main *").evaluateAll((els) =>
      els
        .filter((el) => el.checkVisibility() && el.scrollWidth > el.clientWidth + 1)
        .filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowX))
        .filter((el) => !el.querySelector("figure"))
        .map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(wider).toEqual([]);
    for (const name of [/^Block diagram/, /^Harmonics of/, /^Module temperature/]) {
      const box = await page.getByRole("img", { name }).boundingBox();
      expect(box?.x, String(name)).toBeGreaterThanOrEqual(0);
      expect(box && box.x + box.width, String(name)).toBeLessThanOrEqual(390);
    }
  });

  test("the home page doesn't fetch the 3D, which only moves for a mouse", async ({ page }) => {
    let fetched = false;
    page.on("response", async (response) => {
      if (!response.url().includes("/_next/static/chunks/")) return;
      const body = await response.text().catch(() => "");
      if (body.includes("WebGLRenderer")) fetched = true;
    });
    await page.goto("/");
    const card = page.locator('main a[href="/projects/meshbox"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await expect(card.locator('img[src*="enclosure-"]')).toBeVisible();
    expect(fetched).toBe(false);
  });

  test("the temperature chart and its figures sit above the buttons that change them", async ({
    page,
  }) => {
    await page.goto("/projects/meshbox");
    const chart = page.getByRole("img", { name: /^Module temperature/ });
    const button = page.getByRole("button", { name: "40 °C shade" });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(chart).toHaveAccessibleName("Module temperature, peak 90.1 °C");

    const top = (await button.boundingBox())?.y ?? 0;
    for (const above of [chart, page.getByText("over 70 °C", { exact: true })]) {
      const box = await above.boundingBox();
      expect(box && box.y + box.height).toBeLessThan(top);
    }
  });
});
