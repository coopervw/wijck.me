import { CustomMDX, slugify } from "app/components/mdx";
import type { MDXRemoteProps } from "next-mdx-remote-client/rsc";
import type { ReactElement, ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

/** Run a post's markdown through the real MDX pipeline to HTML. */
async function mdx(source: string): Promise<string> {
  // CustomMDX is an element of MDXRemote, an async server component: run it
  // to get plain elements that renderToString can handle.
  const root = CustomMDX({ source }) as ReactElement<MDXRemoteProps>;
  const element = await (root.type as (props: MDXRemoteProps) => Promise<ReactNode>)(root.props);
  return renderToString(element as ReactElement);
}

/** The attributes of the first tag matching `pattern`, as an object. */
function attrsOf(html: string, pattern: RegExp): Record<string, string> {
  const tag = html.match(pattern)?.[0];
  if (!tag) throw new Error(`no ${pattern} in ${html}`);
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
}

describe("slugify", () => {
  it.each([
    ["Hello World", "hello-world"],
    ["  padded  ", "padded"],
    ["Many   spaces\there", "many-spaces-here"],
    ["Tools & tricks", "tools-and-tricks"],
    ["R&D", "r-and-d"],
    ["What's new? (v2.0)", "whats-new-v20"],
    ["a -- b", "a-b"],
    ["already-kebab_case", "already-kebab_case"],
    ["Café", "caf"],
    ["日本語", ""],
    ["", ""],
    ["!!!", ""],
    ["UPPER", "upper"],
    ["Step 1: Install", "step-1-install"],
  ])("slugifies %j to %j", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it("only ever produces word characters and hyphens", () => {
    expect(slugify("A weird, *very* [odd] <title> / with | symbols")).toMatch(/^[\w-]*$/);
  });
});

describe("headings", () => {
  it("get a slug id and a hover anchor linking to it, at every level", async () => {
    const html = await mdx("# One\n\n## Two & Three\n\n### Four\n\n#### Five\n\n##### Six\n");

    for (const [tag, text, id] of [
      ["h1", "One", "one"],
      ["h2", "Two &amp; Three", "two-and-three"],
      ["h3", "Four", "four"],
      ["h4", "Five", "five"],
    ]) {
      expect(html, tag).toContain(
        `<${tag} id="${id}"><a href="#${id}" class="anchor"></a>${text}</${tag}>`,
      );
    }
    expect(html).toMatch(/<h5 id="six">/);
  });

  it("slugs the text of a heading that contains inline code or emphasis", async () => {
    const html = await mdx("## Using `next/image` in *posts*\n");

    expect(html).toContain('id="using-nextimage-in-posts"');
    expect(html).toContain('href="#using-nextimage-in-posts"');
  });
});

describe("code", () => {
  it("highlights a code block, escaping the source", async () => {
    const html = await mdx("```ts\nconst answer = 42; // <b>\n```\n");

    expect(html).toContain('<code class="language-ts">');
    // sugar-high wraps tokens in coloured spans and escapes the markup in the source.
    expect(html).toContain('style="color:var(--sh-keyword)">const</span>');
    expect(html).toContain('style="color:var(--sh-class)">42</span>');
    expect(html).toContain("&lt;b&gt;");
    expect(html).not.toContain("<b>");
  });

  it("highlights inline code too", async () => {
    const html = await mdx("Call `return 1` here.\n");

    expect(html).toMatch(
      /<code><span class="sh__line">.*style="color:var\(--sh-keyword\)">return<\/span>/,
    );
  });
});

describe("links", () => {
  it("renders an internal link as a same-tab link with no external attributes", async () => {
    const html = await mdx("[Projects](/projects)\n");
    const attrs = attrsOf(html, /<a [^>]*href="\/projects"[^>]*>/);

    expect(attrs.href).toBe("/projects");
    expect(attrs.target).toBeUndefined();
    expect(attrs.rel).toBeUndefined();
  });

  it("renders an in-page anchor as a plain same-tab link", async () => {
    const html = await mdx("[Down](#details)\n");
    const attrs = attrsOf(html, /<a [^>]*href="#details"[^>]*>/);

    expect(attrs.target).toBeUndefined();
    expect(attrs.rel).toBeUndefined();
  });

  it("opens an external link in a new tab with noopener noreferrer", async () => {
    const html = await mdx("[Example](https://example.com/a?b=1)\n");
    const attrs = attrsOf(html, /<a [^>]*href="https:\/\/example\.com\/a\?b=1"[^>]*>/);

    expect(attrs.target).toBe("_blank");
    expect(attrs.rel).toBe("noopener noreferrer");
  });

  it("treats a protocol-relative link as external", async () => {
    const html = await mdx("[Elsewhere](//example.com/x)\n");
    const attrs = attrsOf(html, /<a [^>]*href="\/\/example\.com\/x"[^>]*>/);

    expect(attrs.target).toBe("_blank");
    expect(attrs.rel).toBe("noopener noreferrer");
  });
});

describe("markdown images", () => {
  it("maps a markdown image to the sized image or a lazy img", async () => {
    const html = await mdx(
      "![Local](/images/ws_gradient.png)\n\n![Remote](https://example.com/r.png)\n",
    );

    expect(html).toMatch(/<img[^>]*alt="Local"[^>]*width="320"[^>]*height="400"/);
    expect(html).toMatch(/<img src="https:\/\/example.com\/r.png" alt="Remote" loading="lazy"/);
  });
});
