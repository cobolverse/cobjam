// SPDX-License-Identifier: MIT
// A scratch copy of the repo's games, to break one thing in.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, readGame } from '../../jam/game.mjs';

const made = [];
process.on('exit', () => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });
export function temp() { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cobjam-test-')); made.push(d); return d; }

// edits: { 'RULES.cbl': text => text }, applied to a copy of games/starter.
export function brokenStarter(edits, name = 'starter') {
  const root = temp(), dir = path.join(root, 'games', name);
  fs.cpSync(path.join(ROOT, 'src/copy'), path.join(root, 'src/copy'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'games/starter'), dir, { recursive: true });
  for (const [file, edit] of Object.entries(edits)) {
    const f = path.join(dir, file), old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', now = edit(old);
    if (now === null) { fs.rmSync(f); continue; }
    if (now === old) throw new Error(`the edit to ${file} changed nothing`);
    fs.writeFileSync(f, now);
  }
  return root;
}
export const starter = () => readGame('starter');
