#!/bin/bash
# Puts signature.html into Apple Mail as written, <style> block and all.
# Mail strips <style> from anything pasted into its signature editor, so this
# rewrites the signature's file instead, then locks it so Mail can't redo it.
#
#   ./email-signature/install.sh "Cooper (Personal)"   replace a named signature
#   ./email-signature/install.sh                       replace the placeholder
#
# For the placeholder: in Mail > Settings > Signatures, add a signature whose
# text is just wijck-signature.
# Either way, quit Mail first (⌘Q). Rerun after editing signature.html.
# Mail's local copy (~/Library/Mail) needs Full Disk Access for Terminal; the
# iCloud Drive copy, used when Mail syncs signatures there, does not.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
name="${1:-}"
if pgrep -xq Mail; then
  echo "Quit Mail first (⌘Q), then run this again." >&2
  exit 1
fi

# Mail keeps signatures locally, and in iCloud Drive when Mail syncs there.
dirs=()
for d in "$HOME"/Library/Mail/V*/MailData/Signatures \
         "$HOME"/Library/Mobile\ Documents/com~apple~mail/Data/V*/Signatures; do
  [ -r "$d/AllSignatures.plist" ] && dirs+=("$d")
done
if [ ${#dirs[@]} -eq 0 ]; then
  echo "Can't read Mail's signatures. Does Terminal have Full Disk Access?" >&2
  exit 1
fi

# Originals go here, not beside the signatures, where iCloud would sync them.
backups="$here/backups/$(date +%Y%m%d-%H%M%S)"
/usr/bin/python3 - "$here/signature.html" "$backups" "$name" "${dirs[@]}" <<'PY'
import os, plistlib, re, shutil, subprocess, sys

source, backups, name, dirs = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
html = open(source, encoding="utf-8").read()
body = re.search(r"<!-- signature:start.*?-->\n(.*)<!-- signature:end -->", html, re.S).group(1)
style = "word-wrap: break-word; -webkit-nbsp-mode: space; line-break: after-white-space;"
done = 0

def header(text, key):
    m = re.search(rf"(?mi)^{key}:.*(?:\n[ \t].*)*", text.split("\n\n", 1)[0])
    return m.group(0) if m else None

for d in dirs:
    tag = d.split("/")[-2] if "Mobile Documents" not in d else "iCloud"
    index_path = os.path.join(d, "AllSignatures.plist")
    with open(index_path, "rb") as f:
        index = plistlib.load(f)
    changed = False
    for entry in index:
        path = os.path.join(d, entry["SignatureUniqueId"] + ".mailsignature")
        if not os.path.exists(path):
            continue
        text = open(path, encoding="utf-8", errors="replace").read()
        if name:
            if entry.get("SignatureName") != name:
                continue
        elif not re.search(r"wijck-signature|wijck\.me/email/mark", text):
            continue
        os.makedirs(backups, exist_ok=True)
        if not changed:
            shutil.copy2(index_path, os.path.join(backups, f"{tag}-AllSignatures.plist"))
        subprocess.run(["chflags", "nouchg", path], check=True)
        shutil.copy2(path, os.path.join(backups, f"{tag}-{os.path.basename(path)}"))
        # Always one plain HTML part, whatever Mail had saved (a pasted image
        # makes it multipart). Raw HTML, so 7bit rather than quoted-printable.
        keep = [h for h in (header(text, "Message-Id"), header(text, "Mime-Version")) if h]
        headers = "\n".join(["Content-Transfer-Encoding: 7bit",
                             "Content-Type: text/html;\n\tcharset=utf-8", *keep])
        open(path, "w", encoding="utf-8").write(f'{headers}\n\n<body style="{style}">{body}</body>')
        subprocess.run(["chflags", "uchg", path], check=True)
        # "Rich" keeps the signature's own fonts instead of the message font.
        entry["SignatureIsRich"] = True
        changed = True
        done += 1
        print(f"Installed and locked: {entry.get('SignatureName')} ({tag})")
    if changed:
        with open(index_path, "wb") as f:
            plistlib.dump(index, f, fmt=plistlib.FMT_XML)

if not done:
    what = f'a signature named "{name}"' if name else "a signature with the text wijck-signature"
    sys.exit(f"Couldn't find {what}. See the notes at the top of install.sh.")
print(f"Originals saved in {backups}")
PY
echo "Open Mail and start a new message to check it."
