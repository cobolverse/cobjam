# Design: gallery

`jam/build.mjs` fills the templates in `site/`, copies the player and the games,
and writes the zip with `player/zip.js`, which the page uses too. There are no
packages, no bundler and no requests to other hosts: cobgl and the fonts are in
the repository.

The browser compiles each game when its page opens, so a card or a page can't
show anything but what the COBOL does.
