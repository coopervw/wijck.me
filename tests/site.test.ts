import { readFileSync } from "node:fs";
import path from "node:path";
import { ACCENT } from "app/lib/site";
import { describe, expect, it } from "vitest";

describe("site constants", () => {
  it("keeps the OG route's ACCENT equal to the light --accent in global.css", () => {
    const css = readFileSync(path.join(import.meta.dirname, "..", "app", "global.css"), "utf8");
    // The first --accent declaration is the light one; the dark override sits in a media query.
    const match = css.match(/--accent:\s*(#[0-9a-fA-F]{3,8})\s*;/);
    expect(match, "no --accent in app/global.css").not.toBeNull();
    expect(match?.[1].toLowerCase()).toBe(ACCENT.toLowerCase());
  });
});
