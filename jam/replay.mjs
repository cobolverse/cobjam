// SPDX-License-Identifier: MIT
// Play a game twice, with cobgl and with GnuCOBOL, and compare every shared
// number after every tick.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { Machine, usingList, demoKeys, KEYS } from '../player/machine.js';
import { ROOT } from './game.mjs';

export const hasCobc = () => !spawnSync(process.env.COBC ?? 'cobc', ['--version']).error;

// A little generator, so a failure can be played again.
function* randomKeys(ticks, seed) {
  const roll = n => (seed = (seed * 1103515245 + 12345) % 2147483648, Math.floor(seed / 65536) % n);
  let held = new Set(['A']);
  for (let t = 0; t < ticks; t++) {
    if (roll(8) === 0) held = new Set(KEYS.filter(() => roll(3) === 0));
    yield held;
  }
}

const card = (text, area = 11) => ' '.repeat(area) + text;

// A main program with the game's own LINKAGE records as its storage.
export function driver(rules, fields) {
  const link = /^.{6} +LINKAGE +SECTION\.[^\n]*\n([\s\S]*?)^.{6} +PROCEDURE +DIVISION/im.exec(rules);
  if (!link) throw new Error('RULES has no LINKAGE SECTION on a line of its own.');
  const using = usingList(rules), show = [], depth = Math.max(1, ...fields.map(f => f.dims.length));
  for (const f of fields) {
    const subs = f.dims.map((_, i) => `REPLAY-${i + 1}`);
    f.dims.forEach((n, i) => show.push(card(`PERFORM VARYING ${subs[i]} FROM 1 BY 1`), card(`UNTIL ${subs[i]} > ${n}`, 19)));
    show.push(card(`MOVE ${f.name} OF ${f.record}`), ...(subs.length ? [card(`(${subs.join(', ')})`, 15)] : []), card('TO REPLAY-SHOWN', 15),
      card('DISPLAY REPLAY-SHOWN WITH NO ADVANCING'));
    f.dims.forEach(() => show.push(card('END-PERFORM')));
  }
  return [
    card('IDENTIFICATION DIVISION.', 7), card('PROGRAM-ID. REPLAY.', 7), card('DATA DIVISION.', 7), card('WORKING-STORAGE SECTION.', 7),
    card('01  REPLAY-LINE                 PIC X(6).', 7), card('01  REPLAY-SHOWN                PIC -(10)9.', 7),
    ...Array.from({ length: depth }, (_, i) => card(`01  REPLAY-${i + 1}                    PIC 9(9) COMP-5.`, 7)),
    link[1].trimEnd(),
    card('PROCEDURE DIVISION.', 7), card('REPLAY-ALL.', 7),
    ...using.map(u => card(`INITIALIZE ${u}`)),
    card('PERFORM REPLAY-A-TICK UNTIL EXIT'.replace(' UNTIL EXIT', '')), card('PERFORM UNTIL REPLAY-LINE = SPACES'), card('PERFORM REPLAY-A-TICK', 15), card('END-PERFORM'), card('STOP RUN.'),
    card('REPLAY-A-TICK.', 7), card('MOVE SPACES TO REPLAY-LINE'), card('ACCEPT REPLAY-LINE'), card('IF REPLAY-LINE NOT = SPACES'), card('PERFORM REPLAY-CALL', 15), card('END-IF.'),
    card('REPLAY-CALL.', 7),
    ...KEYS.map((k, i) => card(`MOVE REPLAY-LINE(${i + 1}:1) TO KEY-${k}`)),
    card('CALL "RULES" USING'), ...using.map(u => card(u, 15)),
    ...show, card('DISPLAY " ".'),
  ].join('\n') + '\n';
}

export class Replayer {
  constructor(game, root = ROOT) {
    this.game = game; this.machine = new Machine(game.rules, game.books);
    this.fields = this.machine.fields();
    this.dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cobjam-'));
    const main = path.join(this.dir, 'REPLAY.cbl');
    fs.writeFileSync(main, driver(game.rules, this.fields));
    // -debug stops at a subscript out of range, which JavaScript would let by.
    const r = spawnSync(process.env.COBC ?? 'cobc', ['-x', '-debug', '-o', path.join(this.dir, 'replay'), `-I${game.dir}`, `-I${path.join(root, 'src/copy')}`, main, path.join(game.dir, 'RULES.cbl')],
      { encoding: 'utf8', env: { ...process.env, COB_CFLAGS: '-pipe -O1' } });
    if (r.status !== 0) throw new Error(`GnuCOBOL can't compile it:\n${r.stderr.split('\n').filter(l => !/FORTIFY|previous definition/.test(l)).join('\n')}`);
  }
  // Returns null, or what went differently first.
  compare(keys) {
    const { machine, fields } = this;
    machine.reset();
    const lines = [], states = [];
    for (const held of keys) {
      machine.tick(held);
      lines.push(KEYS.map(k => machine.L['KEY_' + k]).join(''));
      states.push(machine.state());
    }
    const r = spawnSync(path.join(this.dir, 'replay'), { input: lines.join('\n') + '\n', encoding: 'utf8', maxBuffer: 1 << 30, timeout: 120000 });
    const width = 11, rows = r.stdout.split('\n');
    for (let t = 0; t < states.length; t++) {
      const row = rows[t] ?? '';
      if (row.length < width * states[t].length) return `GnuCOBOL stopped at tick ${t + 1}: ${(r.stderr || r.error?.message || 'no message').trim()}`;
      const at = states[t].findIndex((v, i) => Number(row.slice(i * width, (i + 1) * width)) !== v);
      if (at < 0) continue;
      let i = at; const f = fields.find(x => i < x.count || (i -= x.count, false));
      return `tick ${t + 1}: ${f.name}${f.count > 1 ? `, element ${i + 1},` : ''} is ${Number(row.slice(at * width, (at + 1) * width))} in GnuCOBOL and ${states[t][at]} in cobgl`;
    }
    return null;
  }
  demo(steps) { return this.compare(demoKeys(steps)); }
  random(ticks, seed) { return this.compare(randomKeys(ticks, seed)); }
  close() { fs.rmSync(this.dir, { recursive: true }); }
}
