# Glossary

**88-level (condition name).** A named value of a data item:
`88 PHASE-PLAY VALUE 1` lets code say `IF PHASE-PLAY` and
`SET PHASE-PLAY TO TRUE`.

**Agent run report.** A JSON record of what an agent did in one task
(`agent-runs/`, `docs/OBSERVABILITY.md`).

**cobc.** The GnuCOBOL compiler. It translates COBOL to C and calls a C compiler.

**cobgl.** cobolverse's COBOL to GLSL and JavaScript compiler
(`third_party/cobgl`).

**cobcov.** cobolverse's COBOL coverage tool.

**Component.** A directory of code with declared dependencies, in
`project.yaml: architecture.components`.

**Copybook.** A file of COBOL source pulled in with `COPY NAME.`; here, the
records and drawing paragraphs games share (`src/copy/*.cpy`), and
each game's own.

**CARS.** The cobolverse AI Repository Standard (`STANDARD.md`).

**cutlass.** cobolverse's COBOL unit test framework (`third_party/cutlass`).

**Demo.** A recorded game, as key presses (`demo.txt`).

**Equivalent mutant.** A code change no input can detect (`x > 9` vs `x >= 9`
when `x` is always even); not counted in the mutation score.

**Eval.** A task with an objective grade, for measuring agents on this repo
(`evals/`, `docs/AGENT-EVALS.md`).

**Fixed format.** Classic COBOL layout: columns 1-6 sequence numbers, 7 an
indicator (`*` comment, `-` continuation), 8-72 code, 73+ ignored.

**GLSL.** The language programs on a graphics card are written in. cobgl turns
SCENE into it.

**Golden test.** Compares how a demo plays with a saved file.

**LINKAGE SECTION.** The data a subprogram receives from its caller
(`PROCEDURE DIVISION USING ...`).

**Kit.** The starter kit: `cobjam-starter.zip`, a game with its player.

**Mutation score.** Killed mutants / (killed + survived).

**Paragraph.** A named block of COBOL statements, run with `PERFORM`.

**PIC (PICTURE).** A field's type and size: `PIC 9(4)` is four decimal digits,
`PIC X(32)` 32 characters. Values that don't fit are truncated silently.

**Protected path.** A path agents may not change without a person's approval
(`project.yaml: protected_paths`).

**Replay.** Playing the same keys in the player and in GnuCOBOL, and comparing
every shared number (`jam/replay.mjs`).

**RULES, SCENE.** The two programs of a game: what happens, and what it looks
like.

**Spec / test case ID.** A spec in `specs/` lists cases like `TC-VAC-007`;
the test proving a case names it.

**Tick.** One CALL of RULES, a sixtieth of a second.

**Subprogram.** A COBOL program run with `CALL`, ending in `GOBACK`.
