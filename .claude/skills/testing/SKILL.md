---
name: testing
description: Write tests for this COBOL repo that prove a spec and kill mutants - cutlass unit tests, node tests, golden tests. Use when adding a feature, fixing a bug, or when make mutation reports survivors.
---
<!-- Generated from .agents/skills/testing/SKILL.md by tools/sync_agents.py. Edit the source, then run make sync-agents. -->

# Testing

## Purpose

Tests here have one job: fail when the code is wrong. Coverage shows a line
ran; `make mutation` shows whether any test would notice it being wrong.

## When to use

- Implementing a spec (write the tests first).
- Fixing a bug (the regression test comes before the fix).
- `make mutation` lists survivors, or `make check-specs` lists untested cases.

## Read first

- The spec's `TEST-CASES.md` and `SPEC.md`.
- `tests/unit/starter.cut` (the house style) and `docs/TESTING.md`.

## Procedure

1. **One test per spec case.** Title it with the ID:
   `TESTCASE "TC-PUNCH-012 what it checks"`. Put cases in `BEFORE-EACH`-reset state.
2. **Assert exact values**, every output field the case is about:
   `EXPECT HEAD-AT TO BE 399`, `EXPECT PHASE-OVER TO BE TRUE`, not just
   that something moved.
3. **Boundaries both sides**: the last valid and first invalid length, the
   first and last column, 0.
4. **Run it and watch it fail** before the code exists (or with the bug in).
5. `make test`, then `make mutation`. For each survivor:
   - write the test that tells the mutant from the original (the survivor
     shows the exact change), or
   - if no input can tell them apart, add its key to
     `tests/mutation/equivalent.txt` with a trailing `# reason` comment. Be honest: an
     equivalent entry that hides a real gap is a bug.
6. The player, the checks and the site: a node test in `tests/jam/`, with the
   case ID in its title. To test that a check catches something, break a copy of
   the starter with `brokenStarter`.
7. A kit game changed on purpose: read the change in how its demo plays, then
   `make golden-write`.

## Commands

```sh
make unit                     # cutlass suites
make jam                      # node tests
make golden
make mutation                 # JOBS=n for parallelism
tools/mutate.py --list        # every mutant and its key
make check-specs
```

## Output

Tests that fail on the bug or the missing feature, pass after it, and leave
`make mutation` at or above `quality.mutation.min_score`.

## Restrictions

- Never delete, skip or weaken a test to make the suite pass.
- Never change an expected value to match the code unless the spec says the
  old value was wrong; say so in the PR.
- Don't test through `MAIN-LOGIC` (it `GOBACK`s); `PERFORM` the paragraph.
