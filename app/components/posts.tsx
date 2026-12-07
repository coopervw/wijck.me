import { formatDate, getBlogPosts, type Post } from "app/blog/utils";
import Link from "next/link";

/** A plain index of posts: date in mono, title in the voice face. */
export function BlogPosts({ posts = getBlogPosts() }: { posts?: Post[] }) {
  if (posts.length === 0) {
    return <p className="text-neutral-500">Nothing here yet.</p>;
  }

  return (
    <ul className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group grid gap-1 py-5 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline sm:gap-6"
          >
            <time
              dateTime={post.metadata.publishedAt}
              className="font-mono text-sm text-neutral-500 tabular-nums"
            >
              {formatDate(post.metadata.publishedAt, false)}
            </time>
            <span>
              <span className="text-xl font-medium tracking-tight group-hover:underline group-hover:decoration-signal group-hover:underline-offset-4">
                {post.metadata.title}
              </span>
              <span className="mt-1 block text-neutral-500">{post.metadata.summary}</span>
            </span>
            {post.metadata.series ? (
              <span className="font-mono text-xs text-neutral-500">
                {post.metadata.series}
                {post.metadata.part ? `, part ${post.metadata.part}` : ""}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
