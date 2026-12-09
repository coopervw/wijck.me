import fs from "node:fs";
import path from "node:path";
import { projects } from "app/projects/data";
import { getFrontmatter } from "next-mdx-remote-client/utils";
import { z } from "zod";
import { calendarDay, type Day, isTimestamp, parseDate } from "./dates";

export const POSTS_DIR = path.join(process.cwd(), "app", "blog", "posts");
const PUBLIC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");

const isoDate = z.preprocess(
  // YAML 1.1 parsers turn an unquoted 2024-08-02 into a Date; accept both.
  (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
  z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/,
      "must be an ISO date like 2024-08-02",
    )
    .refine((value) => !Number.isNaN(parseDate(value).getTime()), "is not a real date"),
);

export const metadataSchema = z.strictObject({
  title: z.string().trim().min(1),
  publishedAt: isoDate,
  /** When the post last changed in a way worth telling readers; defaults to publishedAt. */
  updated: isoDate.optional(),
  summary: z.string().trim().min(1),
  image: z
    .string()
    .regex(/^(\/|https:\/\/)/, "must be a /public path or an https URL")
    .optional(),
  draft: z.boolean().default(false),
  /** Slug of the project this post writes up, shown on its product page. */
  project: z
    .string()
    // Checked lazily, at parse time, so a cycle between this module and the
    // project data can never see an unfinished `projects`.
    .superRefine((slug, ctx) => {
      if (!projects.some((project) => project.slug === slug)) {
        ctx.addIssue({
          code: "custom",
          message: `is not a project. Use one of: ${projects.map((project) => project.slug).join(", ")}`,
        });
      }
    })
    .optional(),
  /** Posts in a series share a name and are ordered by part. */
  series: z.string().optional(),
  part: z.number().int().positive().optional(),
});

export type Metadata = z.infer<typeof metadataSchema>;

export type Post = {
  slug: string;
  metadata: Metadata;
  content: string;
};

export class InvalidPostError extends Error {
  constructor(file: string, problem: string) {
    super(`Invalid blog post ${file}: ${problem}`);
    this.name = "InvalidPostError";
  }
}

/**
 * Parse and validate one post. Throws InvalidPostError when the frontmatter is
 * missing, unparseable or the wrong shape, or when a published post has no body
 * or points at an image that doesn't exist, so the build fails loudly.
 */
export function parsePost(source: string, file: string, publicDir = PUBLIC_DIR): Post {
  const slug = path.basename(file, path.extname(file));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new InvalidPostError(file, "file name must be a lowercase-kebab-case slug");
  }
  if (!/^---\r?\n/.test(source)) {
    throw new InvalidPostError(file, "missing frontmatter (the file must start with ---)");
  }

  let frontmatter: unknown;
  let content: string;
  try {
    const parsed = getFrontmatter(source);
    frontmatter = parsed.frontmatter;
    content = parsed.strippedSource.trim();
  } catch (error) {
    throw new InvalidPostError(file, `frontmatter is not valid YAML: ${(error as Error).message}`);
  }

  const result = metadataSchema.safeParse(frontmatter);
  if (!result.success) {
    throw new InvalidPostError(file, `\n${z.prettifyError(result.error)}`);
  }
  const metadata = result.data;

  // Drafts are work in progress, so only published posts must be complete.
  if (!metadata.draft) {
    if (content === "") {
      throw new InvalidPostError(
        file,
        "post has no content. Add `draft: true` to keep it unpublished",
      );
    }
    const localImage =
      metadata.image?.startsWith("/") &&
      path.join(/*turbopackIgnore: true*/ publicDir, metadata.image);
    if (localImage && !fs.existsSync(/*turbopackIgnore: true*/ localImage)) {
      throw new InvalidPostError(file, `image ${metadata.image} does not exist in public/`);
    }
  }

  return { slug, metadata, content };
}

/** Newest first. Returns a new array. */
export function sortPosts(posts: readonly Post[]): Post[] {
  return [...posts].sort(
    (a, b) =>
      parseDate(b.metadata.publishedAt).getTime() - parseDate(a.metadata.publishedAt).getTime() ||
      a.slug.localeCompare(b.slug),
  );
}

type GetBlogPostsOptions = {
  dir?: string;
  publicDir?: string;
  /** Drafts show in `next dev` and tests, never in a production build. */
  includeDrafts?: boolean;
};

/**
 * Production reads and parses the posts once per process: they only change on
 * deploy. Development re-reads every call so edits and new posts show up
 * without a restart.
 */
const postCache = new Map<string, readonly Post[]>();

/** Forget the production cache. Only tests need this. */
export function clearPostCache(): void {
  postCache.clear();
}

function readPosts(dir: string, publicDir: string): readonly Post[] {
  // The posts directory is shipped via outputFileTracingIncludes in next.config.ts,
  // so these reads are excluded from Turbopack's (whole-project) tracing.
  return fs
    .readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((name) => path.extname(name) === ".mdx")
    .map((name) => {
      const file = path.join(/*turbopackIgnore: true*/ dir, name);
      return parsePost(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf-8"), file, publicDir);
    });
}

/** Every post in the posts directory, validated and sorted newest first. */
export function getBlogPosts({
  dir = POSTS_DIR,
  publicDir = PUBLIC_DIR,
  includeDrafts = process.env.NODE_ENV !== "production",
}: GetBlogPostsOptions = {}): Post[] {
  const key = JSON.stringify([dir, publicDir]);
  const production = process.env.NODE_ENV === "production";
  let all = production ? postCache.get(key) : undefined;
  if (!all) {
    all = readPosts(dir, publicDir);
    if (production) {
      postCache.set(key, all);
    }
  }

  return sortPosts(all.filter((post) => includeDrafts || !post.metadata.draft));
}

export function getBlogPost(slug: string, options?: GetBlogPostsOptions): Post | undefined {
  return getBlogPosts(options).find((post) => post.slug === slug);
}

/** Whole calendar days/months/years between two dates, ignoring time of day. */
function relativeDate(target: Day, now: Date): string {
  const dayNumber = (d: Day) => Date.UTC(d.year, d.month, d.date) / 86_400_000;
  const today: Day = { year: now.getFullYear(), month: now.getMonth(), date: now.getDate() };
  const days = dayNumber(today) - dayNumber(target);
  if (days <= 0) {
    return "Today";
  }

  const months =
    (today.year - target.year) * 12 +
    (today.month - target.month) -
    (today.date < target.date ? 1 : 0);
  const years = Math.floor(months / 12);

  if (years > 0) {
    return `${years}y ago`;
  }
  if (months > 0) {
    return `${months}mo ago`;
  }
  return `${days}d ago`;
}

export function formatDate(date: string, includeRelative = false, now = new Date()): string {
  const fullDate = parseDate(date).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    // A date-only string names a calendar day, which must not shift with the viewer's zone.
    timeZone: isTimestamp(date) ? undefined : "UTC",
  });

  if (!includeRelative) {
    return fullDate;
  }

  return `${fullDate} (${relativeDate(calendarDay(date), now)})`;
}
