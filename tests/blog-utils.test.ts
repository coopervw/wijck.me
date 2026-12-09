import fs from "node:fs";
import path from "node:path";
import {
  clearPostCache,
  formatDate,
  getBlogPost,
  getBlogPosts,
  InvalidPostError,
  type Post,
  parsePost,
  sortPosts,
} from "app/blog/utils";
import { projects } from "app/projects/data";
import { afterEach, describe, expect, it, vi } from "vitest";

const fixtures = path.join(import.meta.dirname, "fixtures");
const dir = path.join(fixtures, "posts");
const publicDir = path.join(fixtures, "public");

const post = (frontmatter: string, body = "Some words.") => `---\n${frontmatter}\n---\n\n${body}\n`;
const valid = 'title: "Hello"\npublishedAt: "2024-08-02"\nsummary: "A summary."';
const parse = (source: string, file = "hello-world.mdx") => parsePost(source, file, publicDir);

describe("parsePost", () => {
  it("parses frontmatter into typed metadata and strips it from the content", () => {
    const result = parse(post(`${valid}\nimage: "/images/cover.webp"`, "# Heading\n\nBody text."));

    expect(result).toEqual({
      slug: "hello-world",
      metadata: {
        title: "Hello",
        publishedAt: "2024-08-02",
        summary: "A summary.",
        image: "/images/cover.webp",
        draft: false,
      },
      content: "# Heading\n\nBody text.",
    });
  });

  it("keeps colons, apostrophes and quotes inside values", () => {
    const { metadata } = parse(
      post(`title: "Next.js: what's new"\npublishedAt: '2024-08-02'\nsummary: 'It''s "quoted"'`),
    );
    expect(metadata.title).toBe("Next.js: what's new");
    expect(metadata.summary).toBe('It\'s "quoted"');
  });

  it("accepts unquoted dates and full ISO timestamps", () => {
    expect(parse(post(valid.replace('"2024-08-02"', "2024-08-02"))).metadata.publishedAt).toBe(
      "2024-08-02",
    );
    expect(
      parse(post(valid.replace('"2024-08-02"', '"2024-08-02T09:30:00Z"'))).metadata.publishedAt,
    ).toBe("2024-08-02T09:30:00Z");
  });

  it("accepts an optional updated date, and rejects a bad one", () => {
    expect(parse(post(valid)).metadata.updated).toBeUndefined();
    expect(parse(post(`${valid}\nupdated: 2025-01-09`)).metadata.updated).toBe("2025-01-09");
    expect(() => parse(post(`${valid}\nupdated: "last week"`))).toThrow(InvalidPostError);
  });

  it("accepts https images", () => {
    const { metadata } = parse(post(`${valid}\nimage: "https://example.com/a.png"`));
    expect(metadata.image).toBe("https://example.com/a.png");
  });

  it.each([
    ["no frontmatter", "Just a body."],
    ["unparseable YAML", post("title: 'What's wrong'\npublishedAt: 2024-08-02\nsummary: x")],
    ["a missing title", post('publishedAt: "2024-08-02"\nsummary: "x"')],
    ["an empty summary", post('title: "x"\npublishedAt: "2024-08-02"\nsummary: ""')],
    ["an unknown key", post(`${valid}\ntags: [a]`)],
    ["a non-ISO date", post(valid.replace('"2024-08-02"', '"2 August 2024"'))],
    ["an impossible date", post(valid.replace('"2024-08-02"', '"2024-13-45"'))],
    ["a non-boolean draft flag", post(`${valid}\ndraft: "yes"`)],
    ["a relative image path", post(`${valid}\nimage: "images/a.png"`)],
    ["an image that doesn't exist", post(`${valid}\nimage: "/images/missing.webp"`)],
    ["an empty body", post(valid, "")],
  ])("rejects a post with %s", (_, source) => {
    expect(() => parse(source)).toThrow(InvalidPostError);
  });

  it("names the file and the problem in the error", () => {
    expect(() => parse(post('publishedAt: "2024-08-02"\nsummary: "x"'), "posts/oops.mdx")).toThrow(
      /Invalid blog post posts\/oops\.mdx:[\s\S]*title/,
    );
    expect(() => parse(post(valid, ""))).toThrow(/no content.*draft: true/);
  });

  it("rejects file names that aren't URL slugs", () => {
    expect(() => parse(post(valid), "My Post.mdx")).toThrow(/slug/);
  });

  it("lets drafts be empty and point at images that don't exist yet", () => {
    const { metadata, content } = parse(
      post(`${valid}\nimage: "/images/todo.webp"\ndraft: true`, ""),
    );
    expect(metadata.draft).toBe(true);
    expect(content).toBe("");
  });

  it("still validates a draft's frontmatter", () => {
    expect(() => parse(post('title: "x"\ndraft: true', ""))).toThrow(InvalidPostError);
  });
});

