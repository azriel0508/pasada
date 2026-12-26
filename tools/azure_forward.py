#!/usr/bin/env python3
"""Writes the pages that forward the old Azure address to the site's own domain (read from CNAME).

    python3 tools/azure_forward.py OUTPUT_DIR

Every page keeps its path, ?query and #hash. Azure Storage can't send real 301 redirects, so each page
uses an instant meta refresh plus a canonical link, and forward.js for the query and hash.
"""
import html, os, re, sys

PAGES = ["index.html", "how-to-play/index.html", "parapo.html", "legal.html", "links/index.html"]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FORWARD_JS = '''/* Pasada moved: send visitors to the new address, same page. (c) 2026 PasikLabs */
"use strict";
location.replace("%s" + location.pathname.replace(/index\\.html$/, "") + location.search + location.hash);
'''
# replaces the old service worker, so returning players aren't served saved copies
SW_JS = '''"use strict";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
})()));
'''


def page(new, path, title, desc):
    url = new + "/" + path
    t, d = html.escape(title, quote=True), html.escape(desc, quote=True)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:url" content="{url}"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}">
<meta property="og:image" content="{new}/og.png"><meta name="twitter:card" content="summary_large_image">
<script src="/forward.js"></script>
<meta http-equiv="refresh" content="0; url={url}">
</head>
<body><p>Pasada has moved. <a href="{url}">Play at {new.split("//")[1]}</a></p></body>
</html>
'''


def main():
    out = sys.argv[1]
    new = "https://" + open(os.path.join(ROOT, "CNAME")).read().strip()

    def write(name, text):
        dest = os.path.join(out, name)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "w", encoding="utf-8") as f:
            f.write(text)

    for name in PAGES:
        src = open(os.path.join(ROOT, name), encoding="utf-8").read()
        title = html.unescape(re.search(r"<title>(.*?)</title>", src, re.S)[1])
        desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', src)[1])
        write(name, page(new, re.sub(r"index\.html$", "", name), title, desc))
    write("404.html", page(new, "", "Pasada has moved", "Pasada, the daily Filipino trivia game, has a new address."))
    write("forward.js", FORWARD_JS % new)
    write("sw.js", SW_JS)


if __name__ == "__main__":
    main()
