# Implementation: jam-contract

- **Code:** `src/copy/`, `player/machine.js`, `jam/`
- **Tests:** `tests/jam/contract.test.mjs`, `tests/jam/draw.test.mjs`
- **Mutation score:** not measured for JavaScript or SCENE; `tools/mutate.py`
  covers RULES programs only
- **Deviations from the spec:** none
- **Follow-ups:** SCENE is compared with GnuCOBOL only by compiling it. Its
  pixels come from floating point, where compilers may differ in the last digit.
