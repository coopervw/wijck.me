import type { Post } from "app/blog/utils";
import { baseUrl, siteName } from "app/lib/site";
import { projects } from "app/projects/data";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The posts a page's "More on this idea" lists, set per test. Everything else
// in app/blog/utils (formatDate, ...) is the real thing.
let posts: Post[] = [];
vi.mock("app/blog/utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("app/blog/utils")>()),
  getBlogPosts: () => posts,
}));

const {
  default: Page,
  generateMetadata,
  generateStaticParams,
} = await import("app/projects/[slug]/page");

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const html = async (slug: string) => renderToString((await Page(params(slug))) as ReactElement);
/** Page text with the markup stripped and entities decoded, for "does it say this". */
const text = async (slug: string) =>
  (await html(slug))
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ");

const writeUp = (slug: string, project: string, part?: number): Post => ({
  slug,
  content: "x",
  metadata: {
    title: `Write-up ${slug}`,
    publishedAt: "2026-01-02",
    summary: `Summary of ${slug}`,
    draft: false,
    project: project as Post["metadata"]["project"],
    part,
  },
});

beforeEach(() => {
  posts = [];
});

describe("generateStaticParams", () => {
  it("covers every project, once", () => {
    const params = generateStaticParams();

    expect(params.map((p) => p.slug).sort()).toEqual(projects.map((p) => p.slug).sort());
    expect(new Set(params.map((p) => p.slug)).size).toBe(projects.length);
  });
});

describe.each(projects)("the $slug page", (project) => {
  it("has metadata with its name, summary, canonical URL and own OG card", async () => {
    const meta = await generateMetadata(params(project.slug));
    const url = `${baseUrl}/projects/${project.slug}`;
    const image = `${baseUrl}/og?project=${project.slug}`;

    expect(meta.title).toBe(project.name);
    expect(meta.description).toBe(project.summary);
    expect(meta.alternates?.canonical).toBe(url);
    expect(meta.openGraph).toMatchObject({ title: project.name, url, siteName });
    expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: image })]);
    expect(meta.twitter?.images).toEqual([image]);
  });

  it("renders its tagline, summary, every feature and every spec", async () => {
    const page = await text(project.slug);

    expect(page).toContain(project.tagline);
    expect(page).toContain(project.summary.replace(/\s+/g, " "));
    for (const feature of project.features) {
      expect(page, feature.title).toContain(feature.title);
      expect(page, feature.title).toContain(feature.body);
    }
    expect(page).toContain("Tech specs");
    for (const spec of project.specs) {
      expect(page, spec.label).toContain(spec.label);
      expect(page, spec.label).toContain(spec.value);
    }
  });

  it("themes the page with its own colours", async () => {
    const page = await html(project.slug);
    const { bg, fg, ink, accent, link } = project.theme;

    expect(page).toContain(`--bg:${bg}`);
    expect(page).toContain(`--fg:${fg}`);
    expect(page).toContain(`--ink:${ink}`);
    expect(page).toContain(`--pa:${accent}`);
    // Its link colour stands in for the site's accent on this page.
    expect(page).toContain(`--accent:${link}`);
  });

  it("says Coming soon when nothing writes it up", async () => {
    const page = await text(project.slug);

    expect(page).toContain("More on this idea");
    expect(page).toContain("Coming soon.");
  });

  it("lists its write-ups in part order, and only its own", async () => {
    const other = projects.find((p) => p.slug !== project.slug);
    if (!other) throw new Error("needs a second project");
    posts = [
      writeUp("part-two", project.slug, 2),
      writeUp("not-mine", other.slug),
      writeUp("part-one", project.slug, 1),
      writeUp("unrelated", ""),
    ];
    const page = await html(project.slug);

    expect(page).not.toContain("Coming soon.");
    expect(page).toContain('href="/blog/part-one"');
    expect(page).toContain("Summary of part-two");
    expect(page.indexOf("/blog/part-one")).toBeLessThan(page.indexOf("/blog/part-two"));
    expect(page).not.toContain("not-mine");
    expect(page).not.toContain("unrelated");
  });
});

describe("an unknown project", () => {
  it("has no metadata and renders as a 404", async () => {
    expect(await generateMetadata(params("does-not-exist"))).toEqual({});
    await expect(Page(params("does-not-exist"))).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});
