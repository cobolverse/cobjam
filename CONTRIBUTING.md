# Contributing

## Entering a game

1. Make it: [the starter kit](https://cobolverse.github.io/cobjam/) or
   `make new-game GAME=your-game`.
2. Put these in `games/your-game/`: `RULES.cbl`, `SCENE.cbl`, your copybooks,
   `demo.txt` and `game.json`. **Copy demo.txt** on the page gives you a
   recording of the game you just played.
3. Run `make games GAME=your-game`, with GnuCOBOL 3.2 and Node 22 installed
   (`make setup`). Or skip this and let the pull request run it.
4. Open a pull request titled `feat(games): add Your Game`. When it's merged, the
   gallery has it.

You don't need a spec, unit tests, a changelog line or a run report for an
entry. Those are for the kit.

The rules:

- It's your own game: not a copy of an existing one, and nothing in it that you
  can't share.
- The game is COBOL. No JavaScript, no images, no sound files.
- It plays the same everywhere, which is what the check is for.
- You choose its license and say so in `game.json`. It has to let this site show
  the game and its source.

AI-assisted entries are welcome. Say so in the pull request.

## Changing the kit

The player, the copybooks, the checks and the site follow the process below,
whoever writes the change.

1. **Open an issue or a spec first** for anything that changes behaviour. Specs
   live in `specs/proposed/` (`specs/README.md`) and a maintainer approves them.
   Bug fixes that restore specified behaviour can go straight to a PR.
2. **Set up**: open the devcontainer, or `make setup` (`docs/DEVELOPMENT.md`).
3. **Branch** from `main`. Commits and the PR title follow
   [Conventional Commits](https://www.conventionalcommits.org):
   `fix(player): ...`, `feat(games): ...`, `test: ...`, `docs: ...`.
4. **Test first.** Every test names the spec case it proves; every bug fix adds
   a test that failed before it (`docs/TESTING.md`).
5. **`make validate`** before you push. If you changed the starter's or Vacuum
   Column's RULES, or the tests, `make mutation` too.
6. **Update** `CHANGELOG.md` (Unreleased), the spec's `IMPLEMENTATION.md`, and
   any doc your change made wrong.
7. **Open a PR** with the template. Agents add their run report
   (`make report`, `docs/OBSERVABILITY.md`).
8. **Review**: CI must be green, and someone other than the author reviews it.
   Changes to protected paths (`project.yaml: protected_paths`) need a
   maintainer's `approved: protected-paths` label.

What you contribute to the kit is licensed under its license (MIT).
