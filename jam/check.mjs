#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Is this game ready for the gallery?
//
//   node jam/check.mjs [name ...]      every game when no name is given
//
// 1. The files are there and game.json says who made it.
// 2. cobgl compiles both programs, and glslang accepts the shader (if installed).
// 3. The demo starts a game and ends on a picture.
// 4. GnuCOBOL compiles both with no warnings, and plays RULES exactly as cobgl
//    does: the demo, and a minute of random keys.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkGame, gameNames, ROOT } from './game.mjs';
import { Replayer, hasCobc } from './replay.mjs';

const names = process.argv.slice(2).length ? process.argv.slice(2) : gameNames();
const cobc = hasCobc(), glslang = !spawnSync('glslangValidator', ['--version']).error;
if (!cobc && process.env.CI) { console.error('check: CI needs cobc (gnucobol3).'); process.exit(2); }

function gnucobol(game) {
  const out = [];
  for (const p of ['RULES', 'SCENE']) {
    const r = spawnSync(process.env.COBC ?? 'cobc', ['-fsyntax-only', '-Wall', '-Werror', `-I${game.dir}`, `-I${path.join(ROOT, 'src/copy')}`, path.join(game.dir, p + '.cbl')], { encoding: 'utf8' });
    if (r.status !== 0) out.push(`GnuCOBOL on ${p}.cbl:\n${r.stderr.trim()}`);
  }
  return out;
}

let failed = 0;
for (const name of names) {
  const { problems, game, steps, scene } = checkGame(name);
  if (!problems.length && glslang) {
    const r = spawnSync('glslangValidator', ['--stdin', '-S', 'frag'], { input: scene.code, encoding: 'utf8' });
    if (r.status !== 0) problems.push(`games/${name}/SCENE.cbl: the shader is not valid:\n${r.stdout.trim()}`);
  }
  if (!problems.length && cobc) problems.push(...gnucobol(game));
  if (!problems.length && cobc) {
    let r;
    try {
      r = new Replayer(game);
      for (const [what, diff] of [['the demo', r.demo(steps)], ['random keys', r.random(3600, 1961)]]) {
        if (diff) problems.push(`games/${name}/RULES.cbl: GnuCOBOL and cobgl disagree on ${what}, ${diff}`);
      }
    } catch (e) { problems.push(`games/${name}: ${e.message}`); } finally { r?.close(); }
  }
  if (problems.length) { failed++; console.log(`  FAIL  ${name}`); for (const p of problems) console.log(`        ${p.replace(/\n/g, '\n        ')}`); }
  else console.log(`  ok    ${name}${cobc ? '' : ' (not compared with GnuCOBOL: no cobc here)'}`);
}
console.log(failed ? `games: ${failed} of ${names.length} not ready` : `games: ok (${names.length})`);
process.exit(failed ? 1 : 0);
