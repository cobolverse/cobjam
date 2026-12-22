// SPDX-License-Identifier: MIT
// A game with no screen: RULES.cbl compiled to JavaScript, CALLed once a tick.
// The browser and the checks share it, so what is checked is what you play.
import { compile, CobolError } from '../third_party/cobgl/cobgl.js';

export { CobolError };
export const KEYS = ['LEFT', 'RIGHT', 'UP', 'DOWN', 'A', 'B'];
export const TICKS_PER_SECOND = 60;

const count = f => f.dims.reduce((a, b) => a * b, 1);
const fail = (message, file) => { throw new CobolError(message, { line: 1, file }); };

// The names after PROCEDURE DIVISION USING. cobgl doesn't need them, but
// GnuCOBOL does: a record left out there has no storage.
export function usingList(source) {
  const code = source.split(/\r?\n/).filter(l => !/[*/]/.test(l[6] ?? ' ')).map(l => l.slice(7, 72)).join(' ');
  const m = /PROCEDURE\s+DIVISION\s+USING\s+([^.]*)\./i.exec(code);
  return m ? m[1].trim().toUpperCase().split(/[\s,]+/) : [];
}

function checkUsing(program, source, file) {
  const have = usingList(source);
  for (const { name } of program.linkage) {
    if (!have.includes(name)) fail(`${name} is in the LINKAGE SECTION but not in PROCEDURE DIVISION USING.`, file);
  }
  for (const name of have) {
    if (!program.linkage.some(r => r.name === name)) fail(`PROCEDURE DIVISION USING names ${name}, which is not a record in the LINKAGE SECTION.`, file);
  }
}

export function compileRules(source, books) {
  const rules = compile(source, { books, target: 'js', file: 'RULES.cbl' });
  checkUsing(rules, source, 'RULES.cbl');
  for (const need of ['JAM-KEYS', 'JAM-PANEL']) {
    if (!rules.linkage.some(r => r.name === need)) fail(`RULES needs COPY JAMCTL in its LINKAGE SECTION (${need} is missing).`, 'RULES.cbl');
  }
  for (const f of rules.linkage.flatMap(r => r.fields)) {
    if (f.type !== 'int') fail(`${f.name} is a COMP-1 or COMP-2 field that RULES shares. Shared fields are whole numbers (PIC 9 or PIC S9), so that every compiler plays the same game.`, 'RULES.cbl');
  }
  return rules;
}

// SCENE may read what the cabinet gives it and what RULES leaves behind.
export function compileScene(source, books, rules, target = 'glsl') {
  const scene = compile(source, { books, target, file: 'SCENE.cbl' });
  checkUsing(scene, source, 'SCENE.cbl');
  const shared = new Map(rules.linkage.map(r => [r.name, r]));
  for (const r of scene.linkage) {
    if (['JAM-SCREEN', 'PIXEL', 'COLOR-OUT'].includes(r.name)) continue;
    const twin = shared.get(r.name);
    if (!twin) fail(`SCENE reads ${r.name}, but RULES has no record called that.`, 'SCENE.cbl');
    if (JSON.stringify(twin.fields) !== JSON.stringify(r.fields)) fail(`${r.name} is laid out differently in RULES and SCENE. Put it in a copybook and COPY it in both.`, 'SCENE.cbl');
  }
  return scene;
}

export class Machine {
  constructor(source, books) {
    this.rules = compileRules(source, books);
    this.reset();
  }
  reset() {
    const { L, RUN } = new Function(this.rules.code)();
    this.L = L; this.run = RUN; this.ticks = 0; this.down = new Set();
  }
  // held: a Set of names from KEYS. 2 is newly pressed, 1 still held.
  tick(held) {
    for (const k of KEYS) this.L['KEY_' + k] = held.has(k) ? (this.down.has(k) ? 1 : 2) : 0;
    this.down = new Set(held);
    this.run();
    this.ticks++;
  }
  get phase() { return this.L.PANEL_PHASE; }
  get score() { return this.L.PANEL_SCORE; }
  get beep() { return this.L.PANEL_BEEP > 0 ? { pitch: this.L.PANEL_PITCH, ms: this.L.PANEL_BEEP } : null; }
  // Every shared number, in LINKAGE order: what two compilers must agree on.
  fields() { return this.rules.linkage.flatMap(r => r.fields.map(f => ({ ...f, record: r.name, count: count(f) }))); }
  state() { return this.fields().flatMap(f => f.count > 1 ? Array.from(this.L[f.id]) : [this.L[f.id]]); }
}

/* A demo is a game as key presses: one line per change, "ticks keys", with -
   for no keys. "30 LEFT A" holds both for half a second. # starts a comment. */
export function parseDemo(text) {
  const steps = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) return;
    const [n, ...keys] = line.split(/\s+/);
    const ok = /^\d+$/.test(n) && +n > 0 && keys.length && (keys[0] === '-' ? keys.length === 1 : keys.every(k => KEYS.includes(k)));
    if (!ok) throw new CobolError(`"${line}" is not "ticks keys", such as "30 LEFT A" or "12 -".`, { line: i + 1, file: 'demo.txt' });
    steps.push({ ticks: +n, held: new Set(keys[0] === '-' ? [] : keys) });
  });
  return steps;
}

export function* demoKeys(steps) {
  for (const s of steps) for (let i = 0; i < s.ticks; i++) yield s.held;
}

export class Recorder {
  constructor() { this.lines = []; }
  add(held) {
    const keys = KEYS.filter(k => held.has(k)).join(' ') || '-';
    const last = this.lines.at(-1);
    if (last?.keys === keys) last.ticks++; else this.lines.push({ ticks: 1, keys });
  }
  get ticks() { return this.lines.reduce((a, l) => a + l.ticks, 0); }
  text() { return this.lines.map(l => `${l.ticks} ${l.keys}`).join('\n') + '\n'; }
}
