import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { cardRegistry } from "app/projects/card-registry";
import { projects } from "app/projects/data";
import { registry } from "app/projects/registry";
import { paletteClasses } from "app/projects/showcase/app-tokens";
import { describe, expect, it } from "vitest";

const OG_FAMILIES = ["Gstaad", "Compressed", "Kyoto", "Bit"];

describe("project registry", () => {
  it("has at least one project, with unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(slugs.length).toBeGreaterThan(0);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("registers exactly the projects in the data, no more", () => {
    const slugs = projects.map((p) => p.slug).sort();
    expect(Object.keys(registry).sort()).toEqual(slugs);
    expect(Object.keys(cardRegistry).sort()).toEqual(slugs);
  });

  it.each(projects.map((p) => p.slug))("%s has a hero and card art", (slug) => {
    const entry = registry[slug];
    expect(typeof entry.hero).toBe("function");
    // At least one of the card's two kinds of art.
    const card = cardRegistry[slug];
    expect(typeof (card.art ?? card.figure)).toBe("function");
    // The showcase is the one optional piece: absent, or a component.
    expect(["undefined", "function"]).toContain(typeof entry.showcase);
  });

  it.each(projects)("$slug has an OG face", ({ og }) => {
    expect(OG_FAMILIES).toContain(og.family);
    expect(og.size).toBeGreaterThan(0);
    expect([undefined, "italic"]).toContain(og.style);
  });
});

describe("app palette classes", () => {
  // Tailwind only emits classes it finds as literals in scanned files, and the
  // palettes are built from tokens, so global.css has it scan this list.
  const file = path.join(
    import.meta.dirname,
    "..",
    "app",
    "projects",
    "showcase",
    "app-ui-classes.txt",
  );
  const expected = `${paletteClasses.join("\n")}\n`;

  it("are all listed where Tailwind scans (UPDATE_SAFELIST=1 rewrites the list)", () => {
    if (process.env.UPDATE_SAFELIST) writeFileSync(file, expected);
    expect(readFileSync(file, "utf8")).toBe(expected);
  });

  it("are Tailwind arbitrary-property classes", () => {
    for (const cls of paletteClasses) expect(cls).toMatch(/^(dark:)?\[--ui-[a-z0-9-]+:[^\]\s]+\]$/);
  });
});
