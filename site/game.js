// SPDX-License-Identifier: MIT
// One game with its source beside it. Every edit is compiled as you type.
import { Cabinet, fetchGame } from './player/cabinet.js';
import { CobolError } from './player/machine.js';
import { zip } from './player/zip.js';

const $ = s => document.querySelector(s), tabs = $('.tabs'), area = $('.sheet textarea'), numbers = $('.numbers'), verdict = $('.verdict'), undo = $('#undo');
const READONLY = ['JAMCTL', 'JAMINK', 'JAMDRAW', 'JAMSCR'];
const root = new URL('./', import.meta.url).href, name = location.pathname.split('/').filter(Boolean).filter(p => p !== 'index.html').at(-1);

const original = await fetchGame('./', root + 'copy/');
const now = { ...original, books: { ...original.books } };
const sheets = [
  ...['RULES.cbl', 'SCENE.cbl'].map(f => ({ label: f, file: f, get: () => now[f], set: t => { now[f] = t; }, was: original[f] })),
  ...original.own.map(b => ({ label: b + '.cpy', file: b, get: () => now.books[b], set: t => { now.books[b] = t; }, was: original.books[b] })),
  ...READONLY.map(b => ({ label: b, file: b, get: () => now.books[b], fixed: true })),
];
sheets.splice(1, 0, ...sheets.splice(2, original.own.length));      // the copybook goes between the two that share it
let open = sheets[0], error = null, timer;

function gutter() {
  const n = area.value.split('\n').length, bad = error?.sheet === open ? error.line : 0;
  numbers.replaceChildren(...(bad ? [lines(1, bad - 1), Object.assign(document.createElement('b'), { textContent: bad }), '\n', lines(bad + 1, n)] : [lines(1, n)]));
  numbers.scrollTop = area.scrollTop;
}
const lines = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i + '\n').join('');
function show(sheet) {
  open = sheet;
  for (const b of tabs.children) { const on = b.textContent === sheet.label; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  area.value = sheet.get(); area.readOnly = !!sheet.fixed; area.scrollTop = area.scrollLeft = 0;
  gutter();
}
for (const s of sheets) {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: s.label });
  b.setAttribute('role', 'tab'); b.addEventListener('click', () => show(s)); tabs.append(b);
}
tabs.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
  const i = (sheets.indexOf(open) + step + sheets.length) % sheets.length; show(sheets[i]); tabs.children[i].focus();
});
area.addEventListener('scroll', () => { numbers.scrollTop = area.scrollTop; });
area.addEventListener('input', () => { open.set(area.value); gutter(); clearTimeout(timer); timer = setTimeout(compile, 250); });
// Fixed format starts at column 8, so a new line starts where the last one did.
area.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || area.readOnly || e.isComposing) return;
  const from = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1, indent = /^ */.exec(area.value.slice(from, area.selectionStart))[0];
  e.preventDefault(); area.setRangeText('\n' + indent, area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input'));
});

const say = (text, bad) => { verdict.textContent = text; verdict.classList.toggle('bad', !!bad); };
function wrong(e) {
  const sheet = e instanceof CobolError ? sheets.find(s => s.file === e.file || s.label === e.file) : null;
  error = sheet ? { sheet, line: e.line } : null;
  say(sheet ? `${sheet.label}, line ${e.line}: ${e.message}` : e.message, true); gutter();
}
let cabinet;
function compile() {
  const changed = sheets.some(s => !s.fixed && s.get() !== s.was);
  undo.hidden = !changed;
  try {
    const t = performance.now(); cabinet.load({ ...now, books: { ...now.books } });
    error = null; gutter();
    say(changed ? `Compiled in ${Math.round(performance.now() - t)} ms.` : 'Edit it. The game changes as you type.');
  } catch (e) { wrong(e); }
}
undo.addEventListener('click', () => { for (const s of sheets) if (!s.fixed) s.set(s.was); show(open); compile(); });

$('#download').addEventListener('click', async () => {
  const parts = await (await fetch(root + 'kit.json')).json(), files = {};
  await Promise.all(parts.map(async p => { files[`${name}/${p.to}`] = new Uint8Array(await (await fetch(root + p.from)).arrayBuffer()); }));
  const game = { 'game.json': JSON.stringify({ ...now['game.json'], ...(now['game.json'].kind === 'entry' ? {} : { kind: 'entry' }) }, null, 2) + '\n', 'demo.txt': now['demo.txt'], 'RULES.cbl': now['RULES.cbl'], 'SCENE.cbl': now['SCENE.cbl'] };
  for (const b of now.own) game[b + '.cpy'] = now.books[b];
  for (const [f, text] of Object.entries(game)) files[`${name}/game/${f}`] = text;
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([zip(files)], { type: 'application/zip' })), download: name + '.zip' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});
$('#demo').addEventListener('click', async () => {
  if (cabinet.recorder.ticks < 120) return say('Play for a few seconds first. This copies your last game as demo.txt.');
  try { await navigator.clipboard.writeText(cabinet.recorder.text()); say(`Copied your last game, ${Math.round(cabinet.recorder.ticks / 60)} seconds of it. Save it as demo.txt.`); }
  catch { say('This browser won\'t let the page use the clipboard.', true); }
});

show(open);
try { cabinet = new Cabinet($('#cabinet'), now); cabinet.onfail = wrong; } catch (e) { wrong(e); }
