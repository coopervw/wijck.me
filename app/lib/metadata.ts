import { baseUrl } from "app/sitemap";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/** Longest title the /og route will render; anything longer is cut short. */
export const OG_TITLE_MAX = 120;

/** Absolute URL of the generated link-preview image, optionally for a title. */
export function ogImageUrl(title?: string): string {
  return title ? `${baseUrl}/og?title=${encodeURIComponent(title)}` : `${baseUrl}/og`;
}

/** Absolute URL for a post's image: its own cover if it has one, else a generated card. */
export function postImageUrl(post: { metadata: { title: string; image?: string } }): string {
  const { image, title } = post.metadata;
  if (!image) {
    return ogImageUrl(title);
  }
  return image.startsWith("/") ? `${baseUrl}${image}` : image;
}
