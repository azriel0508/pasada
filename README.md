# Pasada

Pasada is the Filipino Krillion: a free daily Filipino trivia game. Seven "Name a..." questions a day, rarer answers score more, and your jeepney drives from the province to Manila.

Play: https://playpasada.com/

Pasada is an independent game by PasikLabs. It is not made by, connected with, or endorsed by Krillion.

About, privacy, terms and credits: https://playpasada.com/legal.html

## Copyright

© 2026 PasikLabs. All rights reserved. This repository is public so the game can be hosted, not open source: see [LICENSE](LICENSE). Fonts and libraries keep their own licences (see [fonts/LICENSES.txt](fonts/LICENSES.txt)).

## Deploying

`index.html` is a build output. After copying a new build in, run `python3 tools/harden.py index.html` before committing. It self-hosts the fonts, adds the Content-Security-Policy (with the hash of the inline script), the footer/legal script and script integrity hashes. `python3 tools/harden.py --check index.html` must pass.

## Bayad Po!

The party game is `bayad.html` plus `bayad/`: `engine.js` (rules, no screen code), `net.js` (online rooms), `looks.js` and `bayad.css` (how it looks), `ui.js` (screens). After changing any answer list, run `node tools/bayad.js` to refresh its questions. Test with `node --test tools/bayad.test.js`. Bump the `?v=` numbers in `bayad.html` when a file changes.

## Visit counter

`stats/stats.js` counts page views with [GoatCounter](https://www.goatcounter.com/) (no cookies). It loads the self-hosted `stats/count.js` (GoatCounter's script, ISC licence) after the page has loaded. Share links with `?ref=tiktok`, `?ref=ig` and so on to see which app sent visitors. The GoatCounter site address is in `stats/stats.js` (ENDPOINT) and in the CSPs of `tools/harden.py` (STATS), `legal.html` and `parapo.html`: change all four together.

## What is public

GitHub Pages publishes everything in this repository except the folders and files listed under `exclude` in `_config.yml`. Add new working files there. Two files in the root must stay: `CNAME` (the site address) and the long-named `.txt` file, which is the public IndexNow key used by `.github/workflows/indexnow.yml` to tell Bing about page changes.
