# Changelog

All notable changes to this project are documented here. The format is
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Created from cobolverse/cob_template.
- The contract a game keeps: `RULES.cbl` and `SCENE.cbl`, and the copybooks in
  `src/copy/`.
- The player (`player/`): plays a game in the browser with cobgl, with keys,
  touch and gamepads, and plays its demo when nobody else is.
- The check (`make games`): compiles a game with cobgl, GnuCOBOL and glslang, and
  plays it in both compilers to see that they agree.
- Two games: Starter Punch, which is in the kit, and Vacuum Column.
- The site (`make site`): the gallery, a page for each game with its COBOL to
  edit, and `cobjam-starter.zip`.
