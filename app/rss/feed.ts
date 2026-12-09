import type { Post } from "app/blog/utils";
import { baseUrl, siteOwner } from "app/lib/site";

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);
}

function publishedDate(publishedAt: string): Date {
  return new Date(publishedAt.includes("T") ? publishedAt : `${publishedAt}T00:00:00Z`);
}

/** RSS 2.0 feed for the given posts, in the order given. */
export function buildRssFeed(posts: readonly Post[]): string {
  const items = posts
    .map((post) => {
      const url = `${baseUrl}/blog/${post.slug}`;
      return `    <item>
      <title>${escapeXml(post.metadata.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.metadata.summary)}</description>
      <pubDate>${publishedDate(post.metadata.publishedAt).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteOwner}</title>
    <link>${baseUrl}</link>
    <description>Writing by ${siteOwner} on AI, engineering, law and the things I build.</description>
    <language>en-au</language>
    <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}
