# Architecture

The authoritative description is `project.yaml` (`architecture`), and
`make check-architecture` proves the code matches it on every PR. This page
explains it.

## Components

```mermaid
graph TD
    games["games<br/>games/NAME: RULES, SCENE, STATE"] --> copybooks["copybooks<br/>src/copy: JAMCTL, JAMSCR, JAMINK, JAMDRAW"]
    tests["tests"] --> games
    tests --> copybooks
```

`docs/architecture.mmd` is the same graph generated from `project.yaml`
(`make docs`); the one above is written by hand for reading.

| Component | Path | Kind | Rule |
|---|---|---|---|
| copybooks | `src/copy` | records and drawing paragraphs | depend on nothing |
| games | `games` | subprograms | no I/O and no CALL |
| tests | `tests` | tests | may use anything |

## How dependencies are found

`tools/check_architecture.py` reads every COBOL source, strips comments and
literals, and records each `COPY name` (an edge to the component owning
`name.cpy`) and each `CALL "NAME"` (an edge to the component with that
`PROGRAM-ID`). An edge `project.yaml` doesn't declare, a constraint broken
(copybooks depend on nothing; no cycles; no `GO TO`), or a forbidden statement fails the check with the file and line.

## Data flow

```text
keys, touch, gamepad, or demo.txt
  --> player/machine.js --JAM-KEYS--> RULES (JavaScript, 60 times a second)
                        <--JAM-PANEL, the game's own records--
  --> player/stage.js: the records as uniforms, tables as textures
  --> SCENE (GLSL, every pixel) --COLOR-OUT--> the screen
```

cobgl compiles both programs. `player/machine.js` has no browser in it, so the
check runs the same code:

```text
games/NAME --> jam/check.mjs --> game.mjs: cobgl, game.json, the demo, one small picture
                             --> glslang and cobc -Wall -Werror
                             --> replay.mjs: the demo and random keys in the player
                                 and in GnuCOBOL, compared after every tick
```

`jam/replay.mjs` writes the COBOL main program that CALLs RULES under GnuCOBOL,
with the game's own LINKAGE records as its storage.

`jam/build.mjs` fills the templates in `site/`, copies the player and the games
to `build/site`, and zips the starter kit.

## Why this shape

See `docs/DESIGN_DECISIONS.md`. In short: RULES is a pure subprogram over
numbers, so it can be unit tested, replayed and compared between compilers, and
SCENE can only look.

## Changing the architecture

A new component or dependency is a design decision: write a spec
(`.agents/skills/spec-writing`), get it approved, then change `project.yaml`
and the code in the same PR. `project.yaml` is a protected path.
