# Your COBOL game

Everything a game needs is in this folder. Start it with

```sh
python3 -m http.server
```

and open <http://localhost:8000>. Save a file in `game/` and the page compiles
and reloads it. A mistake shows up under the screen with its file and line.

## The files that are yours

| File | |
|---|---|
| `game/RULES.cbl` | the game. CALLed 60 times a second |
| `game/STATE.cpy` | the numbers it remembers |
| `game/SCENE.cbl` | the picture. CALLed for every pixel of every frame |
| `game/demo.txt` | a game as key presses, for the gallery to play |
| `game/game.json` | title, your GitHub name, what the keys do |

## RULES

The cabinet sets these before each CALL (`COPY JAMCTL`):

| | |
|---|---|
| `LEFT-HELD` `RIGHT-HELD` `UP-HELD` `DOWN-HELD` `A-HELD` `B-HELD` | true while the key is down |
| `LEFT-HIT` ... `B-HIT` | true only in the tick it goes down |

You set these:

| | |
|---|---|
| `PHASE-READY` `PHASE-PLAY` `PHASE-OVER` | where the game is. It begins at READY; start when `A-HIT` |
| `PANEL-SCORE` | the score |
| `PANEL-PITCH`, `PANEL-BEEP` | a note, in hertz and milliseconds. Move 0 to `PANEL-BEEP` when there is none |

Every number starts at zero, and what is in `STATE` lasts from one CALL to the
next. Use only whole numbers there (`PIC 9`, `PIC S9`), so that the game is the
same on every compiler. There is no clock and no `FUNCTION RANDOM`: count ticks,
and roll dice the way `ROLL-DICE` does. Both games play the same if the same
keys are pressed, which is what lets the gallery show a demo.

## SCENE

`COPY JAMSCR` has `CLOCK` and the answer, `OUT-R` `OUT-G` `OUT-B`, from 0 to 1.
`COPY JAMINK` goes in LOCAL-STORAGE and `COPY JAMDRAW` at the very end, for
these. The screen is 320 units wide and 240 high, and 0, 0 is the top left.

| PERFORM | Set first |
|---|---|
| `FIND-SPOT` | always first. Gives `AT-X` and `AT-Y`, this pixel's place |
| `DRAW-DISC` | `SHAPE-X` `SHAPE-Y` (the middle), `SHAPE-R` |
| `DRAW-RING` | the same, and `SHAPE-W`, how thick |
| `DRAW-BOX` | `SHAPE-X` `SHAPE-Y` (the middle), `SHAPE-W` `SHAPE-H`, `SHAPE-R` for round corners |
| `DRAW-NUMBER` | `DIGITS-IN`, `DIGITS-WIDE`, `SHAPE-X` `SHAPE-Y` (top left), `SHAPE-H` |
| `ADD-GLOW` | right after a disc, ring or box: `SHAPE-R` is now how far the light reaches |

They all use `INK-R` `INK-G` `INK-B`. Later shapes cover earlier ones.

A table in `STATE` with an 01 of its own can be read here too, up to four
fields for each element. SCENE can't change anything but its own colour.

## What the compiler knows

[cobgl](https://github.com/cobolverse/cobgl) compiles numbers, not text: no
`PIC X`, no files, no `GO TO`. A comma at the end of a line doesn't count, in
cobgl and in GnuCOBOL, so in `FUNCTION MIN(A,` on one line and `(B + 1))` on the
next, put the `(B + 1)` first. `SCREEN`, `COL`, `LINE` and about 500 other words
are reserved.

## Enter it

Fork <https://github.com/cobolverse/cobjam>, put the files from `game/` in
`games/your-game/` and open a pull request titled `feat(games): add Your Game`.
To run the check that the pull request runs, with GnuCOBOL installed:

```sh
make games GAME=your-game
```
