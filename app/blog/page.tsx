import { BlogPosts } from "app/components/posts";

export const metadata = {
  title: "Blog",
  description: "Blog posts, things I'm thinking about and want to share.",
};

export default function Page() {
  return (
    <section className="pt-16">
      <h1 className="mb-12 font-display text-7xl leading-none tracking-tight sm:text-9xl">Blog</h1>
      <BlogPosts />
    </section>
  );
}
