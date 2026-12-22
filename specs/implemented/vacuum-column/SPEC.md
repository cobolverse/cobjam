---
id: vacuum-column
title: Vacuum Column, the example game
status: implemented
owner: "@iladin"
approved_by: "@iladin asked for the game jam, a starter kit and a gallery on 2026-12-21; merging the PR that adds this approves the text"
interfaces: []
---

# Vacuum Column

## Problem

The gallery needs one full game on the day it opens, so that people can see how
far two COBOL programs go. It has to be original.

## Behaviour

You are the reel motors of a 1960s tape drive. The head pulls tape in bursts,
the reels are heavy, and a loop of tape hangs in a column on each side to make
up the difference. LEFT feeds tape from the supply reel, RIGHT takes it up.

- A loop is 0 (taut) to 10000 (on the floor) long. Reaching either end breaks
  the tape. There are three tapes; after a break the loops start at 5000.
- A held key speeds its reel up, by less the fuller the reel is; let go, the
  reel slows by 5 a tick. A reel's speed is 0 to 150.
- The tape is 160 frames a reel, in blocks of 5 to 16 with gaps of 3. The head
  stops for 20 to 69 ticks after a block. One block in three runs double speed
  and scores double.
- A frame scores its kind times the lamps lit. With both loops in the green,
  3000 to 7000, a lamp lights every 180 ticks, up to 5. Leaving it puts them
  out.
- A finished reel is worth 50. The next is faster, up to the tenth.
- A chirp warns when a loop is close to either end.

## Compatibility

New.

## Non-goals

Simulating a real drive's numbers.
