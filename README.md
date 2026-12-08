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
the ASX closes, at 4:45 pm Sydney time, with a launchd agent (a run missed while
asleep happens on wake). In `~/Library/LaunchAgents/me.wijck.invalidate.plist`,
with one `StartCalendarInterval` entry for each of Weekday 1 to 5:

```xml
<key>Label</key><string>me.wijck.invalidate</string>
<key>ProgramArguments</key>
<array><string>/usr/bin/make</string><string>invalidate</string></array>
<key>WorkingDirectory</key><string>/path/to/wijck.me</string>
<key>StartCalendarInterval</key>
<array>
  <dict><key>Weekday</key><integer>1</integer><key>Hour</key><integer>16</integer><key>Minute</key><integer>45</integer></dict>
  <!-- … the same for Weekday 2 to 5 -->
</array>
<key>StandardOutPath</key><string>~/Library/Logs/wijck-invalidate.log</string>
<key>StandardErrorPath</key><string>~/Library/Logs/wijck-invalidate.log</string>
```

Load it with `launchctl bootstrap gui/$(id -u) <plist>`, and run it now with
`launchctl kickstart gui/$(id -u)/me.wijck.invalidate`.
