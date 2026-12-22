# cobjam

A game jam for games written in COBOL. **[Play the gallery](https://cobolverse.github.io/cobjam/)**

[![The gallery's front page: Vacuum Column, a tape drive you keep from breaking its tape](site/og.jpg)](https://cobolverse.github.io/cobjam/)

A game here is two COBOL programs that share a copybook. `RULES.cbl` keeps the
rules, CALLed 60 times a second. `SCENE.cbl` draws the screen, CALLed for every
pixel on your graphics card. [cobgl](https://github.com/cobolverse/cobgl)
compiles both in the browser, so there is nothing to build, and every game's
page lets you change its COBOL while it runs.

```cobol
      * Back and forth: turn round at each end of the card.
       MOVE-HEAD.
           ADD HEAD-STEP TO HEAD-AT
           IF HEAD-AT > 399
               MOVE 399 TO HEAD-AT
               COMPUTE HEAD-STEP = 0 - HEAD-STEP
           END-IF
```

## Make a game

1. Download [the starter kit](https://cobolverse.github.io/cobjam/cobjam-starter.zip)
   and unzip it. It is a small game that works.
2. Run `python3 -m http.server` in its folder and open <http://localhost:8000>.
   The page reloads the game each time you save a file.
3. Change `RULES.cbl`, `SCENE.cbl` and `STATE.cpy` until it's yours. The kit's
   README, [`site/KIT.md`](site/KIT.md) here, lists every field and drawing
   paragraph.

In a clone of this repository, `make new-game GAME=my-game` and `make play` do
the same.

## Enter it

Open a pull request that adds `games/your-game/`.
[CONTRIBUTING.md](CONTRIBUTING.md) has the steps and the rules. The jam has no
closing date.

`make games GAME=your-game` runs the check that the pull request runs. It plays
your demo and a minute of random keys through cobgl and through GnuCOBOL, and
every number the two programs share has to match after every tick.

## The games

| | |
|---|---|
| [Vacuum Column](https://cobolverse.github.io/cobjam/games/vacuum-column/) | Be the reel motors of a 1960s tape drive. The example. |
| [Starter Punch](https://cobolverse.github.io/cobjam/games/starter/) | Punch the lit column. The game in the kit. |

## Working on the kit

`make setup`, then `make validate`. [`AGENTS.md`](AGENTS.md) is the shortest
description of how the repository works, for people too, and
[`docs/`](docs/ARCHITECTURE.md) has the rest. It was made from
[cob_template](https://github.com/cobolverse/cob_template).

## License

The kit is [MIT](LICENSE). Each game has the license its `game.json` names. The
fonts are IBM Plex, under the Open Font License (`site/fonts/`).
