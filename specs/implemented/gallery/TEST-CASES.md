# Test cases: gallery

In `tests/jam/site.test.mjs`.

| ID | Case | Expected |
|---|---|---|
| TC-SITE-001 | Every folder in `games/` | a card, a page, its files unchanged |
| TC-SITE-002 | Every link, script and image on every page | exists |
| TC-SITE-003 | The starter zip, unzipped | every file its page and player ask for |
| TC-SITE-004 | `kit.json` and the zip writer | files exist; another unzip agrees |
| TC-SITE-005 | `make new-game` | an entry; refuses bad and taken names |
