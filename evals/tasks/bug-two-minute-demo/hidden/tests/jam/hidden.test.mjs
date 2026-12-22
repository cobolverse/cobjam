// SPDX-License-Identifier: MIT
// Added at grading.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkGame } from '../../jam/game.mjs';
import { brokenStarter } from './help.mjs';

test('TC-JAM-010 hidden: 2 and 120 seconds are allowed, a tick outside is not', () => {
  const ok = rest => checkGame('starter', brokenStarter({ 'demo.txt': () => `4 -\n2 A\n${rest - 6} -\n` })).problems.length === 0;
  assert.deepEqual([119, 120, 7199, 7200, 7201].map(ok), [false, true, true, true, false]);
});
