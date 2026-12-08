import { type APIRequestContext, expect, type Page, test } from "@playwright/test";

const SITE = "https://wijck.me";

async function sitemapUrls(request: APIRequestContext): Promise<string[]> {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/** Local paths of every post, discovered from the sitemap. */
async function postPaths(request: APIRequestContext): Promise<string[]> {
  const paths = (await sitemapUrls(request))
    .map((url) => new URL(url).pathname)
    .filter((path) => path.startsWith("/blog/"));
  expect(paths.length).toBeGreaterThan(0);
  return paths;
}

/** Fail the test on any console error or uncaught exception on the page. */
function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

test("home page renders the intro and the blog list", async ({ page }) => {
  const errors = trackErrors(page);
  const res = await page.goto("/");

  expect(res?.status()).toBe(200);
  await expect(page).toHaveTitle("Home | Cooper van Wijck");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hi, my name");
  await expect(page.getByText("Cooper.")).toBeVisible();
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
    const intro = page.locator("h1 + div");
    await expect(intro).toHaveText("Cooper.");
    await expect(intro.locator("[data-typeit-id]")).toHaveCount(0);
  });
});

test("every post in the sitemap returns 200 and has a heading", async ({ page, request }) => {
  const errors = trackErrors(page);

  for (const path of await postPaths(request)) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), path).not.toBeEmpty();
    await expect(page.locator("article.prose"), path).not.toBeEmpty();
  }
  expect(errors).toEqual([]);
});

test("/blog lists exactly the posts in the sitemap", async ({ page, request }) => {
  const errors = trackErrors(page);
  const expected = (await postPaths(request)).sort();

  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1, name: "Blog" })).toBeVisible();
  const listed = await page
    .locator('main a[href^="/blog/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));

  expect(listed.sort()).toEqual(expected);
  expect(errors).toEqual([]);
});

test("sitemap only lists https://wijck.me URLs", async ({ request }) => {
  const urls = await sitemapUrls(request);

  expect(urls).toContain(SITE);
  expect(urls).toContain(`${SITE}/blog`);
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
  for (const path of await postPaths(request)) {
    expect(body).toContain(`<link>${SITE}${path}</link>`);
  }
});

test("unknown pages return a 404 with a proper title", async ({ page, request }) => {
  for (const path of ["/does-not-exist", "/blog/does-not-exist"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }

  await page.goto("/does-not-exist");
  await expect(page).toHaveTitle("Page not found | Cooper van Wijck");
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

test("link previews have an Open Graph image", async ({ page, request }) => {
  for (const path of ["/", "/blog", ...(await postPaths(request))]) {
    await page.goto(path);
    const image = page.locator('meta[property="og:image"]');
    await expect(image, path).toHaveAttribute("content", /^https:\/\/wijck\.me\//);
  }
});
