# Test cases: starter-game

TC-PUNCH-001 to 009 are in `tests/unit/starter.cut`.

| ID | Case | Expected |
|---|---|---|
| TC-PUNCH-001 | A while waiting | a clean game |
| TC-PUNCH-002 | Waiting | only the dice change |
| TC-PUNCH-003 | Each end of the card | the head turns round |
| TC-PUNCH-004 | A on the lit column | hole, point, note, new column |
| TC-PUNCH-005 | A anywhere else, three times | lamps out, then game over |
| TC-PUNCH-006 | Every fifth hole, both directions | faster, never past 9 |
| TC-PUNCH-007 | One column left | that one is lit |
| TC-PUNCH-008 | The fortieth hole | a blank card |
| TC-PUNCH-009 | Flashes | fade to 0 and stay |
| TC-PUNCH-010 | The demo | plays as saved in `tests/golden/starter.txt` |
