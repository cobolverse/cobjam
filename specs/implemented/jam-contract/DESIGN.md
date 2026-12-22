# Design: jam-contract

## Components

- `src/copy/`: JAMCTL (keys and panel), JAMSCR, JAMINK and JAMDRAW.
- `player/machine.js`: compiles RULES with cobgl and CALLs it. The browser and
  the check share it, so what is checked is what is played.
- `jam/game.mjs`: everything that can be checked without GnuCOBOL.
- `jam/replay.mjs`: writes a COBOL main program with the game's own LINKAGE
  records as its storage, compiles it with `cobc -debug`, plays the same keys
  and compares.

## Alternatives considered

- **RULES on the GPU too.** State would have to live in textures, and no test
  could PERFORM a paragraph.
- **Letting RULES share COMP-1 fields.** GnuCOBOL and JavaScript round
  differently, so a game would drift apart between compilers.
- **`FUNCTION RANDOM` and a clock.** A demo could not be played again. Games
  roll dice from a number they keep, stirred while they wait for a player.

## Risks

A replay that compares nothing would pass every game. TC-JAM-013 plants a
difference and TC-JAM-014 a subscript out of range, and both must be caught.
