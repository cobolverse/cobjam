---
id: gallery
title: The gallery site, with a page for each game, and the kit
status: implemented
owner: "@iladin"
approved_by: "@iladin asked for the game jam, a starter kit and a gallery on 2026-12-21; merging the PR that adds this approves the text"
interfaces: []
---

# The gallery and the starter kit

## Problem

People should be able to play every entry, see its COBOL, and start their own
without installing anything.

## Behaviour

`make site` builds `build/site`, which GitHub Pages serves. A push to `main`
publishes it.

- **Front page:** one game to play, a card for every game playing its own demo,
  how a game is made, how to enter, and the rules. Entries come first, then
  examples, then the starter.
- **A game's page:** the game beside its COBOL. Editing it recompiles as you
  type; a mistake shows the file and line and the last good version keeps
  running. It can copy your last game as `demo.txt` and download your version as
  a zip.
- **`cobjam-starter.zip`:** the starter game, the player, cobgl, and a page that
  reloads the game when a file is saved. It needs a web server and nothing else.
- **`make new-game GAME=name`** does the same start inside a clone.
- A game that fails the check stops the build.

## Compatibility

New.

## Non-goals

Votes, high scores, a closing date, prizes. Those need decisions and a server.
