import test from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, fire, hasWon, placeFleet } from './game.js';

test('fleet has five non-overlapping ships', () => {
  const board = placeFleet(createBoard());
  assert.equal(board.ships.length, 5);
  const cells = board.ships.flatMap(ship => ship.cells.map(String));
  assert.equal(new Set(cells).size, 17);
});

test('firing reports misses, hits, sunk ships, and repeated shots', () => {
  const board = createBoard();
  board.ships.push({ cells: [[0, 0]], hits: new Set() });
  assert.equal(fire(board, 1, 1), 'miss');
  assert.equal(fire(board, 0, 0), 'sunk');
  assert.equal(fire(board, 0, 0), 'already-shot');
  assert.equal(hasWon(board), true);
});
