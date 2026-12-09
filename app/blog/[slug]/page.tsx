import { formatDate, getBlogPost, getBlogPosts } from "app/blog/utils";
import { JsonLd } from "app/components/json-ld";
import { CustomMDX } from "app/components/mdx";
import { pageMetadata, personId, postImageUrl } from "app/lib/metadata";
import { baseUrl, siteOwner } from "app/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateStaticParams() {
  const posts = getBlogPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata | undefined> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) {
    return;
  }

  const { title, summary, publishedAt, updated } = post.metadata;
  const base = pageMetadata({
    title,
    description: summary,
    path: `/blog/${post.slug}`,
    image: postImageUrl(post),
  });
  return {
    ...base,
    authors: [{ name: siteOwner, url: baseUrl }],
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: publishedAt,
      modifiedTime: updated ?? publishedAt,
      authors: [siteOwner],
    },
  };
}

export default async function Blog({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.metadata.title,
          datePublished: post.metadata.publishedAt,
          dateModified: post.metadata.updated ?? post.metadata.publishedAt,
          description: post.metadata.summary,
          image: postImageUrl(post),
          url: `${baseUrl}/blog/${post.slug}`,
          mainEntityOfPage: `${baseUrl}/blog/${post.slug}`,
          author: { "@type": "Person", "@id": personId, name: siteOwner, url: baseUrl },
        }}
      />
      <header className="max-w-4xl pt-16 pb-12">
        <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] font-medium tracking-tight">
          {post.metadata.title}
        </h1>
        <p className="mt-4 font-mono text-sm text-neutral-500 dark:text-neutral-400">
          {formatDate(post.metadata.publishedAt)}
          {` · ${siteOwner}`}
        </p>
      </header>
      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
    </section>
  );
}
