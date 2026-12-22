// SPDX-License-Identifier: MIT
// specs/implemented/jam-contract: what the player gives a game, and what
// the check says about one that breaks the contract.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { Machine, Recorder, demoKeys, parseDemo } from '../../player/machine.js';
import { ROOT, checkGame, checkInfo } from '../../jam/game.mjs';
import { Replayer, hasCobc } from '../../jam/replay.mjs';
import { brokenStarter, starter } from './help.mjs';

const problems = (edits, name) => checkGame(name ?? 'starter', brokenStarter(edits, name)).problems.join('\n');
const cobc = { skip: !hasCobc() && !process.env.CI && 'no cobc here' };

test('TC-JAM-001 a key is 2 when pressed, 1 while held, 0 when up', () => {
  const { rules, books } = starter(), m = new Machine(rules, books), seen = [];
  for (const held of [[], ['A'], ['A'], ['A', 'LEFT'], ['LEFT'], ['A']]) { m.tick(new Set(held)); seen.push([m.L.KEY_A, m.L.KEY_LEFT]); }
  assert.deepEqual(seen, [[0, 0], [2, 0], [1, 0], [1, 2], [0, 1], [2, 0]]);
});

test('TC-JAM-002 numbers start at zero, last between CALLs, and reset clears them', () => {
  const { rules, books } = starter(), m = new Machine(rules, books);
  assert.ok(m.state().every(v => v === 0));
  m.tick(new Set(['A'])); m.tick(new Set()); m.tick(new Set());
  assert.equal(m.phase, 1); assert.equal(m.L.HEAD_AT, 6);
  m.reset();
  assert.equal(m.ticks, 0); assert.ok(m.state().every(v => v === 0));
});

test('TC-JAM-003 a shared field must be a whole number', () => {
  assert.match(problems({ 'STATE.cpy': s => s.replace(/(HEAD-AT +)PIC [^.]*/, '$1COMP-1') }), /HEAD-AT is a COMP-1 or COMP-2 field that RULES shares/);
});

test('TC-JAM-004 LINKAGE and USING must name the same records', () => {
  assert.match(problems({ 'RULES.cbl': s => s.replace('JAM-PANEL PUNCH CARD.', 'JAM-PANEL PUNCH.') }), /CARD is in the LINKAGE SECTION but not in PROCEDURE DIVISION USING/);
  assert.match(problems({ 'RULES.cbl': s => s.replace('PUNCH CARD.', 'PUNCH CARD DECK.') }), /USING names DECK/);
  const lone = ['IDENTIFICATION DIVISION.', 'PROGRAM-ID. RULES.', 'DATA DIVISION.', 'LINKAGE SECTION.', '01  ODDMENTS.', '    05  ODD-TICKS               PIC 9(4).',
    'PROCEDURE DIVISION USING ODDMENTS.', 'MAIN-LINE.', '    ADD 1 TO ODD-TICKS', '    GOBACK.'].map(l => ' '.repeat(7) + l).join('\n');
  assert.match(problems({ 'RULES.cbl': () => lone }), /RULES needs COPY JAMCTL .*JAM-KEYS is missing/);
});

test('TC-JAM-005 SCENE sees only what RULES has, laid out the same', () => {
  const extra = '       01  SECRET.\n           05  HIDDEN-NUMBER           PIC 9(4).\n';
  assert.match(problems({ 'SCENE.cbl': s => s.replace('       COPY STATE.\n', '       COPY STATE.\n' + extra).replace('PUNCH CARD.', 'PUNCH CARD\n           SECRET.') }), /SCENE reads SECRET, but RULES has no record called that/);
  assert.match(problems({ 'SCENE.cbl': s => s.replace('       COPY STATE.\n', fs.readFileSync(path.join(ROOT, 'games/starter/STATE.cpy'), 'utf8').replace(/( +05 +)MISSES( .*)/, '$1MISSES$2\n$1MISSES-TOO                  PIC 9.')) }), /PUNCH is laid out differently in RULES and SCENE/);
});

test('TC-JAM-006 a demo is "ticks keys" lines, and a bad one says where', () => {
  const steps = parseDemo('# a comment\n30 LEFT A\n\n12 -   # and another\n');
  assert.deepEqual(steps.map(s => [s.ticks, [...s.held]]), [[30, ['LEFT', 'A']], [12, []]]);
  assert.equal([...demoKeys(steps)].length, 42);
  for (const bad of ['LEFT', '0 A', '-3 A', '5', '5 - A', '5 JUMP', '1.5 A']) {
    assert.throws(() => parseDemo('9 -\n' + bad), e => e.line === 2 && e.file === 'demo.txt', bad);
  }
});

test('TC-JAM-007 a recording plays the same game again', () => {
  const { rules, books } = starter(), live = new Machine(rules, books), rec = new Recorder();
  for (let t = 0; t < 900; t++) { const held = new Set(t === 3 || t % 41 < 5 ? ['A'] : t % 7 ? [] : ['B', 'LEFT']); live.tick(held); rec.add(held); }
  assert.equal(rec.ticks, 900);
  const again = new Machine(rules, books);
  for (const held of demoKeys(parseDemo(rec.text()))) again.tick(held);
  assert.deepEqual(again.state(), live.state());
  assert.ok(live.phase > 0);
});

