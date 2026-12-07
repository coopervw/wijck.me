import { formatDate, getBlogPosts, type Post } from "app/blog/utils";
import Link from "next/link";

/** A plain index of posts: date in mono, title in the voice face. */
export function BlogPosts({ posts = getBlogPosts() }: { posts?: Post[] }) {
  if (posts.length === 0) {
    return <p className="text-neutral-500 dark:text-neutral-400">Nothing here yet.</p>;
  }

  return (
    <ul className="border-t border-black/10 dark:border-white/10">
      {posts.map((post) => (
        <li key={post.slug} className="border-b border-black/10 dark:border-white/10">
          <Link
            href={`/blog/${post.slug}`}
            className="group grid gap-1 py-5 sm:grid-cols-[9.5rem_1fr_auto] sm:items-baseline sm:gap-6"
          >
            <time
              dateTime={post.metadata.publishedAt}
              className="font-mono text-sm text-neutral-500 dark:text-neutral-400 tabular-nums"
            >
              {formatDate(post.metadata.publishedAt, false)}
            </time>
            <span className="min-w-0">
              <span className="transition-interactive block text-xl font-medium tracking-tight group-hover:text-accent">
                {post.metadata.title}
              </span>
              <span className="mt-1 block text-neutral-500 dark:text-neutral-400">
                {post.metadata.summary}
              </span>
            </span>
            {post.metadata.series ? (
              <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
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
