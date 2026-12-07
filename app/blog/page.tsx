import { BlogPosts } from "app/components/posts";

export const metadata = {
  title: "Blog",
  description: "Blog posts, things I'm thinking about and want to share.",
};

export default function Page() {
  return (
    <section className="pt-16">
      <h1 className="mb-12 font-display text-[clamp(3.5rem,16vw,8rem)] leading-[0.9] tracking-tight">
        Blog
      </h1>
      <BlogPosts />
    </section>
  );
}
