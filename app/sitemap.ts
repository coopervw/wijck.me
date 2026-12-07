import { getBlogPosts } from "app/blog/utils";
import { projects } from "app/projects/data";
import type { MetadataRoute } from "next";

export const baseUrl = "https://wijck.me";

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }));

  const routes = [
    "",
    "/blog",
    "/projects",
    "/now",
    "/uses",
    ...projects.map((p) => `/projects/${p.slug}`),
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  return [...routes, ...blogs];
}
