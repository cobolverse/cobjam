# Test cases: jam-contract

All in `tests/jam/contract.test.mjs` and `tests/jam/draw.test.mjs`.

| ID | Case | Expected |
|---|---|---|
| TC-JAM-001 | A key pressed, held, let go, pressed again | 2, 1, 0, 2 |
| TC-JAM-002 | A new machine, some CALLs, a reset | zeros, kept values, zeros |
| TC-JAM-003 | A COMP-1 field shared by RULES | refused, by name |
| TC-JAM-004 | LINKAGE and USING differ, or JAMCTL is missing | refused, by name |
| TC-JAM-005 | SCENE reads an unknown record, or one laid out differently | refused, by name |
| TC-JAM-006 | Demo lines, good and bad | parsed; a bad one gives its line |
| TC-JAM-007 | A recorded game, played again | the same state |
| TC-JAM-008 | Each field of `game.json`, wrong in turn | one problem, naming it |
| TC-JAM-009 | Files missing | named |
| TC-JAM-010 | Demos that never start, 119, 120, 7,200 and 7,201 ticks long | refused, refused, fine, fine, refused |
| TC-JAM-011 | A screen of one colour, or with pixels that aren't numbers | refused |
| TC-JAM-012 | A compile error in RULES, SCENE or a copybook | file and line |
| TC-JAM-013 | GnuCOBOL and cobgl given different programs | tick and field named |
| TC-JAM-014 | A subscript out of range | GnuCOBOL's stop is reported |
| TC-JAM-015 | The check on a game that isn't ready, and one that is | exit 1, exit 0 |
| TC-DRAW-001 | A disc | full, half on the edge, empty |
| TC-DRAW-002 | A ring | SHAPE-W wide, hollow |
| TC-DRAW-003 | A box, square and rounded | edges in place, corner cut |
| TC-DRAW-004 | Digits 0 to 9 | the right segments, zeros in front |
| TC-DRAW-005 | A glow | fades with distance |
