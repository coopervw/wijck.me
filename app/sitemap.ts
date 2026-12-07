import { getBlogPosts } from "app/blog/utils";
import { projects } from "app/projects/data";
import type { MetadataRoute } from "next";

export const baseUrl = "https://wijck.me";

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.metadata.updated ?? post.metadata.publishedAt,
  }));

  const routes = [
    "",
    "/blog",
    "/projects",
    "/now",
    "/uses",
    ...projects.map((p) => `/projects/${p.slug}`),
    // No lastModified: these pages have no honest date, and a date that is
    // always today teaches crawlers to ignore the field.
  ].map((route) => ({ url: `${baseUrl}${route}` }));

  return [...routes, ...blogs];
}
