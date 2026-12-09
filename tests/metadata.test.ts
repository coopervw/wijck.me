import {
  OG_IMAGE_SIZE,
  ogImageUrl,
  pageMetadata,
  personId,
  postImageUrl,
  siteGraph,
} from "app/lib/metadata";
import { baseUrl, employer, jobTitle, profiles, siteName, siteOwner } from "app/lib/site";
import { describe, expect, it } from "vitest";

const post = (title: string, image?: string) => ({ metadata: { title, image } });

describe("ogImageUrl", () => {
  it("is the bare /og route with no arguments", () => {
    expect(ogImageUrl()).toBe(`${baseUrl}/og`);
    expect(ogImageUrl("", "")).toBe(`${baseUrl}/og`);
  });

  it("encodes the title as a query parameter", () => {
    const url = new URL(ogImageUrl("Tools & <Tricks>: 100% café?"));

    expect(url.origin + url.pathname).toBe(`${baseUrl}/og`);
    expect(url.searchParams.get("title")).toBe("Tools & <Tricks>: 100% café?");
    expect(ogImageUrl("a b&c")).toBe(`${baseUrl}/og?title=a+b%26c`);
    expect(ogImageUrl("a b&c")).not.toContain(" ");
  });

  it("adds the project, after the title if there is one", () => {
    expect(ogImageUrl(undefined, "hikes")).toBe(`${baseUrl}/og?project=hikes`);
    expect(ogImageUrl("T", "hikes")).toBe(`${baseUrl}/og?title=T&project=hikes`);
  });

  it("is always absolute, on the site's own address", () => {
    expect(ogImageUrl("x").startsWith(`${baseUrl}/`)).toBe(true);
  });
});

describe("postImageUrl", () => {
  it("makes a generated card from the title when the post has no cover", () => {
    expect(postImageUrl(post("Hello there"))).toBe(ogImageUrl("Hello there"));
  });

  it("makes a post's own /public cover absolute", () => {
    expect(postImageUrl(post("T", "/images/homelab.jpg"))).toBe(`${baseUrl}/images/homelab.jpg`);
  });

  it("leaves an https cover as it is", () => {
    expect(postImageUrl(post("T", "https://example.com/c.png"))).toBe("https://example.com/c.png");
  });
});

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "Blog", description: "All the posts.", path: "/blog" });

  it("sets the canonical URL from the site address and the path", () => {
    expect(meta.alternates?.canonical).toBe(`${baseUrl}/blog`);
    expect(pageMetadata({ title: "T", description: "d", path: "/" }).alternates?.canonical).toBe(
      `${baseUrl}/`,
    );
  });

  it("leaves the title to the layout's template unless asked for it as is", () => {
    expect(meta.title).toBe("Blog");
    expect(
      pageMetadata({ title: "Home", description: "d", path: "/", absoluteTitle: true }).title,
    ).toEqual({ absolute: "Home" });
  });

  it("carries the description to the page, Open Graph and Twitter", () => {
    expect(meta.description).toBe("All the posts.");
    expect(meta.openGraph?.description).toBe("All the posts.");
    expect(meta.twitter?.description).toBe("All the posts.");
  });

  it("gives Open Graph its own title, url, site name and locale", () => {
    expect(meta.openGraph).toMatchObject({
      title: "Blog",
      url: `${baseUrl}/blog`,
      siteName,
      locale: "en_AU",
      type: "website",
    });
  });

  it("points Open Graph and Twitter at a 1200x630 image generated from the title", () => {
    const image = ogImageUrl("Blog");

    expect(meta.openGraph?.images).toEqual([{ url: image, ...OG_IMAGE_SIZE, alt: "Blog" }]);
    expect(OG_IMAGE_SIZE).toEqual({ width: 1200, height: 630 });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Blog",
      images: [image],
    });
  });

  it("uses a given image in both places, and keeps the title as the alt", () => {
    const image = ogImageUrl(undefined, "hikes");
    const custom = pageMetadata({
      title: "Hikes",
      description: "d",
      path: "/projects/hikes",
      image,
    });

    expect(custom.openGraph?.images).toEqual([{ url: image, ...OG_IMAGE_SIZE, alt: "Hikes" }]);
    expect(custom.twitter?.images).toEqual([image]);
  });
});

describe("siteGraph", () => {
  const [person, website] = siteGraph["@graph"];

  it("describes the owner, with the job, employer and profiles from site.ts", () => {
    expect(person).toMatchObject({
      "@type": "Person",
      "@id": personId,
      name: siteOwner,
      url: baseUrl,
      jobTitle,
      worksFor: { name: employer.name, url: employer.url },
      sameAs: [profiles.linkedin, profiles.github],
    });
    expect(personId).toBe(`${baseUrl}/#person`);
  });

  it("ties the website to the same person", () => {
    expect(website).toMatchObject({
      "@type": "WebSite",
      name: siteName,
      url: baseUrl,
      author: { "@id": personId },
      publisher: { "@id": personId },
    });
  });
});
