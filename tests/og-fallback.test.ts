import type { readFile as realReadFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";

// A checkout without the licensed fonts (CI, a fresh clone): every read under
// public/fonts fails, everything else is real. The card must still render.
vi.mock("node:fs/promises", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs/promises")>();
  return {
    ...actual,
    readFile: (async (file: Parameters<typeof realReadFile>[0], ...rest: unknown[]) => {
      if (String(file).includes(`${"/public/fonts/"}`)) {
        throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
      }
      return (actual.readFile as (...a: unknown[]) => unknown)(file, ...rest);
    }) as typeof realReadFile,
  };
});

const { GET } = await import("app/og/route");
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe("og route without the licensed fonts", () => {
  for (const query of ["", "?title=Hello", "?project=meshbox"]) {
    it(`renders a PNG for /og${query}`, async () => {
      const res = await GET(new Request(`https://wijck.me/og${query}`));
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/png");
      const bytes = new Uint8Array(await res.arrayBuffer());
      expect([...bytes.slice(0, 8)]).toEqual(PNG);
    });
  }
});
