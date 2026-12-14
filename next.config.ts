import type { NextConfig } from "next";

// Defence in depth: Caddy terminates TLS in front of this container but does
// not add these by default, so the app sets them itself.
// Cloudflare's HSTS setting replaces this header at the edge, and it does send
// includeSubDomains (dashboard: SSL/TLS > Edge Certificates > HSTS). Change it
// there; this value only applies to requests that reach the origin directly.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Cloudflare compresses on the way out, with Brotli where the browser takes
  // it; a gzipped origin response would be passed through as gzip instead.
  compress: false,
  reactStrictMode: true,
  // Posts are read from disk at request time too (post routes not generated
  // at build), so ship them in the standalone output.
  outputFileTracingIncludes: {
    "/*": ["./app/blog/posts/**/*.mdx"],
  },
  async headers() {
    // public/ files are served with max-age=0 by default, so every visit
    // re-checked every font. Their names don't change, so let them be kept.
    const keep = (seconds: number) => [
      { key: "Cache-Control", value: `public, max-age=${seconds}, stale-while-revalidate=604800` },
    ];
    // The email signature (email-signature/) loads the fonts from here, and
    // a font from another origin is only used if the response allows it.
    const anyOrigin = { key: "Access-Control-Allow-Origin", value: "*" };
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/fonts/:path*", headers: [...keep(2592000), anyOrigin] },
      { source: "/images/:path*", headers: keep(86400) },
      { source: "/email/:path*", headers: keep(86400) },
    ];
  },
};

export default nextConfig;
