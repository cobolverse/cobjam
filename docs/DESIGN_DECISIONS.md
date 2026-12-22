# Design decisions

Short architecture decision records. Newest last; never rewrite an accepted
one, supersede it.

## ADR-001: Make is the only interface

**Status:** accepted, 2026-12-20

Every action a person, an agent or CI takes is a `make` target, listed in
`project.yaml: commands`. CI runs the same targets. An agent never has to work
out how to build or test, and "passes locally" means "passes in CI".
Alternatives: `just` (one more tool to install), per-language commands (every
repository different).

## ADR-002: Facts in project.yaml, checked against the code

**Status:** accepted, 2026-12-20

Architecture, commands, thresholds and protected paths live in one YAML file
with a JSON Schema. The checks read it, so it can't drift from the code
without CI failing. Prose docs explain; they are not the source of truth.

## ADR-003: Mutation testing is a required check

**Status:** accepted, 2026-12-20

Coverage shows code ran; mutation testing shows the tests would notice it
being wrong, which is the question that matters for AI-written tests. No
mutation tool supports COBOL, so `tools/mutate.py` implements the common
operators (relational, arithmetic, logical, literal, statement deletion).
On the sample it found five real gaps the first tests missed.

## ADR-004: Vendor cutlass, fetch cobcov

**Status:** accepted, 2026-12-20

cutlass is one dependency-free Python file used by every test run, so it is
vendored with its commit recorded (offline, reproducible). cobcov needs Rust
and cobol2rust, so the coverage job installs it with its pinned GitHub Action
and local runs are optional.

## ADR-005: Stay in the portable COBOL subset in src/lib

**Status:** from cob_template, 2026-12-20; superseded here by ADR-009

Coverage runs the code through cobol2rust, which doesn't support `COMP`
fields or class conditions yet. The library avoids both, so the same code runs
on GnuCOBOL and cobol2rust. Revisit when cobol2rust supports them.

## ADR-006: Agent instructions are not a security boundary

**Status:** accepted, 2026-12-20

`AGENTS.md` asks; CI, the ruleset, CODEOWNERS and hooks enforce. Every rule
that matters has an enforcing check named next to it, and the guard hook only
exists to make an agent stop and ask before CI would fail it anyway.

## ADR-007: One source for agent roles and skills

**Status:** accepted, 2026-12-20

Copilot reads `.github/agents/` and `.agents/skills/`; Claude Code reads
`.claude/`. `tools/sync_agents.py` generates the Claude copies, and
`make check-standard` fails if they're stale. No symlinks, which break on
Windows checkouts.

## ADR-008: GnuCOBOL 3.2 on Ubuntu 26.04

**Status:** accepted, 2026-12-20

The devcontainer and every CI job run Ubuntu 26.04, whose `gnucobol3`
package is GnuCOBOL 3.2. One plain `apt install gnucobol3` gives the same
compiler everywhere, with no PPA or source build, and 26.04 is the current
LTS (`ubuntu-latest` on GitHub). `make setup` refuses anything older than
3.2, and anything from the `gnucobol4` development snapshot.

## ADR-009: Games use the COBOL that cobgl and GnuCOBOL share

**Status:** accepted, 2026-12-22

Players get cobgl's version of a game, and GnuCOBOL is the reference for what
the COBOL means. The replay compares the two, so a game may use whatever both
do. Shared fields are whole numbers, because floating point differs between
them.

## ADR-010: The player and the checks have no dependencies

**Status:** accepted, 2026-12-22

The kit has to run years from now from an unzipped folder. So the player is
plain JavaScript modules, cobgl is vendored at a recorded commit, and nothing is
fetched from another host. Node runs the checks without npm.

## ADR-011: Entries skip the process

**Status:** accepted, 2026-12-22

Specs, unit tests and run reports are for the kit, which many games depend on. A
game depends on nothing but itself, so an entry needs the check and a person's
review.

## ADR-012: No coverage job

**Status:** accepted, 2026-12-22; supersedes the cobcov half of ADR-004

cob_template measures coverage with cobcov, which needs cobol2rust to compile the
program. cobol2rust refuses `FUNCTION MOD`, and writing the games around that
would make the starter harder to read. Bring the job back when cobol2rust has it.
