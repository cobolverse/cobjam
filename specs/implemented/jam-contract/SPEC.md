---
id: jam-contract
title: What a game is, what the player gives it, and what the check refuses
status: implemented
owner: "@iladin"
approved_by: "@iladin asked for the game jam, a starter kit and a gallery on 2026-12-21; merging the PR that adds this approves the text"
interfaces: ["RULES and SCENE", "game folder"]
---

# The contract between a game and the player

## Problem

A game has to run in the player, in the check and in GnuCOBOL, and be the
same game in all three. So what a game is made of, and what it may do, is
fixed here.

## Behaviour

**A game is a folder**, `games/<name>/`, with `game.json`, `RULES.cbl`,
`SCENE.cbl`, `demo.txt` and any copybooks of its own.

**RULES** is CALLed 60 times a second. It is given the keys (`JAM-KEYS`: 0 up,
1 held, 2 pressed since the last CALL) and leaves the phase, the score and a
note to play (`JAM-PANEL`). Every record in its LINKAGE SECTION starts at zero
and keeps its value between CALLs. Those records may hold whole numbers only.

**SCENE** is CALLed for each pixel of each frame, on the GPU. It is given the
screen's size, a clock and the pixel (`JAMSCR`), may read any record RULES has,
if it is laid out the same, and answers with `COLOR-OUT`.

**`JAMDRAW`** has paragraphs for discs, rings, boxes, numbers and glows, on a
screen 320 units wide and 240 high.

**`demo.txt`** is a recorded game: lines of `ticks keys`, `-` for no keys, `#`
for a comment.

**`game.json`** has exactly `title` (up to 40 characters), `blurb` (up to 300),
`author` (a GitHub user name), `license`, `kind` (`entry`, `example` or
`starter`), `controls` (what each key does) and `copybooks` (the game's own).

**The check** (`make games GAME=name`) says what is wrong, with the file and
line where it can, and exits 1, when:

- a file is missing or `game.json` breaks a rule above;
- cobgl, GnuCOBOL (`-Wall -Werror`) or glslang refuses a program;
- the two programs and the player don't agree on the records;
- the demo never starts a game, or lasts under 2 or over 120 seconds;
- the screen is blank, or has a pixel that isn't a number, when it ends;
- GnuCOBOL and cobgl differ on any shared number after any tick, of the demo or
  of 3,600 ticks of random keys.

## Compatibility

New.

## Non-goals

Judging whether a game is good, or original: that is the review. Text, files,
sound samples, saved scores, more than one player.
