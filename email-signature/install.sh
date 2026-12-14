#!/bin/bash
# Puts signature.html into Apple Mail as written, <style> block and all.
# Mail strips <style> from anything pasted into its signature editor, so this
# rewrites the signature's file instead, then locks it so Mail can't redo it.
#
# Before running:
#   1. Mail > Settings > Signatures: pick cooper@vanwijck.me, press +, and make
#      the signature's text just: wijck-signature
#   2. Untick "Always match my default message font", then quit Mail (⌘Q).
#   3. Give Terminal Full Disk Access (System Settings > Privacy & Security),
#      since ~/Library/Mail is protected.
# Then: ./email-signature/install.sh   (rerun it after editing signature.html)
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
if pgrep -xq Mail; then
  echo "Quit Mail first (⌘Q), then run this again." >&2
  exit 1
fi

# Mail keeps signatures locally, and in iCloud Drive when Mail syncs there.
dirs=()
for d in "$HOME"/Library/Mail/V*/MailData/Signatures \
         "$HOME"/Library/Mobile\ Documents/com~apple~mail/Data/V*/MailData/Signatures; do
  [ -d "$d" ] && dirs+=("$d")
done
if [ ${#dirs[@]} -eq 0 ]; then
  echo "Can't read Mail's signatures. Does Terminal have Full Disk Access?" >&2
  exit 1
fi

# The placeholder on a first run; the signature's own image on a rerun.
files=()
for d in "${dirs[@]}"; do
  for f in "$d"/*.mailsignature; do
    [ -f "$f" ] && grep -qE 'wijck-signature|wijck\.me/email/mark' "$f" && files+=("$f")
  done
done
if [ ${#files[@]} -eq 0 ]; then
  echo "No signature with the text wijck-signature found. See the steps at the top of this file." >&2
  exit 1
fi

for f in "${files[@]}"; do
  chflags nouchg "$f"
  [ -e "$f.bak" ] || cp "$f" "$f.bak"   # keep the very first version
  /usr/bin/python3 - "$f" "$here/signature.html" <<'PY'
import re, sys
path, source = sys.argv[1], sys.argv[2]
html = open(source, encoding="utf-8").read()
body = re.search(r"<!-- signature:start.*?-->\n(.*)<!-- signature:end -->", html, re.S).group(1)
headers = open(path, encoding="utf-8").read().split("\n\n", 1)[0]
# The body is written raw, so it can't be left marked as quoted-printable.
headers = re.sub(r"(?m)^Content-Transfer-Encoding:.*$", "Content-Transfer-Encoding: 7bit", headers)
style = "word-wrap: break-word; -webkit-nbsp-mode: space; line-break: after-white-space;"
open(path, "w", encoding="utf-8").write(f'{headers}\n\n<body style="{style}">{body}</body>')
PY
  chflags uchg "$f"
  echo "Installed and locked: $f (previous copy at $f.bak)"
done
echo "Open Mail and start a new message from cooper@vanwijck.me to check it."
