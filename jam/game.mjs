// SPDX-License-Identifier: MIT
// Read a game's folder, and say what is wrong with it.
import fs from 'node:fs';
import path from 'node:path';
import { compile, CobolError } from '../third_party/cobgl/cobgl.js';
import { Machine, compileScene, parseDemo, demoKeys, KEYS } from '../player/machine.js';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const KINDS = ['entry', 'example', 'starter'];
const JAM_BOOKS = ['JAMCTL', 'JAMSCR', 'JAMINK', 'JAMDRAW'];
export const REQUIRED = ['game.json', 'RULES.cbl', 'SCENE.cbl', 'demo.txt'];
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');

export function gameNames(root = ROOT) {
  return fs.readdirSync(path.join(root, 'games'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
}

export function checkInfo(info, name, copybooks) {
  const bad = [], str = (k, max) => { if (typeof info[k] !== 'string' || !info[k].trim() || info[k].length > max) bad.push(`"${k}" must be text, at most ${max} characters`); };
  if (!info || typeof info !== 'object' || Array.isArray(info)) return ['it must be a JSON object'];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) bad.push(`the folder name ${name} must be lowercase-with-dashes`);
  str('title', 40); str('blurb', 300); str('license', 40);
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(info.author ?? '')) bad.push('"author" must be your GitHub user name, with no @');
  if (!KINDS.includes(info.kind)) bad.push(`"kind" must be one of ${KINDS.join(', ')}; yours is "entry"`);
  const keys = Object.entries(info.controls ?? {});
  if (!keys.length || keys.some(([k, v]) => !KEYS.includes(k) || typeof v !== 'string' || !v.trim())) bad.push(`"controls" must say what each key you use does, from ${KEYS.join(' ')}`);
  if (JSON.stringify([...(info.copybooks ?? [])].sort()) !== JSON.stringify([...copybooks].sort())) bad.push(`"copybooks" must list your .cpy files: ${JSON.stringify(copybooks)}`);
  for (const b of copybooks) if (JAM_BOOKS.includes(b)) bad.push(`${b}.cpy is the kit's copybook. Give yours another name`);
  const known = ['title', 'blurb', 'license', 'author', 'kind', 'controls', 'copybooks'];
  for (const k of Object.keys(info)) if (!known.includes(k)) bad.push(`"${k}" is not a field this file has`);
  return bad;
}

export function readGame(name, root = ROOT) {
  const dir = path.join(root, 'games', name), missing = REQUIRED.filter(f => !fs.existsSync(path.join(dir, f)));
  if (missing.length) throw new Error(`games/${name}: no ${missing.join(', ')}. Copy games/starter to start from a whole one.`);
  const own = fs.readdirSync(dir).filter(f => f.endsWith('.cpy')).map(f => f.slice(0, -4)).sort();
  const books = {};
  for (const b of JAM_BOOKS) books[b] = read(root, 'src/copy', b + '.cpy');
  for (const b of own) books[b] = read(dir, b + '.cpy');
  let info; try { info = JSON.parse(read(dir, 'game.json')); } catch (e) { throw new Error(`games/${name}/game.json: ${e.message}`); }
  return { name, dir, own, books, info, rules: read(dir, 'RULES.cbl'), scene: read(dir, 'SCENE.cbl'), demo: read(dir, 'demo.txt') };
}

const place = (game, e) => {
  const file = /\.\w+$/.test(e.file) ? e.file : e.file + '.cpy';
  return `${game.own.includes(e.file) || file !== e.file + '.cpy' ? `games/${game.name}` : 'src/copy'}/${file}:${e.line}: ${e.message}`;
};

// SCENE as JavaScript, for looking at a picture without a GPU.
export function render(game, machine, width, height) {
  const { code } = compile(game.scene, { books: game.books, target: 'js', file: 'SCENE.cbl' }), { L, RUN } = new Function(code)();
  Object.assign(L, machine.L, { SCREEN_W: width, SCREEN_H: height, CLOCK: machine.ticks / 60 });
  const out = new Float64Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    L.PIXEL_X = x + 0.5; L.PIXEL_Y = height - y - 0.5; L.OUT_R = L.OUT_G = L.OUT_B = 0;
    RUN();
    out.set([L.OUT_R, L.OUT_G, L.OUT_B], (y * width + x) * 3);
  }
  return out;
}

// Everything that can be checked without GnuCOBOL. Returns the problems, and
// the compiled game when there are none.
export function checkGame(name, root = ROOT) {
  let game;
  try { game = readGame(name, root); } catch (e) { return { problems: [e.message] }; }
  const problems = checkInfo(game.info, name, game.own).map(p => `games/${name}/game.json: ${p}`);
  const attempt = f => { try { return f(); } catch (e) { problems.push(e instanceof CobolError ? place(game, e) : `games/${name}: ${e.message}`); } };
  const machine = attempt(() => new Machine(game.rules, game.books));
  const steps = attempt(() => parseDemo(game.demo));
  const scene = machine && attempt(() => compileScene(game.scene, game.books, machine.rules));
  if (steps) {
    const ticks = steps.reduce((a, s) => a + s.ticks, 0);
    if (ticks < 120 || ticks > 7200) problems.push(`games/${name}/demo.txt: it lasts ${(ticks / 60).toFixed(1)} seconds. The gallery wants 2 to 120.`);
  }
  if (machine && steps && scene) attempt(() => {
    let played = false;
    for (const held of demoKeys(steps)) { machine.tick(held); played ||= machine.phase === 1; }
    if (!played) problems.push(`games/${name}/demo.txt: nobody ever starts playing (PHASE-PLAY never happens).`);
    const px = render(game, machine, 40, 30), seen = new Set();
    for (let i = 0; i < px.length; i += 3) seen.add([px[i], px[i + 1], px[i + 2]].map(v => Math.round(v * 20)).join());
    if (px.some(v => !Number.isFinite(v))) problems.push(`games/${name}/SCENE.cbl: some pixels are not a number at the end of the demo.`);
    if (seen.size < 3) problems.push(`games/${name}/SCENE.cbl: the screen is blank at the end of the demo.`);
  });
  return { problems, game, machine, steps, scene };
}
