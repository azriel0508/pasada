#!/usr/bin/env python3
"""Security pass for Pasada's built index.html. Run it after every build, before committing:

    python3 tools/harden.py index.html          # fix the file in place
    python3 tools/harden.py --check index.html  # only check (exit 1 if anything is missing)

It is safe to run more than once. It:
  1. swaps the Google Fonts links for the self-hosted fonts/fonts.css (no requests to Google),
  2. adds a Content-Security-Policy and a referrer policy,
  3. adds legal.js (footer + "About & legal" link on the home screen), parapo/hook.js (Para Po! placard)
     and stats/stats.js (GoatCounter visit counter),
  4. adds Subresource Integrity to every jsDelivr script the game loads,
  5. adds rel="noopener noreferrer" to the social link,
  5b. puts in the Pasada logo icons (favicon, phone home-screen icon, web manifest),
  6. puts the sha256 of every inline <script> into the CSP (so injected inline code can't run).

If the game starts loading a new CDN script, add its URL and sha384 to SRI below,
or the check fails on purpose. Get the hash with:
    npm pack <pkg>@<ver> && tar xzf <pkg>-<ver>.tgz && openssl dgst -sha384 -binary package/<path> | openssl base64 -A
"""
import base64, hashlib, os, re, sys

SRI = {
    "https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js":
        "sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu",
    "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js":
        "sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu",
}
ICONS = ('<link rel="icon" href="favicon.ico" sizes="48x48">'
         '<link rel="icon" href="favicon.svg" type="image/svg+xml">'
         '<link rel="icon" href="icons/favicon-32.png" type="image/png" sizes="32x32">'
         '<link rel="apple-touch-icon" href="apple-touch-icon.png">'
         '<link rel="manifest" href="site.webmanifest">')
CONNECT = "https://0.peerjs.com wss://0.peerjs.com"  # PeerJS public signalling server (Bayad Po! online)
STATS = "https://pasiklabs.goatcounter.com"  # GoatCounter visit counter (stats/stats.js); keep in step with ENDPOINT there


def csp(hashes):
    scripts = " ".join(["'self'"] + [f"'sha256-{h}'" for h in hashes] + sorted(SRI))
    return ("default-src 'self'; "
            f"script-src {scripts}; "
            f"style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: {STATS}; "
            "media-src 'self' data: blob:; "
            f"connect-src 'self' {CONNECT} {STATS}; "
            "object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'self'; manifest-src 'self'")


def fix(s, root):
    problems = []
    # 1. fonts
    m = re.search(r'<link href="https://fonts\.googleapis\.com/css2\?([^"]+)" rel="stylesheet">', s)
    if m:
        fams = {f.split(":")[0].replace("+", " ") for f in re.findall(r"family=([^&]+)", m.group(1))}
        have = set(re.findall(r"font-family: '([^']+)'", open(os.path.join(root, "fonts", "fonts.css"), encoding="utf-8").read()))
        missing = fams - have
        if missing:
            problems.append("fonts/fonts.css lacks " + ", ".join(sorted(missing)) + " (download them before removing Google Fonts)")
        else:
            s = s.replace(m.group(0), '<link rel="stylesheet" href="fonts/fonts.css">')
    s = s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n', "").replace('<link rel="preconnect" href="https://fonts.googleapis.com">', "")
    if "fonts/fonts.css" not in s:
        s = s.replace("</head>", '<link rel="stylesheet" href="fonts/fonts.css">\n</head>', 1)
    # 2/6. CSP + referrer (placeholder now, hash filled at the end)
    s = re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">\n?', "", s)
    s = re.sub(r'<meta name="referrer" content="[^"]*">\n?', "", s)
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="@@CSP@@">\n<meta name="referrer" content="same-origin">', 1)
    # 3. legal.js
    # versioned so browsers fetch a new legal.js after each change (bump LEGAL_V)
    LEGAL_V = "11"
    s = re.sub(r'<script src="legal\.js(\?v=[^"]*)?" defer></script>\n?', "", s)
    s = s.replace("</head>", '<script src="legal.js?v=' + LEGAL_V + '" defer></script>\n</head>', 1)
    # 3b. Para Po! minigame placard on the home (parapo/hook.js); bump PARAPO_V after each change
    PARAPO_V = "12"
    s = re.sub(r'<script src="parapo/hook\.js(\?v=[^"]*)?" defer></script>\n?', "", s)
    s = s.replace("</head>", '<script src="parapo/hook.js?v=' + PARAPO_V + '" defer></script>\n</head>', 1)
    # 3c. visit counter (stats/stats.js loads the self-hosted GoatCounter count.js after the page loads)
    STATS_V = "1"
    s = re.sub(r'<script src="stats/stats\.js(\?v=[^"]*)?" defer></script>\n?', "", s)
    s = s.replace("</head>", '<script src="stats/stats.js?v=' + STATS_V + '" defer></script>\n</head>', 1)
    # 4. SRI on script loaders: s.src=URL;  or  s.src=CONST;  (CONST="URL" declared elsewhere)
    consts = dict(re.findall(r'\b([A-Z][A-Z0-9_]*)="(https://cdn\.jsdelivr\.net/[^"]+)"', s))

    def sri(m):
        ref = m.group(1)
        url = ref.strip('"') if ref.startswith('"') else consts.get(ref)
        if url not in SRI:
            problems.append(f"no SRI hash for {url or ref}")
            return m.group(0)
        return f'{m.group(0)}s.integrity="{SRI[url]}";s.crossOrigin="anonymous";'
    s = re.sub(r's\.src=("https://cdn\.jsdelivr\.net/[^"]+"|[A-Z][A-Z0-9_]*);(?!s\.integrity)', sri, s)
    for url in set(re.findall(r'https://cdn\.jsdelivr\.net/[^"\'` ]+\.js', s)):
        if url not in SRI:
            problems.append(f"CDN script without SRI entry: {url}")
    # 5. social link
    s = s.replace('<a href="${esc(CONTACT.socialUrl)}">', '<a href="${esc(CONTACT.socialUrl)}" rel="noopener noreferrer">')
    # 5b. logo icons (files: favicon.svg, favicon.ico, icons/, apple-touch-icon.png, site.webmanifest)
    s = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\n?', "", s)
    s = s.replace("</head>", ICONS + "\n</head>", 1)
    # 6. hash inline scripts
    inl = re.findall(r"<script>(.*?)</script>", s, flags=re.S)
    hashes = [base64.b64encode(hashlib.sha256(x.encode("utf-8")).digest()).decode() for x in inl]
    s = s.replace("@@CSP@@", csp(hashes))
    if re.search(r'\son[a-z]+="', re.sub(r"<script>.*?</script>", "", s, flags=re.S)):
        problems.append("inline on...= event handler in the HTML (blocked by the CSP); use addEventListener")
    return s, problems


def main():
    args = sys.argv[1:]
    check = "--check" in args
    path = [a for a in args if a != "--check"][0] if len(args) > check else "index.html"
    root = os.path.dirname(os.path.abspath(path))
    src = open(path, encoding="utf-8").read()
    out, problems = fix(src, root)
    for p in problems:
        print("PROBLEM:", p)
    if check:
        if out != src:
            print("index.html is not hardened or its CSP hash is stale: run python3 tools/harden.py index.html")
            sys.exit(1)
        sys.exit(1 if problems else 0)
    open(path, "w", encoding="utf-8").write(out)
    print("hardened" if not problems else "hardened with problems")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
