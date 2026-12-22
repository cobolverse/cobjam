# Product

## What cobjam is for

A game jam for games written in COBOL. Anyone can play the entries, read and
change their COBOL in the page, and start their own from a kit that already
runs. It is on GitHub Pages and needs no server and no install.

Who it's for: people who know COBOL and have never made a game with it; people
who make games and have never seen COBOL; and
[cobgl](https://github.com/cobolverse/cobgl), which gets programs to compile
that its author didn't write.

## What makes an entry

It's original, it's COBOL, and it plays the same under GnuCOBOL and cobgl. The
check decides the last one. A person decides the first when they review the pull
request.

## How the repository is run

cobjam was made from `cobolverse/cob_template`, and keeps its three goals:

1. **Easy for an agent to understand.** Facts live in `project.yaml` and are
   checked against the code, so they can't drift. `AGENTS.md` is the
   onboarding; skills are the procedures.
2. **Hard for an agent to break.** Architecture rules, protected paths,
   warnings-as-errors, pinned actions and the ruleset on `main` are enforced
   by tools, not by asking nicely.
3. **Straightforward to prove a change correct.** One command (`make validate`)
   runs what CI runs. Tests trace to spec cases, mutation testing shows the
   tests would catch wrong code, and every agent writes a run report.

An entry goes through the check and a review, and none of the rest.

## Out of scope

Votes, prizes, a closing date, high scores, more than one player, games that
need text or files.
