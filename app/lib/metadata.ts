import { baseUrl } from "app/sitemap";
import type { Metadata } from "next";

export const siteOwner = "Cooper van Wijck";
export const jobTitle = "AI Engineering Team Lead";

/** One id for the person, so every page's structured data points at the same Cooper. */
export const personId = `${baseUrl}/#person`;

/** The Person and WebSite graph for the home page: who this is, and where else they are. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: siteOwner,
      url: baseUrl,
      image: `${baseUrl}/apple-icon.png`,
      jobTitle,
      worksFor: { "@type": "Organization", name: "HUB24", url: "https://hub24.com.au" },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "UNSW Sydney",
        url: "https://www.unsw.edu.au",
      },
      knowsAbout: ["Artificial intelligence", "Software engineering", "Law"],
      sameAs: ["https://www.linkedin.com/in/cooper-van-wijck/", "https://github.com/coopervw"],
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      name: "wijck.me",
      url: baseUrl,
      inLanguage: "en-AU",
      author: { "@id": personId },
      publisher: { "@id": personId },
    },
  ],
};

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/** Longest title the /og route will render; anything longer is cut short. */
export const OG_TITLE_MAX = 120;

/**
 * Absolute URL of the generated link-preview image. With a title it renders
 * that title; with a project slug it renders that project in its colours.
 */
export function ogImageUrl(title?: string, project?: string): string {
  const params = new URLSearchParams();
  if (title) params.set("title", title);
  if (project) params.set("project", project);
  const query = params.toString();
  return `${baseUrl}/og${query ? `?${query}` : ""}`;
}

/** Absolute URL for a post's image: its own cover if it has one, else a generated card. */
export function postImageUrl(post: { metadata: { title: string; image?: string } }): string {
  const { image, title } = post.metadata;
  if (!image) {
    return ogImageUrl(title);
  }
  return image.startsWith("/") ? `${baseUrl}${image}` : image;
}

/**
 * The full set of tags Messages, Slack and the rest read for a rich preview
 * (Apple TN3156): its own og:title, og:url and a 1200×630 og:image. A page
 * that sets only `title` would otherwise inherit the home page's preview.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = ogImageUrl(title),
  absoluteTitle = false,
}: {
  title: string;
  /** Use the title as is, without the site's " | Cooper van Wijck" suffix. */
  absoluteTitle?: boolean;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `${baseUrl}${path}` },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${path}`,
      siteName: "wijck.me",
      locale: "en_AU",
      type: "website",
      images: [{ url: image, ...OG_IMAGE_SIZE, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
