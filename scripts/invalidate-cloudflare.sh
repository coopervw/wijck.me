#!/bin/sh
# After a deploy, mark every cached wijck.me page at Cloudflare as stale, so
# the next visitor gets the new build. Also run each weekday after the ASX
# closes (see the README), so the blurb's share price moves on. Invalidate,
# not purge: the old copy is kept, so if the origin is down Cloudflare can
# still serve it.
#
# Needs CLOUDFLARE_API_TOKEN (a token with only Zone > Cache Purge on
# wijck.me) in the environment or in .env beside the Makefile. Never commit it.
set -eu

ZONE_ID=6e57741ece8c76d0395ebf067e10781d
HOST=wijck.me
cd "$(dirname "$0")/.."

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ] && [ -f .env ]; then
  CLOUDFLARE_API_TOKEN=$(sed -n 's/^CLOUDFLARE_API_TOKEN=//p' .env | tr -d '"'"'"' \r')
fi
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "!! CLOUDFLARE_API_TOKEN not set: Cloudflare is still serving the old pages." >&2
  echo "!! Add it to .env, then run: make invalidate" >&2
  exit 1
fi

# Wait for the new container to answer, so the first revalidation gets it.
i=0
until curl -fsS -o /dev/null http://127.0.0.1:6530/; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "!! The site did not come up on 127.0.0.1:6530; not invalidating." >&2
    exit 1
  fi
  sleep 1
done

# The home page keeps HUB24's share price for 15 minutes. A request after that
# gets the old page and starts a fresh render in the background, so ask once
# and give it a moment: the copy Cloudflare fetches next then has today's price.
curl -fsS -o /dev/null http://127.0.0.1:6530/
sleep 5

response=$(curl -sS -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/invalidate_cache" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data "{\"hosts\":[\"$HOST\"]}")
case "$response" in
  *'"success":true'*) echo "Cloudflare: cached pages on $HOST marked stale." ;;
  *) echo "!! Cloudflare invalidate failed: $response" >&2; exit 1 ;;
esac
