# Pasada

A free daily Filipino trivia game. Seven "Name a..." questions a day, rarer answers score more, and your jeepney drives from the province to Manila.

Play: https://azriel0508.github.io/pasada/

About, privacy, terms and credits: https://azriel0508.github.io/pasada/legal.html

## Copyright

© 2026 Felix Azriel Elmido (azriel0508). All rights reserved. This repository is public so the game can be hosted, not open source: see [LICENSE](LICENSE). Fonts and libraries keep their own licences (see [fonts/LICENSES.txt](fonts/LICENSES.txt)).

## Deploying

`index.html` is a build output. After copying a new build in, run `python3 tools/harden.py index.html` before committing. It self-hosts the fonts, adds the Content-Security-Policy (with the hash of the inline script), the footer/legal script and script integrity hashes. `python3 tools/harden.py --check index.html` must pass.
