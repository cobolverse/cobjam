// SPDX-License-Identifier: MIT
// Added at grading.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkInfo } from '../../jam/game.mjs';
import { starter } from './help.mjs';

test('TC-JAM-008 hidden: titles up to 40 characters and blurbs up to 300', () => {
  const ok = more => checkInfo({ ...starter().info, ...more }, 'my-game', ['STATE']).length === 0;
  assert.deepEqual([39, 40, 41].map(n => ok({ title: 'x'.repeat(n) })), [true, true, false]);
  assert.deepEqual([299, 300, 301].map(n => ok({ blurb: 'x'.repeat(n) })), [true, true, false]);
});
