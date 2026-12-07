import "./global.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Navbar } from "./components/nav";
import Footer from "./components/footer";
import { baseUrl } from "./sitemap";
import { blurb } from "./components/blurb";
import { OG_IMAGE_SIZE, ogImageUrl } from "./lib/metadata";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "wijck.me | Cooper van Wijck's Portfolio and Blog",
    template: "%s | Cooper van Wijck",
  },
  description: blurb,
  openGraph: {
    title: "wijck.me | Cooper van Wijck's Portfolio",
    description: blurb,
    url: baseUrl,
    siteName: "wijck.me | Cooper van Wijck's Portfolio and Blog",
    locale: "en_AU",
    type: "website",
    images: [{ url: ogImageUrl(), ...OG_IMAGE_SIZE }],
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

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cx(
        "text-black bg-white dark:text-white dark:bg-black",
        inter.className, // Apply Inter font to the whole site
      )}
    >
      <body className="antialiased flex flex-col min-h-screen max-w-5xl mx-auto px-4">
        <Navbar />
        <main className="grow mt-4 mb-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
