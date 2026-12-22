---
applyTo: "tests/**"
---

# Tests

- Unit tests are cutlass suites (`tests/unit/*.cut`): `TESTCASE "TC-XXX-nnn ..."`,
  `EXPECT`, `BEFORE-EACH`. Tests can `PERFORM` the program's paragraphs.
- Name the spec case in the test title (`TC-VAC-007 ...`). `make check-specs`
  fails if a case in an implemented spec has no test, or a test names a case
  no spec defines.
- A test is good when it kills mutants: run `make mutation` and read the
  survivors. Assert the exact value, not just "something changed".
- Tests of the player, the checks and the site are node tests in `tests/jam/`.
- `tests/golden/` is how each kit game's demo plays. `make golden-write` only after
  a change made on purpose.
- Never delete, skip or loosen a test to get green. If a test is wrong, fix it
  and explain why in the PR.
