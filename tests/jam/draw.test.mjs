// SPDX-License-Identifier: MIT
// specs/implemented/jam-contract: the paragraphs in src/copy/JAMDRAW.cpy,
// drawn at one pixel a unit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Machine } from '../../player/machine.js';
import { render } from '../../jam/game.mjs';
import { starter } from './help.mjs';

function picture(...lines) {
  const game = starter(), scene = ['       IDENTIFICATION DIVISION.', '       PROGRAM-ID. SCENE.', '       DATA DIVISION.', '       LOCAL-STORAGE SECTION.', '       COPY JAMINK.',
    '       LINKAGE SECTION.', '       COPY JAMSCR.', '       PROCEDURE DIVISION USING JAM-SCREEN PIXEL COLOR-OUT.', '       MAIN-LINE.', '           PERFORM FIND-SPOT',
    '           MOVE 1 TO INK-R', ...lines.map(l => '           ' + l), '           GOBACK.', '       COPY JAMDRAW.'].join('\n') + '\n';
  const px = render({ ...game, scene }, new Machine(game.rules, game.books), 320, 240);
  return (x, y) => px[(y * 320 + x) * 3];   // red, in the pixel whose top left is x, y
}
const at = 'MOVE 100 TO SHAPE-X SHAPE-Y';

test('TC-DRAW-001 a disc is full inside, half on the edge, empty outside', () => {
  const p = picture(at, 'MOVE 10.5 TO SHAPE-R', 'PERFORM DRAW-DISC');
  assert.equal(p(100, 100), 1); assert.equal(p(91, 100), 1); assert.equal(p(112, 100), 0); assert.equal(p(100, 87), 0);
  assert.ok(Math.abs(p(110, 100) - 0.5) < 0.02);
});

test('TC-DRAW-002 a ring is as wide as SHAPE-W and hollow', () => {
  const p = picture(at, 'MOVE 20 TO SHAPE-R', 'MOVE 4 TO SHAPE-W', 'PERFORM DRAW-RING');
  assert.equal(p(100, 100), 0); assert.equal(p(120, 100), 1); assert.equal(p(118, 100), 1); assert.equal(p(116, 100), 0); assert.equal(p(123, 100), 0);
});

test('TC-DRAW-003 a box has its middle at SHAPE-X, SHAPE-Y, and round corners', () => {
  const box = r => picture(at, 'MOVE 40 TO SHAPE-W', 'MOVE 20 TO SHAPE-H', `MOVE ${r} TO SHAPE-R`, 'PERFORM DRAW-BOX');
  const square = box(0), round = box(8);
  for (const p of [square, round]) { assert.equal(p(80, 100), 1); assert.equal(p(119, 100), 1); assert.equal(p(79, 100), 0); assert.equal(p(120, 100), 0); assert.equal(p(100, 90), 1); assert.equal(p(100, 89), 0); assert.equal(p(100, 109), 1); assert.equal(p(100, 110), 0); }
  assert.equal(square(80, 90), 1); assert.equal(round(80, 90), 0);
});

// Where each segment is, as a share of the height: top, right, right, bottom, left, left, middle.
const SEGMENTS = [[0.32, 0.06], [0.56, 0.28], [0.56, 0.72], [0.32, 0.94], [0.08, 0.72], [0.08, 0.28], [0.32, 0.5]];
const DIGITS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];

test('TC-DRAW-004 every digit lights its own segments', () => {
  const p = picture('MOVE 0123456789 TO DIGITS-IN', 'MOVE 9 TO DIGITS-WIDE', 'MOVE 10 TO SHAPE-X SHAPE-Y', 'MOVE 40 TO SHAPE-H', 'PERFORM DRAW-NUMBER');
  const q = picture('MOVE 40 TO DIGITS-IN', 'MOVE 3 TO DIGITS-WIDE', 'MOVE 10 TO SHAPE-X SHAPE-Y', 'MOVE 40 TO SHAPE-H', 'PERFORM DRAW-NUMBER');
  const read = (pic, cell) => SEGMENTS.map(([x, y]) => pic(Math.floor(10 + (cell * 0.72 + x) * 40), Math.floor(10 + y * 40)) > 0.5 ? 1 : 0).join('');
  for (let d = 1; d <= 9; d++) assert.equal(read(p, d - 1), DIGITS[d], `digit ${d}`);
  assert.deepEqual([0, 1, 2].map(c => read(q, c)), [DIGITS[0], DIGITS[4], DIGITS[0]]);
  assert.equal(read(q, 3), '0000000');
});

test('TC-DRAW-005 a glow adds light outside the shape and fades', () => {
  const p = picture(at, 'MOVE 10 TO SHAPE-R', 'PERFORM DRAW-DISC', 'MOVE 5 TO SHAPE-R', 'PERFORM ADD-GLOW');
  assert.ok(Math.abs(p(114, 100) - Math.exp(-4.5 / 5)) < 0.02);
  assert.ok(p(112, 100) > p(118, 100) && p(118, 100) > p(140, 100));
});
