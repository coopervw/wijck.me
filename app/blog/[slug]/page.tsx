import { formatDate, getBlogPost, getBlogPosts } from "app/blog/utils";
import { CustomMDX } from "app/components/mdx";
import { postImageUrl } from "app/lib/metadata";
import { baseUrl } from "app/sitemap";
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

  const { title, publishedAt: publishedTime, summary: description } = post.metadata;
  const ogImage = postImageUrl(post);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      url: `${baseUrl}/blog/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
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
      <script
        type="application/ld+json"
        suppressHydrationWarning
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be inline; < is escaped below
        dangerouslySetInnerHTML={{
          // Escape < so frontmatter can never close the script tag early.
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            image: postImageUrl(post),
            url: `${baseUrl}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: "Cooper van Wijck",
              url: baseUrl,
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <header className="max-w-4xl pt-16 pb-12">
        <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.95] font-medium tracking-tight">
          {post.metadata.title}
        </h1>
        <p className="mt-4 font-mono text-sm text-neutral-500">
          {formatDate(post.metadata.publishedAt)} · Cooper van Wijck
        </p>
      </header>
      <article className="prose">
        <CustomMDX source={post.content} />
      </article>
    </section>
  );
}
