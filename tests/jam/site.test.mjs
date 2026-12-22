// SPDX-License-Identifier: MIT
// specs/implemented/gallery: the built site and the starter zip.
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, checkInfo, gameNames, readGame } from '../../jam/game.mjs';
import { zip } from '../../player/zip.js';
import { temp } from './help.mjs';

let out; const read = f => fs.readFileSync(path.join(out, f), 'utf8');
before(() => { out = path.join(temp(), 'site'); execFileSync(process.execPath, [path.join(ROOT, 'jam/build.mjs'), out]); });

test('TC-SITE-001 every game has a card, a page and its files', () => {
  const home = read('index.html');
  for (const name of gameNames()) {
    const { info, own } = readGame(name);
    assert.ok(home.includes(`href="games/${name}/"`), name);
    assert.ok(read(`games/${name}/index.html`).includes(info.author));
    for (const f of ['RULES.cbl', 'SCENE.cbl', 'demo.txt', 'game.json', ...own.map(b => b + '.cpy')]) assert.equal(read(`games/${name}/${f}`), fs.readFileSync(path.join(ROOT, 'games', name, f), 'utf8'));
  }
});

test('TC-SITE-002 no page has a link or a script that goes nowhere', () => {
  const pages = ['index.html', 'kit.html', ...gameNames().map(n => `games/${n}/index.html`)];
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(html, /\{\{/, page);
    for (const [, url] of html.matchAll(/(?:href|src|data-game|data-copy)="([^"#]+)[^"]*"/g)) {
      if (/^https?:/.test(url) || (page === 'kit.html' && /^game\//.test(url))) continue;
      const to = path.join(out, path.dirname(page), url);
      assert.ok(fs.existsSync(to), `${page} points at ${url}`);
    }
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `${page} points at #${id}`);
  }
  assert.ok(fs.existsSync(path.join(out, 'og.jpg')));
});

test('TC-SITE-003 the starter zip is a whole game with its player', () => {
  const dir = temp();
  execFileSync('python3', ['-c', 'import sys, zipfile; z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; z.extractall(sys.argv[2])', path.join(out, 'cobjam-starter.zip'), dir]);
  const kit = path.join(dir, 'cobjam-starter'), has = f => fs.existsSync(path.join(kit, f));
  for (const f of ['index.html', 'README.md', 'player/cabinet.js', 'player/machine.js', 'copy/JAMDRAW.cpy', 'third_party/cobgl/cobgl.js', 'game/RULES.cbl', 'game/SCENE.cbl', 'game/STATE.cpy', 'game/demo.txt']) assert.ok(has(f), f);
  const info = JSON.parse(fs.readFileSync(path.join(kit, 'game/game.json'), 'utf8'));
  assert.equal(info.kind, 'entry'); assert.deepEqual(checkInfo(info, 'my-game', ['STATE']), []);
  for (const [, url] of fs.readFileSync(path.join(kit, 'index.html'), 'utf8').matchAll(/(?:href|src)="(?!https?:|#)([^"]+)"/g)) assert.ok(has(url), url);
  for (const f of fs.readdirSync(path.join(kit, 'player')).filter(f => f.endsWith('.js'))) {
    for (const [, url] of fs.readFileSync(path.join(kit, 'player', f), 'utf8').matchAll(/from '(\.[^']+)'/g)) assert.ok(fs.existsSync(path.join(kit, 'player', url)), `${f} imports ${url}`);
  }
});

test('TC-SITE-004 the page can make the same zip from kit.json', () => {
  for (const { from } of JSON.parse(read('kit.json'))) assert.ok(fs.existsSync(path.join(out, from)), from);
  const z = zip({ 'a/é.txt': 'héllo', 'b.bin': new Uint8Array([0, 255]) });
  const f = path.join(temp(), 'x.zip'); fs.writeFileSync(f, z);
  const listed = execFileSync('python3', ['-c', 'import sys, zipfile, json; z = zipfile.ZipFile(sys.argv[1]); print(json.dumps({n: z.read(n).hex() for n in z.namelist()}))', f], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(listed), { 'a/é.txt': Buffer.from('héllo').toString('hex'), 'b.bin': '00ff' });
});

test('TC-SITE-005 make new-game copies the starter as an entry, once', () => {
  const root = temp();
  for (const d of ['scripts', 'games/starter']) fs.cpSync(path.join(ROOT, d), path.join(root, d), { recursive: true });
  const run = name => spawnSync('bash', [path.join(root, 'scripts/new-game.sh'), name], { encoding: 'utf8' });
  assert.equal(run('My Game').status, 2); assert.equal(run('').status, 2);
  assert.equal(run('my-game').status, 0); assert.equal(run('my-game').status, 1);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'games/my-game/game.json'), 'utf8')).kind, 'entry');
  for (const f of ['RULES.cbl', 'SCENE.cbl']) {
    const text = fs.readFileSync(path.join(root, 'games/my-game', f), 'utf8');
    assert.doesNotMatch(text, /starter-game/); assert.ok(text.split('\n').slice(0, 6).every(l => l.length === 72), f);
  }
});