test('TC-JAM-008 game.json: every field is checked', () => {
  const good = starter().info;
  assert.deepEqual(checkInfo(good, 'my-game', ['STATE']), []);
  assert.deepEqual(checkInfo({ ...good, title: 'x'.repeat(40), blurb: 'x'.repeat(300) }, 'my-game', ['STATE']), []);
  const bad = {
    title: ['', 'x'.repeat(41), 7], blurb: [undefined, 'x'.repeat(301)], license: [''], author: ['@me', '', 'a--b', undefined], kind: ['game', undefined],
    controls: [{}, { FIRE: 'Shoot' }, { A: '' }, undefined], copybooks: [[], ['STATE', 'MORE'], undefined], colour: ['red'],
  };
  for (const [k, values] of Object.entries(bad)) for (const v of values) {
    const found = checkInfo({ ...good, [k]: v }, 'my-game', ['STATE']);
    assert.equal(found.length, 1, `${k}: ${JSON.stringify(v)} gives ${JSON.stringify(found)}`);
    assert.match(found[0], new RegExp(`"${k}"`));
  }
  assert.match(checkInfo(good, 'My_Game', ['STATE'])[0], /lowercase-with-dashes/);
  assert.match(checkInfo({ ...good, copybooks: ['JAMCTL'] }, 'my-game', ['JAMCTL'])[0], /the kit's copybook/);
  assert.deepEqual(checkInfo([], 'my-game', []), ['it must be a JSON object']);
  assert.match(problems({ 'game.json': s => s.replace('"MIT",', '"MIT"') }), /game\.json: /);
});

test('TC-JAM-009 a missing file is named', () => {
  assert.match(problems({ 'demo.txt': () => null, 'SCENE.cbl': () => null }), /games\/starter: no SCENE\.cbl, demo\.txt\./);
});

test('TC-JAM-010 the demo must start a game and last 2 to 120 seconds', () => {
  assert.match(problems({ 'demo.txt': () => '300 -\n' }), /nobody ever starts playing/);
  assert.match(problems({ 'demo.txt': () => '5 -\n3 A\n111 -\n' }), /it lasts 2\.0 seconds|2 to 120/);
  assert.equal(problems({ 'demo.txt': () => '5 -\n3 A\n112 -\n' }), '');
  assert.equal(problems({ 'demo.txt': () => '5 -\n3 A\n7192 -\n' }), '');
  assert.match(problems({ 'demo.txt': () => '5 -\n3 A\n7193 -\n' }), /2 to 120/);
});

test('TC-JAM-011 a blank or broken screen is caught', () => {
  assert.match(problems({ 'SCENE.cbl': s => s.replace(/           GOBACK\./, '           MOVE 0.5 TO OUT-R OUT-G OUT-B\n           GOBACK.') }), /the screen is blank/);
  assert.match(problems({ 'SCENE.cbl': s => s.replace(/           GOBACK\./, '           COMPUTE OUT-R = FUNCTION SQRT(0 - 1 - OUT-G)\n           GOBACK.') }), /not a number/);
});

test('TC-JAM-012 a compile error names the file and the line', () => {
  assert.match(problems({ 'RULES.cbl': s => s.replace('PERFORM MOVE-HEAD', 'PERFORM MOVE-HAED') }), /^games\/starter\/RULES\.cbl:\d+: .*MOVE-HAED/);
  assert.match(problems({ 'STATE.cpy': s => s.replace(/(HEAD-AT +PIC )[^.]*/, '$1X(3)') }), /^games\/starter\/STATE\.cpy:\d+: /);
  assert.match(problems({ 'SCENE.cbl': s => s.replace('PERFORM DRAW-CARD', 'PERFORM DRAW-CRAD') }), /^games\/starter\/SCENE\.cbl:\d+: /);
});

test('TC-JAM-013 a game that plays differently in GnuCOBOL is caught', cobc, () => {
  const game = starter(), steps = parseDemo(game.demo);
  const same = new Replayer(game);
  try { assert.equal(same.demo(steps), null); assert.equal(same.random(600, 7), null); } finally { same.close(); }
  // The file GnuCOBOL compiles keeps the 3; what cobgl gets says 4.
  const other = new Replayer({ ...game, rules: game.rules.replace('MOVE 3 TO HEAD-STEP', 'MOVE 4 TO HEAD-STEP') });
  try { assert.match(other.demo(steps), /^tick \d+: HEAD-STEP is 3 in GnuCOBOL and 4 in cobgl$/); } finally { other.close(); }
});

test('TC-JAM-014 a subscript out of range stops the replay', cobc, () => {
  const root = brokenStarter({ 'RULES.cbl': s => s.replace('UNTIL SPOT > 40', 'UNTIL SPOT > 41') });
  const { game, steps } = checkGame('starter', root), r = new Replayer(game, root);
  try { assert.match(r.demo(steps), /^GnuCOBOL stopped at tick \d+: .*HOLE/s); } finally { r.close(); }
});

test('TC-JAM-015 the check exits 1 when a game is not ready', () => {
  const run = name => spawnSync(process.execPath, [path.join(ROOT, 'jam/check.mjs'), name], { encoding: 'utf8' });
  const bad = run('no-such-game');
  assert.equal(bad.status, 1); assert.match(bad.stdout, /FAIL {2}no-such-game\n.*Copy games\/starter/); assert.match(bad.stdout, /1 of 1 not ready/);
  assert.equal(run('starter').status, 0);
});
