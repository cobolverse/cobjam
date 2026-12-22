# Test cases: vacuum-column

TC-VAC-001 to 015 are in `tests/unit/vacuum-column.cut`.

| ID | Case | Expected |
|---|---|---|
| TC-VAC-001 | A while waiting | reel 1, three tapes, loops at 5000 |
| TC-VAC-002 | Full and empty reels | push 3 and 7, then 6 and 3 |
| TC-VAC-003 | Letting go; the fastest | down to 0, up to 150; the picture's angle wraps |
| TC-VAC-004 | The head | rests, speeds up by 9, doubles on a fast block |
| TC-VAC-005 | Reels 2, 10 and 11 | faster, then no faster |
| TC-VAC-006 | Head and reels at different speeds | the loops take the difference |
| TC-VAC-007 | A frame passes | its kind times the lamps |
| TC-VAC-008 | The end of a block, and the middle | a stop, no stop |
| TC-VAC-009 | Frame 160 | 50 points and the next reel |
| TC-VAC-010 | Gaps and blocks | 3 long; 5 to 16 long |
| TC-VAC-011 | The green, at each edge | lamps every 180 ticks, up to 5; out outside |
| TC-VAC-012 | Each of the four breaks | its number, a tape fewer, the last ends the game |
| TC-VAC-013 | A loop past its end | stops at the end |
| TC-VAC-014 | After a break | a pause, then loops at 5000 and the reel goes on |
| TC-VAC-015 | Close to each end | high chirp, low chirp, or none |
| TC-VAC-016 | The demo | plays as saved in `tests/golden/vacuum-column.txt` |