describe("getBlogPosts", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads only .mdx files, newest first", () => {
    const posts = getBlogPosts({ dir, publicDir, includeDrafts: true });
    expect(posts.map((p) => p.slug)).toEqual(["wip-draft", "newer-post", "older-post"]);
  });

  it("leaves drafts out when asked to", () => {
    const posts = getBlogPosts({ dir, publicDir, includeDrafts: false });
    expect(posts.map((p) => p.slug)).toEqual(["newer-post", "older-post"]);
  });

  it("excludes drafts by default in production only", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(getBlogPosts({ dir, publicDir }).some((p) => p.metadata.draft)).toBe(false);

    vi.stubEnv("NODE_ENV", "development");
    expect(getBlogPosts({ dir, publicDir }).some((p) => p.metadata.draft)).toBe(true);
  });

  it("finds a single post by slug", () => {
    expect(getBlogPost("older-post", { dir, publicDir })?.metadata.title).toBe("Older post");
    expect(getBlogPost("wip-draft", { dir, publicDir, includeDrafts: false })).toBeUndefined();
    expect(getBlogPost("nope", { dir, publicDir })).toBeUndefined();
  });
});

describe("sortPosts", () => {
  const make = (slug: string, publishedAt: string): Post => ({
    slug,
    content: "x",
    metadata: { title: slug, publishedAt, summary: "x", draft: false },
  });

  it("sorts newest first, breaking ties by slug, without mutating the input", () => {
    const input = [
      make("b", "2024-01-01"),
      make("c", "2025-01-01"),
      make("a", "2024-01-01"),
      make("d", "2024-01-01T12:00:00Z"),
    ];
    const snapshot = [...input];

    expect(sortPosts(input).map((p) => p.slug)).toEqual(["c", "d", "a", "b"]);
    expect(input).toEqual(snapshot);
  });
});

describe("formatDate", () => {
  const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

  it("formats the full date in Australian English", () => {
    expect(formatDate("2024-08-02")).toBe("2 August 2024");
    expect(formatDate("2024-08-02T10:00:00")).toBe("2 August 2024");
  });

  it("keeps date-only strings on the same calendar day", () => {
    expect(formatDate("2024-01-01")).toBe("1 January 2024");
  });

  it.each([
    ["the same day", "2024-08-02", at(2024, 8, 2, 23), "Today"],
    ["a future date", "2024-08-10", at(2024, 8, 2), "Today"],
    ["yesterday", "2024-08-01", at(2024, 8, 2, 0), "1d ago"],
    ["across a month boundary", "2024-01-31", at(2024, 2, 1), "1d ago"],
    ["across a year boundary", "2024-12-31", at(2025, 1, 1), "1d ago"],
    ["almost a month", "2024-01-15", at(2024, 2, 14), "30d ago"],
    ["exactly a month", "2024-01-15", at(2024, 2, 15), "1mo ago"],
    ["almost a year", "2024-03-15", at(2025, 3, 14), "11mo ago"],
    ["exactly a year", "2024-03-15", at(2025, 3, 15), "1y ago"],
    ["several years", "2022-06-01", at(2025, 5, 31), "2y ago"],
  ])("gives the relative age for %s", (_, date, now, relative) => {
    expect(formatDate(date, true, now)).toMatch(new RegExp(`\\(${relative}\\)$`));
  });

  it("omits the relative part by default", () => {
    expect(formatDate("2024-08-02", false, at(2025, 1, 1))).toBe("2 August 2024");
  });
});

describe("frontmatter project", () => {
  const slug = projects[0].slug;

  it("accepts the slug of a real project", () => {
    expect(parse(post(`${valid}\nproject: ${slug}`)).metadata.project).toBe(slug);
  });

  it("rejects a project that doesn't exist, naming the file and the options", () => {
    expect(() => parse(post(`${valid}\nproject: not-a-project`), "posts/typo.mdx")).toThrow(
      new RegExp(`Invalid blog post posts/typo\\.mdx:[\\s\\S]*project[\\s\\S]*${slug}`),
    );
  });
});

describe("getBlogPosts in production", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    clearPostCache();
  });

  it("reads and parses every post once per process, however often it is asked", () => {
    vi.stubEnv("NODE_ENV", "production");
    clearPostCache();
    const read = vi.spyOn(fs, "readFileSync");
    const files = fs.readdirSync(dir).filter((name) => name.endsWith(".mdx"));

    for (let i = 0; i < 5; i++) {
      getBlogPosts({ dir, publicDir });
      getBlogPost("older-post", { dir, publicDir });
    }

    const postReads = read.mock.calls.filter(([file]) => String(file).startsWith(dir));
    expect(postReads).toHaveLength(files.length);
    expect(getBlogPosts({ dir, publicDir }).some((p) => p.metadata.draft)).toBe(false);
  });

  it("hands back a fresh array, so a caller can't corrupt the cache", () => {
    vi.stubEnv("NODE_ENV", "production");
    clearPostCache();
    getBlogPosts({ dir, publicDir }).length = 0;
    expect(getBlogPosts({ dir, publicDir }).length).toBeGreaterThan(0);
  });

  it("re-reads on every call in development, so edits show up", () => {
    vi.stubEnv("NODE_ENV", "development");
    const read = vi.spyOn(fs, "readFileSync");
    const files = fs.readdirSync(dir).filter((name) => name.endsWith(".mdx"));

    getBlogPosts({ dir, publicDir });
    getBlogPosts({ dir, publicDir });

    const postReads = read.mock.calls.filter(([file]) => String(file).startsWith(dir));
    expect(postReads).toHaveLength(files.length * 2);
  });
});
