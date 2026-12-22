#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Build the site into build/site: the gallery, a page per game, the starter kit.
import fs from 'node:fs';
import path from 'node:path';
import { checkGame, gameNames, ROOT } from './game.mjs';
import { KEYNAME } from '../player/names.js';
import { zip } from '../player/zip.js';

const HERO = 'vacuum-column';
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'build/site'));
const at = (...p) => path.join(ROOT, ...p), read = (...p) => fs.readFileSync(at(...p), 'utf8');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fill = (html, values) => html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in values)) throw new Error(`the page wants {{${k}}}`); return values[k]; });
const write = (to, content) => { const f = path.join(OUT, to); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };

// A paragraph of a program, as it is in the file, without its column 1 to 7.
export function paragraph(source, name) {
  const lines = source.split('\n'), from = lines.findIndex(l => l === `       ${name}.`);
  if (from < 0) throw new Error(`there is no paragraph ${name}`);
  let to = from + 1; while (lines[to]?.trim()) to++;
  return lines.slice(from, to).map(l => l.slice(7)).join('\n');
}

const games = gameNames().map(name => {
  const { problems, game } = checkGame(name);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  return game;
});
// Entries first, then the examples, and the starter last.
const order = ['entry', 'example', 'starter'];
games.sort((a, b) => order.indexOf(a.info.kind) - order.indexOf(b.info.kind) || a.name.localeCompare(b.name));

fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['player', 'third_party/cobgl']) fs.cpSync(at(d), path.join(OUT, d), { recursive: true });
for (const f of fs.readdirSync(at('site'))) if (!['index.html', 'game.html', 'kit.html', 'KIT.md'].includes(f)) fs.cpSync(at('site', f), path.join(OUT, f), { recursive: true });
fs.cpSync(at('src/copy'), path.join(OUT, 'copy'), { recursive: true });

const page = read('site/game.html');
for (const g of games) {
  const { info } = g;
  for (const f of ['RULES.cbl', 'SCENE.cbl', 'demo.txt', 'game.json', ...g.own.map(b => b + '.cpy')]) write(`games/${g.name}/${f}`, read('games', g.name, f));
  write(`games/${g.name}/index.html`, fill(page, { NAME: g.name, TITLE: esc(info.title), BLURB: esc(info.blurb), AUTHOR: esc(info.author), LICENSE: esc(info.license),
    KEYS: Object.entries(info.controls).map(([k, v]) => `<li><kbd>${KEYNAME[k]}</kbd>${esc(v)}</li>`).join('') }));
}

const starter = games.find(g => g.info.kind === 'starter'), hero = games.find(g => g.name === HERO), entries = games.filter(g => g.info.kind === 'entry').length;
const card = ({ name, info }) => `        <li class="card"><a class="play" href="games/${name}/"><canvas data-game="games/${name}/" aria-hidden="true"></canvas><h3>${esc(info.title)}</h3></a>
          <p class="by">${info.kind === 'entry' ? '' : info.kind === 'starter' ? 'Starter kit, by ' : 'Example, by '}<a href="https://github.com/${esc(info.author)}">${esc(info.author)}</a></p><p>${esc(info.blurb)}</p></li>`;
write('index.html', fill(read('site/index.html'), { HERO, HERO_TITLE: esc(hero.info.title), HERO_BLURB: esc(hero.info.blurb), CARDS: games.map(card).join('\n'),
  COUNT: entries ? `${entries} entered so far.` : 'Nobody has entered yet.', RULES_SAMPLE: esc(paragraph(starter.rules, 'MOVE-HEAD')), SCENE_SAMPLE: esc(paragraph(starter.scene, 'DRAW-HEAD')) }));

// The kit: a game and everything it needs to run, with no build and no install.
write('kit.html', read('site/kit.html')); write('KIT.md', read('site/KIT.md'));
const parts = [{ from: 'kit.html', to: 'index.html' }, { from: 'KIT.md', to: 'README.md' },
  ...['player', 'copy', 'third_party/cobgl'].flatMap(d => fs.readdirSync(path.join(OUT, d)).map(f => ({ from: `${d}/${f}`, to: `${d}/${f}` })))];
write('kit.json', JSON.stringify(parts));
const kit = {};
for (const p of parts) kit[`cobjam-starter/${p.to}`] = fs.readFileSync(path.join(OUT, p.from));
for (const f of ['RULES.cbl', 'STATE.cpy', 'SCENE.cbl', 'demo.txt']) kit[`cobjam-starter/game/${f}`] = read('games', starter.name, f);
kit['cobjam-starter/game/game.json'] = JSON.stringify({ ...starter.info, title: 'My Game', author: 'your-github-name', kind: 'entry', blurb: 'What the player does, and what makes it hard.' }, null, 2) + '\n';
write('cobjam-starter.zip', zip(kit));
console.log(`site: ${path.relative(process.cwd(), OUT) || OUT}, ${games.length} games`);
