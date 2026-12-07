import "./global.css";
import type { Metadata } from "next";
import { blurb } from "./components/blurb";
import Footer from "./components/footer";
import { Navbar } from "./components/nav";
import { OG_IMAGE_SIZE, ogImageUrl } from "./lib/metadata";
import { preloadFonts } from "./lib/preload-fonts";
import { baseUrl } from "./sitemap";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "wijck.me | Cooper van Wijck's Portfolio and Blog",
    template: "%s | Cooper van Wijck",
  },
  description: blurb,
  openGraph: {
    title: "Cooper van Wijck",
    description: blurb,
    url: baseUrl,
    siteName: "wijck.me",
    locale: "en_AU",
    type: "website",
    images: [{ url: ogImageUrl(), ...OG_IMAGE_SIZE, alt: "Cooper van Wijck" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [ogImageUrl()],
  },
  alternates: {
    types: { "application/rss+xml": `${baseUrl}/rss` },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The body text and the headings, on every page.
  preloadFonts("PPNeueMontreal-Book.woff2", "PPNeueMontreal-Medium.woff2");
  return (
    <html
      lang="en-AU"
      className={cx("font-sans text-black bg-white dark:text-white dark:bg-black")}
    >
      <body className="antialiased flex flex-col min-h-screen">
        {/* First thing a keyboard reaches: hidden until focused, then over the nav. */}
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-neutral-900 focus:px-4 focus:py-2 focus:text-white dark:focus:bg-white dark:focus:text-neutral-900"
        >
          Skip to content
        </a>
        <Navbar />
        <main
          id="content"
          tabIndex={-1}
          className="grow w-full max-w-6xl mx-auto px-5 mt-6 mb-16 scroll-mt-20 outline-none"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
