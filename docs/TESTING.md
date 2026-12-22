# Testing

Four kinds of tests, plus a check that the tests are any good.

| Kind | Where | Runs with | Proves |
|---|---|---|---|
| Unit | `tests/unit/GAME.cut` | `make unit` (cutlass) | each paragraph of a kit game's RULES does what its spec case says |
| Golden | `tests/golden/GAME.txt` | `make golden` | a kit game's demo still plays the same |
| Jam | `tests/jam/` | `make jam` (node) | the player, the drawing copybook, the checks and the built site |
| Games | `games/` | `make games` | every game is ready for the gallery |
| Mutation | the kit games' RULES | `make mutation` | unit and golden fail when the code is wrong |

`make test` runs the first four; CI also runs mutation. Entries need only
`make games`.

## Unit tests (cutlass)

[cutlass](https://github.com/cobolverse/cutlass) merges a `.cut` suite into
the program under test, so a test can `MOVE` into its data and `PERFORM` its
paragraphs directly:

```cobol
       TESTCASE "TC-VAC-007 a frame scores its kind times the lamps"
           MOVE 2 TO FRAME-KIND(11) FRAME-KIND(12)
           MOVE 3 TO TIMES-UP
           PERFORM READ-ONE-FRAME
           EXPECT PANEL-SCORE TO BE 6
```

Test titles start with the spec case ID. Tests build with `cobc -debug`, so a
subscript out of range stops the test. `tests/unit/NAME.cut` tests
`games/NAME/RULES.cbl`. Results: `build/test-results/unit-NAME.xml` (JUnit).

## The replay

`make games` plays every game twice, in the player and in GnuCOBOL: its demo,
then 3,600 ticks of random keys from a fixed seed. Every shared number has to be
equal after every tick. This is the property test here. It finds a field too
small for its number, a subscript out of range, and places where cobgl and
GnuCOBOL read COBOL differently. `tests/jam/contract.test.mjs` plants such
faults and expects them to be found.

## Golden tests

Each line of `tests/golden/NAME.txt` is a tick and every shared number after it,
once a second of the demo. If you change a game on purpose, look at the
difference, then `make golden-write`.

## Mutation testing

`tools/mutate.py` makes one small change at a time to the files in
`quality.mutation.targets` (swap `<` for `<=`, `ADD` for `SUBTRACT`, `AND` for
`OR`, a literal off by one, delete a statement), runs `make test-fast` on a
scratch copy, and counts which mutants the tests kill. The score must stay at or
above `quality.mutation.min_score` in `project.yaml`.

A survivor is a behaviour no test checks. Kill it with a test, or, if no
input could tell the mutant from the original, list it in
`tests/mutation/equivalent.txt` with the reason.

## In a browser

No test in CI opens a browser. After changing `player/` or `site/`, run
`make play` and try a game with keys and with touch, edit its COBOL, break it,
and open the unzipped kit.

## Spec traceability

`make check-specs` fails if a case in an implemented spec has no test that
names it, or a test names a case no spec defines.

## Coverage

Not measured. cobcov builds programs with cobol2rust, which has no
`FUNCTION MOD` yet, and every game rolls dice with it (ADR-012). Mutation testing
is the stronger check in any case: a line no test runs has mutants that survive.

## Rules

- Every bug fix comes with a test that failed before the fix.
- Never delete, skip or weaken a test to get green.
- Assert exact values.
