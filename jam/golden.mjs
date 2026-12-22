#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Does each demo still play the way it did? tests/golden/GAME.txt has every
// shared number once a second, and at the end.
//
//   node jam/golden.mjs            compare
//   node jam/golden.mjs --write    after changing a game on purpose
import fs from 'node:fs';
import path from 'node:path';
import { readGame, ROOT } from './game.mjs';
import { Machine, parseDemo, demoKeys, TICKS_PER_SECOND } from '../player/machine.js';

const DIR = path.join(ROOT, 'tests/golden');

export function trace(game) {
  const machine = new Machine(game.rules, game.books), out = [];
  const show = () => out.push(`${machine.ticks}: ${machine.state().join(' ')}`);
  for (const held of demoKeys(parseDemo(game.demo))) {
    machine.tick(held);
    if (machine.ticks % TICKS_PER_SECOND === 0) show();
  }
  if (machine.ticks % TICKS_PER_SECOND) show();
  return out;
}

let failed = 0;
for (const file of fs.readdirSync(DIR).filter(f => f.endsWith('.txt'))) {
  const name = file.slice(0, -4), saved = path.join(DIR, file);
  let now;
  try { now = trace(readGame(name)); } catch (e) { now = [`it does not run: ${e.message}`]; }
  const old = fs.readFileSync(saved, 'utf8').trimEnd().split('\n'), notes = old.filter(l => l.startsWith('#'));
  if (process.argv.includes('--write')) { fs.writeFileSync(saved, [...notes, ...now].join('\n') + '\n'); console.log(`  wrote ${saved}`); continue; }
  const want = old.filter(l => !l.startsWith('#'));
  const at = Array.from({ length: Math.max(now.length, want.length) }).findIndex((_, i) => now[i] !== want[i]);
  if (at < 0) console.log(`  ok    ${name}`);
  else { failed++; console.log(`  FAIL  ${name} ${(now[at] ?? want[at]).split(':')[0]} ticks in\n        want ${want[at] ?? '(the end)'}\n        got  ${now[at] ?? '(the end)'}`); }
}
process.exitCode = failed ? 1 : 0;
