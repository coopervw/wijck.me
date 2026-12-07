import { getBlogPosts } from "app/blog/utils";
import { buildRssFeed } from "./feed";

// Posts only change on deploy, so render the feed once at build time.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildRssFeed(getBlogPosts()), {
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
    },
  });
}
