import { OG_IMAGE_SIZE, OG_TITLE_MAX } from "app/lib/metadata";
import { ACCENT, siteName, siteOwner } from "app/lib/site";
import { projects } from "app/projects/data";
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// What the route hands to next/og: the element tree and the options. Rendering
// it to a PNG is covered in og-render.test.ts; here the tree is the subject, so
// which face, size and colours it picked can be read straight off it.
type Call = { element: ReactElement; options: Record<string, unknown> };
const calls = vi.hoisted(() => [] as Call[]);

vi.mock("next/og", () => ({
  ImageResponse: class extends Response {
    constructor(element: ReactElement, options: { headers?: Record<string, string> }) {
      super("png", { headers: options.headers });
      calls.push({ element, options });
    }
  },
}));

// Every font file "exists", so the route uses the faces it asks for rather than
// the fallback it uses on a checkout without the licensed fonts.
vi.mock("node:fs/promises", () => ({ readFile: async () => Buffer.from("font") }));

const { GET } = await import("app/og/route");

type Props = { style?: Record<string, string | number>; tw?: string; children?: ReactNode };

function elementsOf(node: ReactNode): ReactElement<Props>[] {
  if (Array.isArray(node)) return node.flatMap(elementsOf);
  if (typeof node !== "object" || node === null || !("props" in node)) return [];
  const element = node as ReactElement<Props>;
  return [element, ...elementsOf(element.props.children)];
}

const textOf = (node: ReactNode): string =>
  Array.isArray(node)
    ? node.map(textOf).join("")
    : typeof node === "string" || typeof node === "number"
      ? String(node)
      : "";

/** The element whose direct text is `text`. */
function withText(root: ReactElement, text: string): ReactElement<Props> {
  const found = elementsOf(root).find((el) => textOf(el.props.children) === text);
  if (!found) throw new Error(`no element with the text ${JSON.stringify(text)}`);
  return found;
}

async function card(query: string) {
  const response = await GET(new Request(`https://wijck.me/og${query}`));
  const call = calls.at(-1);
  if (!call) throw new Error("the route did not render an image");
  return { response, ...call };
}

beforeEach(() => {
  calls.length = 0;
});

describe("the /og route, for a project", () => {
  it.each(projects)(
    "$slug's card uses its own og face, size and theme colours",
    async (project) => {
      const { element, options } = await card(`?project=${project.slug}`);
      const root = element.props as Props;
      const name = withText(element, project.name);

      expect(root.style).toMatchObject({ background: project.theme.bg, color: project.theme.fg });
      expect(name.props.style).toMatchObject({
        fontFamily: project.og.family,
        fontSize: project.og.size,
        fontStyle: project.og.style ?? "normal",
      });
      expect(withText(element, project.tagline)).toBeDefined();
      expect(withText(element, project.year)).toBeDefined();
      expect(options).toMatchObject(OG_IMAGE_SIZE);
    },
  );

  it("gives different projects different faces or sizes", () => {
    const looks = projects.map((p) => `${p.og.family}/${p.og.style}/${p.og.size}`);
    expect(new Set(looks).size).toBe(projects.length);
  });

  it("takes the project over a title when both are given", async () => {
    const [project] = projects;
    const { element } = await card(`?project=${project.slug}&title=Ignored`);

    expect(withText(element, project.name)).toBeDefined();
    expect(() => withText(element, "Ignored")).toThrow();
  });

  it("falls back to the plain site card for an unknown project", async () => {
    const { element } = await card("?project=does-not-exist");

    expect(withText(element, siteOwner)).toBeDefined();
    for (const project of projects) {
      expect(() => withText(element, project.name)).toThrow();
    }
  });
});

describe("the /og route, for a title or nothing", () => {
  it("renders the site owner's name with no parameters", async () => {
    const { element } = await card("");

    expect(withText(element, siteOwner).props.style).toMatchObject({ fontFamily: "Gstaad" });
    expect(withText(element, siteName)).toBeDefined();
  });

  it("renders the title it is given, in the display face", async () => {
    const { element } = await card(`?title=${encodeURIComponent("Hello & welcome")}`);
    const title = withText(element, "Hello & welcome");

    expect(title.props.style).toMatchObject({ fontFamily: "Gstaad", fontSize: 112 });
  });

  it("sets a long title smaller", async () => {
    const long = "A".repeat(41);
    const { element } = await card(`?title=${long}`);

    expect(withText(element, long).props.style).toMatchObject({ fontSize: 76 });
    // 40 characters still fit at the full size.
    const edge = await card(`?title=${"A".repeat(40)}`);
    expect(withText(edge.element, "A".repeat(40)).props.style).toMatchObject({ fontSize: 112 });
  });

  it("cuts a title at OG_TITLE_MAX so the endpoint can't render an essay", async () => {
    const { element } = await card(`?title=${"B".repeat(OG_TITLE_MAX + 50)}`);

    expect(withText(element, "B".repeat(OG_TITLE_MAX))).toBeDefined();
    expect(() => withText(element, "B".repeat(OG_TITLE_MAX + 1))).toThrow();
  });

  it("draws the site's accent as the cursor block", async () => {
    const { element } = await card("");
    const blocks = elementsOf(element).filter((el) => el.props.style?.background === ACCENT);

    expect(blocks).toHaveLength(1);
  });
});

describe("the /og route's response", () => {
  it("is cached for a day by browsers and the edge", async () => {
    for (const query of ["", "?title=x", `?project=${projects[0].slug}`]) {
      const { response } = await card(query);
      expect(response.headers.get("cache-control"), query).toBe(
        "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      );
    }
  });

  it("passes the card size and the fonts it loaded to the renderer", async () => {
    const { options } = await card("");
    const fonts = options.fonts as { name: string; weight: number; style: string }[];

    expect(options).toMatchObject(OG_IMAGE_SIZE);
    expect(fonts.map((f) => f.name).sort()).toEqual(
      ["Bit", "Compressed", "Gstaad", "Kyoto", "Mono", "Montreal"].sort(),
    );
    expect(fonts.find((f) => f.name === "Kyoto")).toMatchObject({ weight: 800, style: "italic" });
  });
});
