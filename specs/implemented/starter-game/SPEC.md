---
id: starter-game
title: Starter Punch, the game in the starter kit
status: implemented
owner: "@iladin"
approved_by: "@iladin asked for the game jam, a starter kit and a gallery on 2026-12-21; merging the PR that adds this approves the text"
interfaces: []
---

# Starter Punch

## Problem

A kit needs a game in it that is short enough to read in one sitting, uses each
part of the contract once, and is fun for a minute.

## Behaviour

A punch head runs back and forth over a 40-column card. One column without a
hole is lit. A punches the column under the head.

- The head's place is 0 to 399, ten to a column. It moves 3 a tick and turns
  round at each end.
- On the lit column: a hole, one point, a high note, a new lit column. Every
  fifth hole the head gains 1, up to 9.
- On any other: a lamp goes out and a low note sounds. The third miss ends the
  game.
- Forty holes feed a new card.
- A starts a new game. The dice stir while it waits, so games differ.

## Compatibility

New.

## Non-goals

A good game. That is what entries are for.
