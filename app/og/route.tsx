import { readFile } from "node:fs/promises";
import path from "node:path";
import { OG_IMAGE_SIZE, OG_TITLE_MAX } from "app/lib/metadata";
import { SIGNATURE_PATH as SIGNATURE } from "app/lib/signature-path";
import { ACCENT, siteName, siteOwner } from "app/lib/site";
import { getProject, type OgFace } from "app/projects/data";
import { ImageResponse } from "next/og";

// Pangram Pangram faces are trial-licensed and never committed, so they're
// only here on a machine that has them. The renderer needs at least one font,
// so without them (CI, a fresh clone) the card is set in the Geist face Next
// ships with its image renderer, which the standalone build also carries.
const FONTS = [
  { name: "Montreal", file: "PPNeueMontreal-Medium.ttf", weight: 500 },
  { name: "Mono", file: "PPNeueMontrealMono-Book.ttf", weight: 400 },
  { name: "Gstaad", file: "PPNeueGstaad-Bold.ttf", weight: 700 },
  { name: "Compressed", file: "PPNeueGstaad-CompressedBold.ttf", weight: 700 },
  { name: "Kyoto", file: "PPKyoto-ExtraboldItalic.ttf", weight: 800, style: "italic" },
  { name: "Bit", file: "PPNeueBit-Bold.ttf", weight: 700 },
] as const satisfies readonly {
  name: "Montreal" | "Mono" | OgFace["family"];
  file: string;
  weight: number;
  style?: "italic";
}[];

async function loadFonts() {
  const dir = path.join(process.cwd(), "public", "fonts", "og");
  const loaded = await Promise.all(
    FONTS.map(async ({ file, name, weight, ...rest }) => {
      try {
        const data = await readFile(path.join(dir, file));
        return { name, data, weight, style: "style" in rest ? rest.style : "normal" } as const;
      } catch {
        return null;
      }
    }),
  );
  const fonts = loaded.filter((f) => f !== null);
  if (fonts.length > 0) return fonts;
  const geist = path.join(
    process.cwd(),
    "node_modules",
    "next",
    "dist",
    "compiled",
    "@vercel",
    "og",
    "Geist-Regular.ttf",
  );
  return [{ name: "Geist", data: await readFile(geist), weight: 400, style: "normal" } as const];
}

// The card for a given URL never changes between deploys, and deploys
// invalidate Cloudflare's copy, so browsers and the edge can keep it a day.
const cacheHeaders = {
  "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  // Cap the length so the endpoint can't be used to render arbitrary essays.
  const title = url.searchParams.get("title")?.slice(0, OG_TITLE_MAX);
  const project = getProject(url.searchParams.get("project") ?? "");
  const fonts = await loadFonts();
  const has = (name: string) => fonts.some((f) => f.name === name);
  const sans = has("Montreal") ? "Montreal" : "sans-serif";
  const mono = has("Mono") ? "Mono" : "monospace";

  if (project) {
    // Each project's card takes its hero's colours and the face its data names.
    const face = project.og;
    return new ImageResponse(
      <div
        style={{ background: project.theme.bg, color: project.theme.fg, fontFamily: sans }}
        tw="flex flex-col justify-between w-full h-full p-16"
      >
        <div style={{ fontFamily: mono }} tw="flex justify-between text-2xl opacity-70">
          <span>{project.year}</span>
          <span>{`${siteName}/projects`}</span>
        </div>
        <div tw="flex flex-col">
          <div
            style={{
              fontFamily: has(face.family) ? face.family : sans,
              fontStyle: face.style ?? "normal",
              fontSize: face.size,
              lineHeight: 0.85,
              letterSpacing: "-0.02em",
            }}
          >
            {project.name}
          </div>
          <div tw="mt-6 text-5xl opacity-80">{project.tagline}</div>
        </div>
      </div>,
      { ...OG_IMAGE_SIZE, fonts, headers: cacheHeaders },
    );
  }

  return new ImageResponse(
    <div
      style={{ fontFamily: sans }}
      tw="flex flex-col justify-between w-full h-full bg-white p-16"
    >
      <svg width="300" height="85" viewBox="19 186 460 130" fill="none" aria-hidden="true">
        <path
          d={SIGNATURE}
          stroke="#000"
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div tw="flex flex-col">
        <div
          style={{
            fontFamily: has("Gstaad") ? "Gstaad" : sans,
            fontSize: title && title.length > 40 ? 76 : 112,
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
          }}
          tw="flex text-black"
        >
          {title ?? siteOwner}
        </div>
        <div style={{ fontFamily: mono }} tw="flex items-center mt-8 text-3xl text-neutral-500">
          <span>{siteName}</span>
          <span style={{ background: ACCENT }} tw="ml-3 w-5 h-8" />
        </div>
      </div>
    </div>,
    { ...OG_IMAGE_SIZE, fonts, headers: cacheHeaders },
  );
}
