import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Posts are read from disk at request time too (the RSS feed, and post
  // routes not generated at build), so ship them in the standalone output.
  outputFileTracingIncludes: {
    "/*": ["./app/blog/posts/**/*.mdx"],
  },
};

export default nextConfig;
