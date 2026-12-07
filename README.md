# wijck.me

My personal website, portfolio, blog.

Work in progress!

See the site here: [wijck.me](https://wijck.me)

## Development

Needs Node 26 and pnpm (via corepack). Run `make` to list every command; the
usual ones are `make dev`, `make check` (typecheck, lint, unit tests) and
`make ci` (everything CI runs, including the Playwright smoke tests).

Posts live in `app/blog/posts/*.mdx` with frontmatter:

```yaml
---
title: "Post title"
publishedAt: "2026-01-28"
summary: "One line for cards, RSS and link previews."
image: "/images/cover.webp" # optional, must exist in public/
draft: true # optional: shown in `make dev`, left out of production builds
---
```

The build fails, naming the file, if a post's frontmatter is invalid or a
published post is empty or points at a missing image.
