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

## Deploying

On the Mac mini, `git pull` then `make up`: it rebuilds the container and marks
Cloudflare's cached pages stale. That needs `CLOUDFLARE_API_TOKEN` (Zone >
Cache Purge on wijck.me only) in `.env`. If the container isn't published on
127.0.0.1:6530, add `SITE_ORIGIN=http://<address>:6530` there too.

The home page shows HUB24's share price from the last close. Cloudflare holds
pages until they're marked stale, so the Mac mini does that each weekday after
the ASX closes. In `crontab -e` (the Mac mini is on Sydney time):

```
45 16 * * 1-5 cd /path/to/wijck.me && make invalidate >> /tmp/wijck-invalidate.log 2>&1
```
