---
applyTo: "src/**/*.cpy,games/**/*.cbl,games/**/*.cpy"
---

# COBOL sources

- Fixed format: indicator in column 7, code in columns 8-72, nothing past 72.
  UPPERCASE COBOL words; lowercase only inside literals and comments.
- Start each program with the comment block: what it does, its component in
  `project.yaml`, its spec. Name the file after the `PROGRAM-ID`.
- Games are pure: no DISPLAY, ACCEPT, file I/O or CALL (`make check-architecture`).
- No `GO TO`. Structured `PERFORM`, `EVALUATE`, scope terminators (`END-IF`).
- Numbers only, whole ones in any record RULES shares. `site/KIT.md` says what
  cobgl compiles; `make games` compares it with GnuCOBOL.
- RULES sets `PANEL-PITCH` and `PANEL-BEEP` on every CALL.
- `make lint` compiles with `cobc -Wall -Werror`: warnings are errors.
