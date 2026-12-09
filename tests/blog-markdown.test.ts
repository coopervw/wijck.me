import path from "node:path";
import { MarkdownImage } from "app/components/mdx";
import { imageSize, publicImageSize } from "app/lib/image-size";
import type { MDXRemoteProps } from "next-mdx-remote-client/rsc";
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

const publicDir = path.join(process.cwd(), "public");
const render = (props: Parameters<typeof MarkdownImage>[0]) =>
  renderToString(createElement(MarkdownImage, props));

describe("publicImageSize", () => {
  it.each([
    ["/images/ws_gradient.png", 320, 400],
    ["/images/ws_gradient.webp", 320, 400],
    ["/images/homelab.jpg", 2400, 1260],
    ["/images/hikes-topo.webp", 2304, 1792],
  ])("reads the real size of %s", (src, width, height) => {
    expect(publicImageSize(src, publicDir)).toEqual({ width, height });
  });

  it("ignores a query string and fragment", () => {
    expect(publicImageSize("/images/ws_gradient.png?v=2#x", publicDir)).toEqual({
      width: 320,
      height: 400,
    });
  });

  it("measures SVGs by width and height, or by viewBox", () => {
    const svg = (attrs: string) => Buffer.from(`<svg xmlns="x" ${attrs}>${" ".repeat(40)}</svg>`);
    expect(imageSize(svg('width="120" height="60"'))).toEqual({ width: 120, height: 60 });
    expect(imageSize(svg('viewBox="0 0 24 12"'))).toEqual({ width: 24, height: 12 });
  });

  it("gives up on missing files, non-images and paths that escape public/", () => {
    expect(publicImageSize("/images/missing.png", publicDir)).toBeUndefined();
    expect(publicImageSize("/../package.json", publicDir)).toBeUndefined();
    expect(publicImageSize("/%2e%2e/package.json", publicDir)).toBeUndefined();
    expect(publicImageSize("/images/%E0%A4%A", publicDir)).toBeUndefined();
  });
});

describe("markdown images", () => {
  it("sends a local image through next/image with its real size", () => {
    const html = render({ src: "/images/ws_gradient.png", alt: "A gradient" });
    expect(html).toContain('width="320"');
    expect(html).toContain('height="400"');
    expect(html).toContain('alt="A gradient"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("/_next/image?url=%2Fimages%2Fws_gradient.png");
    expect(html).toContain("srcSet=");
  });

  it("leaves a remote image as a lazy <img> with its alt", () => {
    const html = render({ src: "https://example.com/a.png", alt: "Remote" });
    expect(html).toContain('src="https://example.com/a.png"');
    expect(html).toContain('alt="Remote"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
    expect(html).not.toContain("/_next/image");
  });

  it("does not crash without alt, and treats //host paths as remote", () => {
    expect(render({ src: "/images/ws_gradient.png" })).toContain('alt=""');
    expect(render({ src: "//example.com/a.png" })).toContain('loading="lazy"');
    expect(render({ src: "//example.com/a.png" })).not.toContain("/_next/image");
  });

  it("falls back to a plain lazy <img> for a local file it can't measure", () => {
    const html = render({ src: "/images/missing.png", alt: "Gone" });
    expect(html).toContain('src="/images/missing.png"');
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain("/_next/image");
  });
});

describe("a post's markdown through the MDX pipeline", () => {
  it("renders markdown images with dimensions, local and remote", async () => {
    const { CustomMDX } = await import("app/components/mdx");
    const source = [
      "Intro.",
      "",
      "![Local one](/images/ws_gradient.webp)",
      "",
      "![Remote one](https://example.com/b.png)",
      "",
      "![](/images/homelab.jpg)",
    ].join("\n");
    // CustomMDX is an element of MDXRemote, an async server component: run it
    // to get plain elements that renderToString can handle.
    const root = CustomMDX({ source }) as ReactElement<MDXRemoteProps>;
    const element = await (root.type as (props: MDXRemoteProps) => Promise<ReactNode>)(root.props);
    const html = renderToString(element as ReactElement);

    expect(html).toMatch(/<img[^>]*alt="Local one"[^>]*width="320"[^>]*height="400"/);
    expect(html).toContain("/_next/image?url=%2Fimages%2Fws_gradient.webp");
    expect(html).toMatch(/<img[^>]*src="https:\/\/example.com\/b.png"[^>]*loading="lazy"/);
    expect(html).toMatch(/<img[^>]*alt=""[^>]*width="2400"[^>]*height="1260"/);
  });
});
