/**
 * Site-wide constants: the one place the owner, address, profiles, accent
 * colour and top-level pages are written down. Everything else imports them.
 */

export const siteOwner = "Cooper van Wijck";
export const jobTitle = "AI Engineering Team Lead";
export const siteName = "wijck.me";
export const baseUrl = "https://wijck.me";

/** Note the different domain from the site's own. */
export const contactEmail = "cooper@vanwijck.me";

export const profiles = {
  linkedin: "https://www.linkedin.com/in/cooper-van-wijck/",
  github: "https://github.com/coopervw",
} as const;

export const employer = { name: "HUB24", url: "https://hub24.com.au" } as const;

/**
 * The accent colour for the OG image route, which can't read CSS. A test
 * checks it against `--accent` in app/global.css so the two can't drift.
 */
export const ACCENT = "#0a50ff";

/**
 * The top-level pages, in sitemap order. `navRank` is a page's place in the
 * navigation bar, which orders them differently.
 */
export const pages = [
  { href: "/blog", name: "Blog", navRank: 1 },
  { href: "/projects", name: "Projects", navRank: 0 },
  { href: "/now", name: "Now", navRank: 2 },
  { href: "/uses", name: "Uses", navRank: 3 },
] as const;

/** The pages in navigation-bar order. */
export const navPages = [...pages].sort((a, b) => a.navRank - b.navRank);
