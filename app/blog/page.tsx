import { PageHeader } from "app/components/page-header";
import { BlogPosts } from "app/components/posts";
import { pageMetadata } from "app/lib/metadata";

export const metadata = pageMetadata({
  title: "Blog",
  description: "Blog posts, things I'm thinking about and want to share.",
  path: "/blog",
});

export default function Page() {
  return (
    <section>
      <PageHeader title="Blog">Things I'm thinking about and want to share.</PageHeader>
      <BlogPosts />
    </section>
  );
}
