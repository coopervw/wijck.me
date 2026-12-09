import type { Post } from "app/blog/utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

const posts: Post[] = [
  {
    slug: "tools-and-tricks",
    content: "x",
    metadata: {
      title: "Tools & <Tricks>",
      publishedAt: "2025-03-04",
      summary: `What's "new" & improved`,
      draft: false,
    },
  },
  {
    slug: "hello",
    content: "x",
    metadata: { title: "Hello", publishedAt: "2024-08-02", summary: "First.", draft: false },
  },
];

const getBlogPosts = vi.fn(() => posts);
vi.mock("app/blog/utils", () => ({ getBlogPosts: () => getBlogPosts() }));

const { default: sitemap } = await import("app/sitemap");
const { baseUrl } = await import("app/lib/site");
const { default: robots } = await import("app/robots");
const { buildRssFeed, escapeXml } = await import("app/rss/feed");
const { GET: rss } = await import("app/rss/route");

beforeEach(() => {
  getBlogPosts.mockClear();
});

describe("sitemap", () => {
  it("lists every page, every project and every post, all on https://wijck.me", () => {
    const entries = sitemap();

    expect(baseUrl).toBe("https://wijck.me");
    expect(entries.map((e) => e.url)).toEqual([
      "https://wijck.me",
      "https://wijck.me/blog",
      "https://wijck.me/projects",
      "https://wijck.me/now",
      "https://wijck.me/uses",
      "https://wijck.me/projects/meshbox",
      "https://wijck.me/projects/hikes",
      "https://wijck.me/projects/quotebook",
      "https://wijck.me/blog/tools-and-tricks",
      "https://wijck.me/blog/hello",
    ]);
    expect(entries.every((e) => e.url.startsWith("https://wijck.me"))).toBe(true);
    expect(entries.find((e) => e.url.endsWith("/hello"))?.lastModified).toBe("2024-08-02");
  });
});

describe("robots", () => {
  it("allows everything and points at the sitemap", () => {
    expect(robots()).toEqual({
      rules: [{ userAgent: "*", allow: "/" }],
      sitemap: "https://wijck.me/sitemap.xml",
    });
  });
});

describe("RSS feed", () => {
  it("escapes the five XML special characters", () => {
    expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;",
    );
  });

  it("escapes post titles and summaries", () => {
    const xml = buildRssFeed(posts);

    expect(xml).toContain("<title>Tools &amp; &lt;Tricks&gt;</title>");
    expect(xml).toContain("<description>What&apos;s &quot;new&quot; &amp; improved</description>");
    // Every & is the start of an entity, so the document is well formed.
    expect(xml).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);
  });

  it("includes one item per post with an absolute link, guid and RFC 822 date", () => {
    const xml = buildRssFeed(posts);

    expect(xml.match(/<item>/g)).toHaveLength(2);
    expect(xml).toContain("<link>https://wijck.me/blog/hello</link>");
    expect(xml).toContain('<guid isPermaLink="true">https://wijck.me/blog/hello</guid>');
    expect(xml).toContain("<pubDate>Fri, 02 Aug 2024 00:00:00 GMT</pubDate>");
    expect(xml.indexOf("tools-and-tricks")).toBeLessThan(xml.indexOf("/blog/hello"));
  });

  it("serves the feed as UTF-8 XML", async () => {
    const response = rss();

    expect(response.headers.get("content-type")).toBe("text/xml; charset=utf-8");
    expect(await response.text()).toMatch(/^<\?xml version="1.0" encoding="UTF-8" \?>\n<rss/);
    expect(getBlogPosts).toHaveBeenCalledOnce();
  });
});
