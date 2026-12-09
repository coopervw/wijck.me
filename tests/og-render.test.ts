import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { OG_IMAGE_SIZE } from "app/lib/metadata";
import { GET } from "app/og/route";
import { projects } from "app/projects/data";
import { describe, expect, it, vi } from "vitest";

// The real renderer. The licensed Pangram Pangram faces aren't in the repo, and
// the renderer needs at least one font, so every font the route asks for is
// answered with the Geist face Next ships: the same on every machine.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs/promises")>();
  const geist = path.join(
    path.dirname(createRequire(import.meta.url).resolve("next/package.json")),
    "dist/compiled/@vercel/og/Geist-Regular.ttf",
  );
  return { ...actual, readFile: async () => readFileSync(geist) };
});

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

async function render(query: string) {
  const response = await GET(new Request(`https://wijck.me/og${query}`));
  return { response, bytes: new Uint8Array(await response.arrayBuffer()) };
}

describe("the /og route renders real images", () => {
  it.each([
    ["the site card", ""],
    ["a title card", "?title=Hello%20world"],
    ["an unknown project, as the site card", "?project=does-not-exist"],
    ...projects.map((p) => [`${p.slug}'s card`, `?project=${p.slug}`]),
  ])("%s is a 1200x630 PNG with the cache headers", async (_name, query) => {
    const { response, bytes } = await render(query);
    const view = new DataView(bytes.buffer, bytes.byteOffset);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("cache-control")).toContain("max-age=86400");
    expect([...bytes.slice(0, 8)]).toEqual(PNG_SIGNATURE);
    // The IHDR chunk follows the signature: width, then height, big-endian.
    expect(view.getUint32(16)).toBe(OG_IMAGE_SIZE.width);
    expect(view.getUint32(20)).toBe(OG_IMAGE_SIZE.height);
  });

  it("draws different images for different projects", async () => {
    const images = await Promise.all(projects.map((p) => render(`?project=${p.slug}`)));
    const distinct = new Set(images.map(({ bytes }) => Buffer.from(bytes).toString("base64")));

    expect(distinct.size).toBe(projects.length);
  });
});
