import type { NextConfig } from "next";

// Defence in depth: Caddy terminates TLS in front of this container but does
// not add these by default, so the app sets them itself. HSTS deliberately
// leaves out includeSubDomains/preload: those commit every *.wijck.me host to
// HTTPS for a year and are hard to undo, so opt in only once that's certain.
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
  reactStrictMode: true,
  // Posts are read from disk at request time too (post routes not generated
  // at build), so ship them in the standalone output.
  outputFileTracingIncludes: {
    "/*": ["./app/blog/posts/**/*.mdx"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
